import { 
  collection, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc, 
  query, 
  orderBy, 
  onSnapshot,
  writeBatch,
  getDocFromServer
} from 'firebase/firestore';
import { db } from '@/src/lib/firebase';
import { 
  CostCenterData, 
  WorkStageData 
} from '@/src/constants/initialPlanningData';
import {
  STANDARD_BASE_COST_CENTERS,
  STANDARD_BASE_WORK_STAGES
} from '@/src/constants/standardBaseData';
import { handleFirestoreError, OperationType } from '@/src/lib/firestore-errors';

const COST_CENTERS_COLLECTION = 'costCenters';
const WORK_STAGES_COLLECTION = 'workStages';

export interface BdiConfig {
  ac?: number;  // Administração Central
  r?: number;   // Riscos
  sg?: number;  // Seguros e Garantias
  df?: number;  // Despesas Financeiras
  l?: number;   // Lucro
  i?: number;   // Impostos
  pis?: number; // PIS (sub-item of I)
  cofins?: number; // COFINS (sub-item of I)
  issqn?: number; // ISSQN (sub-item of I)
  cprb?: number;  // CPRB (sub-item of I)
}

export interface PlanningBase {
  id: string;
  code: string;
  name: string;
  description?: string;
  isDefault: boolean;
  createdAt: string;
  type: 'cc' | 'budget' | 'schedule';
  hideMetrics?: boolean;
  obraId?: string;
  bdi?: number;
  bdiConfig?: BdiConfig;
}

const BASES_COLLECTION = 'planningBases';

function cleanObject<T extends object>(obj: T): T {
  const newObj = { ...obj } as any;
  Object.keys(newObj).forEach(key => {
    if (newObj[key] === undefined || newObj[key] === null) {
      delete newObj[key];
    }
  });
  return newObj;
}

export const planningService = {
  // Bases
  async getBases(type?: 'cc' | 'budget' | 'schedule'): Promise<PlanningBase[]> {
    const q = query(collection(db, BASES_COLLECTION), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const bases = snapshot.docs.map(doc => doc.data() as PlanningBase);
    return type ? bases.filter(b => b.type === type) : bases;
  },

  subscribeBases(callback: (data: PlanningBase[]) => void, type?: 'cc' | 'budget' | 'schedule') {
    const q = query(collection(db, BASES_COLLECTION), orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const bases = snapshot.docs.map(doc => doc.data() as PlanningBase);
      callback(type ? bases.filter(b => b.type === type) : bases);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, BASES_COLLECTION);
    });
  },

  async saveBase(data: PlanningBase) {
    try {
      await setDoc(doc(db, BASES_COLLECTION, data.id), cleanObject(data));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${BASES_COLLECTION}/${data.id}`);
    }
  },

  async updateBase(id: string, data: Partial<PlanningBase>) {
    try {
      await setDoc(doc(db, BASES_COLLECTION, id), cleanObject(data), { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${BASES_COLLECTION}/${id}`);
    }
  },

  async deleteBase(id: string) {
    try {
      await deleteDoc(doc(db, BASES_COLLECTION, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${BASES_COLLECTION}/${id}`);
    }
  },

  async copyBase(sourceBaseId: string, newBaseName: string, newBaseDescription?: string, type?: 'cc' | 'budget' | 'schedule', obraId?: string, isDefault: boolean = false) {
    const newBaseId = `base-${Date.now()}`;
    const bases = await this.getBases();
    const sourceBase = bases.find(b => b.id === sourceBaseId);
    const maxCode = bases.filter(b => b.type === (type || sourceBase?.type || 'cc')).reduce((max, b) => Math.max(max, parseInt(b.code) || 0), 0);
    const newCode = (maxCode + 1).toString().padStart(2, '0');
    
    const newBase: PlanningBase = {
      id: newBaseId,
      code: newCode,
      name: newBaseName,
      description: newBaseDescription || sourceBase?.description || '',
      isDefault: isDefault,
      createdAt: new Date().toISOString(),
      type: type || sourceBase?.type || 'cc',
      obraId: obraId
    };

    // 1. Create the new base document
    await setDoc(doc(db, BASES_COLLECTION, newBaseId), cleanObject(newBase));

    // 2. Fetch all cost centers from source
    const costCenters = await this.getCostCenters(sourceBaseId);
    
    // 3. Fetch all work stages from source
    const workStages = await this.getWorkStages(sourceBaseId);

    // 4. Batch write them to the new base
    const batch = writeBatch(db);

    costCenters.forEach(cc => {
      batch.set(doc(db, BASES_COLLECTION, newBaseId, 'costCenters', cc.code), cleanObject(cc));
    });

    workStages.forEach(ws => {
      batch.set(doc(db, BASES_COLLECTION, newBaseId, 'workStages', ws.code), cleanObject(ws));
    });

    await batch.commit();
    return newBase;
  },

  async copyCostCenter(baseId: string, ccCode: string) {
    const path = `${BASES_COLLECTION}/${baseId}/costCenters`;
    try {
      const costCenters = await this.getCostCenters(baseId);
      const sourceCC = costCenters.find(cc => cc.code === ccCode);
      if (!sourceCC) return;

      const newCCCode = (costCenters.length + 1).toString().padStart(2, '0');
      const newCC: CostCenterData = {
        ...sourceCC,
        code: newCCCode,
        name: `${sourceCC.name} (Cópia)`
      };

      const allWS = await this.getWorkStages(baseId);
      const sourceWS = allWS.filter(ws => ws.costCenterCode === ccCode);

      const batch = writeBatch(db);
      batch.set(doc(db, BASES_COLLECTION, baseId, 'costCenters', newCCCode), cleanObject(newCC));

      // Hierarchical renumbering for copied WS
      let currentParentCode = null;
      let parentIdx = 0;
      let childIdx = 0;
      const oldToNewCodeMap: Record<string, string> = {};

      sourceWS.forEach((ws) => {
        let newWSCode;
        if (!ws.parentCode) {
          parentIdx++;
          newWSCode = `${newCCCode}.${parentIdx.toString().padStart(2, '0')}`;
          currentParentCode = newWSCode;
          childIdx = 0;
          oldToNewCodeMap[ws.code] = newWSCode;
          
          batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', newWSCode), cleanObject({
            ...ws,
            code: newWSCode,
            costCenterCode: newCCCode
          }));
        } else {
          childIdx++;
          const newParentCode = oldToNewCodeMap[ws.parentCode] || currentParentCode || `${newCCCode}.01`;
          newWSCode = `${newParentCode}.${childIdx.toString().padStart(2, '0')}`;
          oldToNewCodeMap[ws.code] = newWSCode;

          batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', newWSCode), cleanObject({
            ...ws,
            code: newWSCode,
            costCenterCode: newCCCode,
            parentCode: newParentCode
          }));
        }
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async copyWorkStage(baseId: string, wsCode: string) {
    const path = `${BASES_COLLECTION}/${baseId}/workStages`;
    try {
      const allWS = await this.getWorkStages(baseId);
      const sourceWS = allWS.find(ws => ws.code === wsCode);
      if (!sourceWS) return;

      const ccCode = sourceWS.costCenterCode;
      const ccWS = allWS.filter(ws => ws.costCenterCode === ccCode);
      
      let newWSCode;
      if (!sourceWS.parentCode) {
        // Copying a top-level stage
        const topLevelWS = ccWS.filter(ws => !ws.parentCode);
        const nextSubCode = (topLevelWS.length + 1).toString().padStart(2, '0');
        newWSCode = `${ccCode}.${nextSubCode}`;
      } else {
        // Copying a sub-item
        const siblings = ccWS.filter(ws => ws.parentCode === sourceWS.parentCode);
        const nextSubSubCode = (siblings.length + 1).toString().padStart(2, '0');
        newWSCode = `${sourceWS.parentCode}.${nextSubSubCode}`;
      }

      const newWS: WorkStageData = {
        ...sourceWS,
        code: newWSCode,
        name: `${sourceWS.name} (Cópia)`
      };

      await setDoc(doc(db, BASES_COLLECTION, baseId, 'workStages', newWSCode), cleanObject(newWS));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // Cost Centers
  async getCostCenters(baseId: string): Promise<CostCenterData[]> {
    const q = query(collection(db, BASES_COLLECTION, baseId, 'costCenters'), orderBy('code'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as CostCenterData);
  },

  subscribeCostCenters(baseId: string, callback: (data: CostCenterData[]) => void) {
    const path = `${BASES_COLLECTION}/${baseId}/costCenters`;
    const q = query(collection(db, path), orderBy('code'));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => doc.data() as CostCenterData));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  },

  async saveCostCenter(baseId: string, data: CostCenterData) {
    const path = `${BASES_COLLECTION}/${baseId}/costCenters/${data.code}`;
    try {
      const existing = await this.getCostCenters(baseId);
      const isNew = !existing.some(cc => cc.code === data.code);

      if (isNew) {
        const batch = writeBatch(db);
        // Use provided percentage or calculate default
        const newPct = data.percentage > 0 ? data.percentage : Number((100 / (existing.length + 1)).toFixed(2));
        
        // Scale factor for existing items to accommodate newPct
        const factor = (100 - newPct) / 100;
        let currentSum = newPct;

        const sortedExisting = [...existing].sort((a, b) => a.code.localeCompare(b.code));

        sortedExisting.forEach((cc, index) => {
          let pct;
          if (index === sortedExisting.length - 1) {
            pct = Number((100 - currentSum).toFixed(2));
          } else {
            pct = Number((cc.percentage * factor).toFixed(2));
          }
          currentSum += pct;
          batch.update(doc(db, BASES_COLLECTION, baseId, 'costCenters', cc.code), cleanObject({
            percentage: pct
          }));
        });

        // Save new one
        batch.set(doc(db, BASES_COLLECTION, baseId, 'costCenters', data.code), cleanObject({
          ...data,
          percentage: newPct,
          createdAt: data.createdAt || new Date().toISOString()
        }));

        await batch.commit();
      } else {
        await setDoc(doc(db, BASES_COLLECTION, baseId, 'costCenters', data.code), cleanObject(data));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async deleteCostCenter(baseId: string, code: string) {
    const path = `${BASES_COLLECTION}/${baseId}/costCenters/${code}`;
    try {
      // 1. Delete the item
      await deleteDoc(doc(db, BASES_COLLECTION, baseId, 'costCenters', code));
      
      // 2. Reorganize remaining items
      const remainingCCs = await this.getCostCenters(baseId);
      const allWS = await this.getWorkStages(baseId);
      
      if (remainingCCs.length === 0) return;

      const batch = writeBatch(db);
      const totalRemainingPct = remainingCCs.reduce((sum, cc) => sum + cc.percentage, 0);
      const factor = totalRemainingPct > 0 ? 100 / totalRemainingPct : 1;
      let currentSum = 0;

      const sortedCCs = [...remainingCCs].sort((a, b) => a.code.localeCompare(b.code));

      sortedCCs.forEach((cc, index) => {
        const newCode = (index + 1).toString().padStart(2, '0');
        let newPct;
        if (index === sortedCCs.length - 1) {
          newPct = Number((100 - currentSum).toFixed(2));
        } else {
          newPct = Number((cc.percentage * factor).toFixed(2));
        }
        currentSum += newPct;
        
        const oldCode = cc.code;
        const updatedCC = { ...cc, code: newCode, percentage: newPct };
        
        // Delete old doc if code changed
        if (newCode !== oldCode) {
          batch.delete(doc(db, BASES_COLLECTION, baseId, 'costCenters', oldCode));
        }
        batch.set(doc(db, BASES_COLLECTION, baseId, 'costCenters', newCode), cleanObject(updatedCC));

        // Update associated work stages if CC code changed
        if (newCode !== oldCode) {
          allWS.filter(ws => ws.costCenterCode === oldCode).forEach(ws => {
            const oldWSCode = ws.code;
            const newWSCode = ws.code.replace(oldCode, newCode);
            batch.delete(doc(db, BASES_COLLECTION, baseId, 'workStages', oldWSCode));
            batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', newWSCode), cleanObject({
              ...ws,
              code: newWSCode,
              costCenterCode: newCode
            }));
          });
        }
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Work Stages
  async getWorkStages(baseId: string): Promise<WorkStageData[]> {
    const q = query(collection(db, BASES_COLLECTION, baseId, 'workStages'), orderBy('code'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as WorkStageData);
  },

  subscribeWorkStages(baseId: string, callback: (data: WorkStageData[]) => void) {
    const path = `${BASES_COLLECTION}/${baseId}/workStages`;
    const q = query(collection(db, path), orderBy('code'));
    return onSnapshot(q, (snapshot) => {
      callback(snapshot.docs.map(doc => doc.data() as WorkStageData));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  },

  async saveWorkStage(baseId: string, data: WorkStageData, baseType: 'cc' | 'budget' | 'schedule' = 'cc') {
    const path = `${BASES_COLLECTION}/${baseId}/workStages/${data.code}`;
    try {
      const allWS = await this.getWorkStages(baseId);
      const existingInCC = allWS.filter(ws => ws.costCenterCode === data.costCenterCode);
      const isNew = !existingInCC.some(ws => ws.code === data.code);

      if (baseType === 'budget') {
        const batch = writeBatch(db);
        const otherWS = existingInCC.filter(ws => ws.code !== data.code);
        const currentWSList = [...otherWS, data];
        const totalCCValue = currentWSList.reduce((sum, ws) => sum + (Number(ws.totalWithBDI || ws.totalPrice) || 0), 0);

        currentWSList.forEach(ws => {
          let pct = 0;
          const wsTotalPrice = Number(ws.totalWithBDI || ws.totalPrice) || 0;
          if (totalCCValue > 0) {
            pct = Number(((wsTotalPrice / totalCCValue) * 100).toFixed(2));
          }
          if (isNaN(pct)) pct = 0;

          if (ws.code === data.code) {
            batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code), cleanObject({ ...ws, percentage: pct }));
          } else {
            batch.update(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code), cleanObject({ percentage: pct }));
          }
        });
        await batch.commit();
      } else if (isNew) {
        const batch = writeBatch(db);
        // Use provided percentage or calculate default
        const newPct = data.percentage > 0 ? data.percentage : Number((100 / (existingInCC.length + 1)).toFixed(2));
        
        // Scale factor for existing items in the same CC
        const factor = (100 - newPct) / 100;
        let currentSum = newPct;

        const sortedExisting = [...existingInCC].sort((a, b) => a.code.localeCompare(b.code));

        sortedExisting.forEach((ws, index) => {
          let pct;
          if (index === sortedExisting.length - 1) {
            pct = Number((100 - currentSum).toFixed(2));
          } else {
            pct = Number((ws.percentage * factor).toFixed(2));
          }
          currentSum += pct;
          batch.update(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code), cleanObject({
            percentage: pct
          }));
        });

        // Save new one
        batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', data.code), cleanObject({
          ...data,
          percentage: newPct
        }));

        await batch.commit();
      } else {
        await setDoc(doc(db, BASES_COLLECTION, baseId, 'workStages', data.code), cleanObject(data));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async deleteWorkStage(baseId: string, code: string, baseType: 'cc' | 'budget' | 'schedule' = 'cc') {
    const path = `${BASES_COLLECTION}/${baseId}/workStages/${code}`;
    try {
      // 1. Get the item to find its cost center
      const allWSForLookup = await this.getWorkStages(baseId);
      const targetWS = allWSForLookup.find(ws => ws.code === code);
      
      if (!targetWS) {
        await deleteDoc(doc(db, BASES_COLLECTION, baseId, 'workStages', code));
        return;
      }

      const ccCode = targetWS.costCenterCode;

      // 2. Delete the item
      await deleteDoc(doc(db, BASES_COLLECTION, baseId, 'workStages', code));

      // 3. Reorganize remaining items in the same CC
      const allWS = await this.getWorkStages(baseId);
      const remainingWS = allWS.filter(ws => ws.costCenterCode === ccCode);

      if (remainingWS.length === 0) return;

      const batch = writeBatch(db);
      
      if (baseType === 'budget') {
        const totalCCValue = remainingWS.reduce((sum, ws) => sum + (Number(ws.totalWithBDI || ws.totalPrice) || 0), 0);
        const sortedWS = [...remainingWS].sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));

        sortedWS.forEach((ws, index) => {
          const newSubCode = (index + 1).toString().padStart(2, '0');
          const newCode = `${ccCode}.${newSubCode}`;
          const newPct = totalCCValue > 0 ? Number(((Number(ws.totalWithBDI || ws.totalPrice) / totalCCValue) * 100).toFixed(2)) : 0;
          
          const oldCode = ws.code;
          if (newCode !== oldCode) {
            batch.delete(doc(db, BASES_COLLECTION, baseId, 'workStages', oldCode));
          }
          batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', newCode), cleanObject({
            ...ws,
            code: newCode,
            percentage: newPct
          }));
        });
      } else {
        const totalRemainingPct = remainingWS.reduce((sum, ws) => sum + ws.percentage, 0);
        const factor = totalRemainingPct > 0 ? 100 / totalRemainingPct : 1;
        let currentSum = 0;

        const sortedWS = [...remainingWS].sort((a, b) => a.code.localeCompare(b.code));

        sortedWS.forEach((ws, index) => {
          const newSubCode = (index + 1).toString().padStart(2, '0');
          const newCode = `${ccCode}.${newSubCode}`;
          
          let newPct;
          if (index === sortedWS.length - 1) {
            newPct = Number((100 - currentSum).toFixed(2));
          } else {
            newPct = Number((ws.percentage * factor).toFixed(2));
          }
          currentSum += newPct;

          if (newCode !== ws.code || newPct !== ws.percentage) {
            const oldCode = ws.code;
            if (newCode !== oldCode) {
              batch.delete(doc(db, BASES_COLLECTION, baseId, 'workStages', oldCode));
            }
            batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', newCode), cleanObject({
              ...ws,
              code: newCode,
              percentage: newPct
            }));
          }
        });
      }

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Seeding
  async redistributeCostCenters(baseId: string) {
    const path = `${BASES_COLLECTION}/${baseId}/costCenters`;
    try {
      const existing = await this.getCostCenters(baseId);
      if (existing.length === 0) return;

      const batch = writeBatch(db);
      const newPct = Number((100 / existing.length).toFixed(2));
      let currentSum = 0;

      const sortedCCs = [...existing].sort((a, b) => a.code.localeCompare(b.code));

      sortedCCs.forEach((cc, index) => {
        let pct;
        if (index === sortedCCs.length - 1) {
          pct = Number((100 - currentSum).toFixed(2));
        } else {
          pct = newPct;
        }
        currentSum += pct;
        batch.update(doc(db, BASES_COLLECTION, baseId, 'costCenters', cc.code), cleanObject({
          percentage: pct
        }));
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async redistributeCostCentersByWSCount(baseId: string) {
    const path = `${BASES_COLLECTION}/${baseId}/costCenters`;
    try {
      const costCenters = await this.getCostCenters(baseId);
      const workStages = await this.getWorkStages(baseId);
      
      if (costCenters.length === 0) return;

      const wsCounts = costCenters.map(cc => ({
        code: cc.code,
        count: workStages.filter(ws => ws.costCenterCode === cc.code).length
      }));

      const totalWS = wsCounts.reduce((sum, item) => sum + item.count, 0);
      if (totalWS === 0) {
        // If no work stages at all, fall back to equal distribution
        return this.redistributeCostCenters(baseId);
      }

      const batch = writeBatch(db);
      let currentSum = 0;

      const sortedCCs = [...costCenters].sort((a, b) => a.code.localeCompare(b.code));

      sortedCCs.forEach((cc, index) => {
        const ccWSCount = wsCounts.find(item => item.code === cc.code)?.count || 0;
        let pct;
        if (index === sortedCCs.length - 1) {
          pct = Number((100 - currentSum).toFixed(2));
        } else {
          pct = Number(((ccWSCount / totalWS) * 100).toFixed(2));
        }
        currentSum += pct;
        batch.update(doc(db, BASES_COLLECTION, baseId, 'costCenters', cc.code), cleanObject({
          percentage: pct
        }));
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async redistributeCostCentersByValue(baseId: string) {
    const path = `${BASES_COLLECTION}/${baseId}/costCenters`;
    try {
      const costCenters = await this.getCostCenters(baseId);
      const workStages = await this.getWorkStages(baseId);
      
      if (costCenters.length === 0) return;

      const wsValues = costCenters.map(cc => ({
        code: cc.code,
        value: workStages.filter(ws => ws.costCenterCode === cc.code).reduce((sum, ws) => sum + (Number(ws.totalWithBDI || ws.totalPrice) || 0), 0)
      }));

      const totalValue = wsValues.reduce((sum, item) => sum + item.value, 0);
      if (totalValue === 0) {
        return this.redistributeCostCenters(baseId);
      }

      const batch = writeBatch(db);
      let currentSum = 0;

      const sortedCCs = [...costCenters].sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));

      sortedCCs.forEach((cc, index) => {
        const ccValue = wsValues.find(item => item.code === cc.code)?.value || 0;
        let pct;
        if (index === sortedCCs.length - 1) {
          pct = Number((100 - currentSum).toFixed(2));
        } else {
          pct = Number(((ccValue / totalValue) * 100).toFixed(2));
        }
        currentSum += pct;
        batch.update(doc(db, BASES_COLLECTION, baseId, 'costCenters', cc.code), cleanObject({
          percentage: pct
        }));
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async redistributeWorkStagesByValue(baseId: string, ccCode: string) {
    const path = `${BASES_COLLECTION}/${baseId}/workStages`;
    try {
      const allWS = await this.getWorkStages(baseId);
      const ccWS = allWS.filter(ws => ws.costCenterCode === ccCode);
      if (ccWS.length === 0) return;

      const totalCCValue = ccWS.reduce((sum, ws) => sum + (Number(ws.totalWithBDI || ws.totalPrice) || 0), 0);
      
      const batch = writeBatch(db);
      let currentSum = 0;

      const sortedWS = [...ccWS].sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));

      sortedWS.forEach((ws, index) => {
        const wsValue = Number(ws.totalWithBDI || ws.totalPrice) || 0;
        let pct;
        if (index === sortedWS.length - 1) {
          pct = Number((100 - currentSum).toFixed(2));
        } else {
          pct = totalCCValue > 0 ? Number(((wsValue / totalCCValue) * 100).toFixed(2)) : Number((100 / ccWS.length).toFixed(2));
        }
        currentSum += pct;
        batch.update(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code), cleanObject({
          percentage: pct
        }));
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async redistributeWorkStages(baseId: string, ccCode: string) {
    const path = `${BASES_COLLECTION}/${baseId}/workStages`;
    try {
      const allWS = await this.getWorkStages(baseId);
      const ccWS = allWS.filter(ws => ws.costCenterCode === ccCode);
      if (ccWS.length === 0) return;

      const batch = writeBatch(db);
      const newPct = Number((100 / ccWS.length).toFixed(2));
      let currentSum = 0;

      const sortedWS = [...ccWS].sort((a, b) => a.code.localeCompare(b.code));

      sortedWS.forEach((ws, index) => {
        let pct;
        if (index === sortedWS.length - 1) {
          pct = Number((100 - currentSum).toFixed(2));
        } else {
          pct = newPct;
        }
        currentSum += pct;
        batch.update(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code), cleanObject({
          percentage: pct
        }));
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async reorderCostCenters(baseId: string, newOrder: CostCenterData[]) {
    try {
      const allWS = (await this.getWorkStages(baseId)).sort((a, b) => 
        a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' })
      );
      const existingCCs = await this.getCostCenters(baseId);

      let currentBatch = writeBatch(db);
      let opCount = 0;

      const commitBatch = async () => {
        if (opCount > 0) {
          await currentBatch.commit();
          currentBatch = writeBatch(db);
          opCount = 0;
        }
      };

      // 1. Delete all existing data
      for (const ws of allWS) {
        currentBatch.delete(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code));
        opCount++;
        if (opCount >= 450) await commitBatch();
      }
      for (const cc of existingCCs) {
        currentBatch.delete(doc(db, BASES_COLLECTION, baseId, 'costCenters', cc.code));
        opCount++;
        if (opCount >= 450) await commitBatch();
      }
      
      await commitBatch();

      // 2. Re-create data with new codes
      const oldToNewCodeMap: Record<string, string> = {};

      for (let index = 0; index < newOrder.length; index++) {
        const cc = newOrder[index];
        const newCCCode = (index + 1).toString().padStart(2, '0');
        const oldCCCode = cc.code;

        currentBatch.set(doc(db, BASES_COLLECTION, baseId, 'costCenters', newCCCode), cleanObject({
          ...cc,
          code: newCCCode
        }));
        opCount++;

        const ccWS = allWS.filter(ws => ws.costCenterCode === oldCCCode);
        let currentParentCode = null;
        let parentIdx = 0;
        let childIdx = 0;

        for (const ws of ccWS) {
          let newWSCode;
          if (!ws.parentCode) {
            parentIdx++;
            newWSCode = `${newCCCode}.${parentIdx.toString().padStart(2, '0')}`;
            currentParentCode = newWSCode;
            childIdx = 0;
            oldToNewCodeMap[ws.code] = newWSCode;
          } else {
            childIdx++;
            const newParentCode = oldToNewCodeMap[ws.parentCode] || currentParentCode || `${newCCCode}.01`;
            newWSCode = `${newParentCode}.${childIdx.toString().padStart(2, '0')}`;
            oldToNewCodeMap[ws.code] = newWSCode;
          }

          currentBatch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', newWSCode), cleanObject({
            ...ws,
            code: newWSCode,
            costCenterCode: newCCCode,
            parentCode: ws.parentCode ? (oldToNewCodeMap[ws.parentCode] || currentParentCode || `${newCCCode}.01`) : undefined
          }));
          opCount++;
          
          if (opCount >= 450) await commitBatch();
        }
        
        if (opCount >= 400) await commitBatch();
      }

      await commitBatch();
    } catch (error) {
      console.error('Error reordering CCs in service:', error);
      throw error;
    }
  },

  async reorderWorkStages(baseId: string, ccCode: string, newOrder: WorkStageData[]) {
    const path = `${BASES_COLLECTION}/${baseId}/workStages`;
    try {
      const batch = writeBatch(db);
      const allWS = await this.getWorkStages(baseId);
      const targetWS = allWS.filter(ws => ws.costCenterCode === ccCode);

      // Delete target WSs
      targetWS.forEach(ws => {
        batch.delete(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code));
      });

      // Re-create with new codes (Hierarchical)
      let currentParentCode = null;
      let parentIdx = 0;
      let childIdx = 0;
      const oldToNewCodeMap: Record<string, string> = {};

      newOrder.forEach((ws) => {
        let newWSCode;
        if (!ws.parentCode) {
          parentIdx++;
          newWSCode = `${ccCode}.${parentIdx.toString().padStart(2, '0')}`;
          currentParentCode = newWSCode;
          childIdx = 0;
          oldToNewCodeMap[ws.code] = newWSCode;

          batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', newWSCode), cleanObject({
            ...ws,
            code: newWSCode
          }));
        } else {
          childIdx++;
          const newParentCode = oldToNewCodeMap[ws.parentCode] || currentParentCode || `${ccCode}.01`;
          newWSCode = `${newParentCode}.${childIdx.toString().padStart(2, '0')}`;
          oldToNewCodeMap[ws.code] = newWSCode;

          batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', newWSCode), cleanObject({
            ...ws,
            code: newWSCode,
            parentCode: newParentCode
          }));
        }
      });

      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async updateGlobalPeriod(baseId: string, ccCode: string, startDate: string, endDate: string, days: number) {
    const path = `${BASES_COLLECTION}/${baseId}/workStages`;
    try {
      const batch = writeBatch(db);
      const allWS = await this.getWorkStages(baseId);
      const ccWS = allWS.filter(ws => ws.costCenterCode === ccCode);
      
      ccWS.forEach(ws => {
        batch.update(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code), cleanObject({
          startDate,
          endDate,
          days
        }));
      });
      
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async updateGlobalPeriodForBase(baseId: string, startDate: string, endDate: string, days: number) {
    const path = `${BASES_COLLECTION}/${baseId}/workStages`;
    try {
      const batch = writeBatch(db);
      const allWS = await this.getWorkStages(baseId);
      
      allWS.forEach(ws => {
        batch.update(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code), cleanObject({
          startDate,
          endDate,
          days
        }));
      });
      
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async updateAllWorkStages(baseId: string, workStages: WorkStageData[]) {
    const path = `${BASES_COLLECTION}/${baseId}/workStages`;
    try {
      const batch = writeBatch(db);
      workStages.forEach(ws => {
        batch.set(doc(db, BASES_COLLECTION, baseId, 'workStages', ws.code), cleanObject(ws));
      });
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async seedDatabase(force = false) {
    const standardBaseId = 'base-padrao-dados';
    const basesToDelete = [
      'base-padrao-jp-construflow',
      'base-padrao-construflow',
      'base-padrao-orcamento-jp',
      'base-padrao-evolution',
      'base-padrao-orcamento',
      'base-padrao-construflow-v2'
    ];

    try {
      // Validate connection
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }

      const baseDoc = await getDocs(query(collection(db, BASES_COLLECTION)));
      
      // Delete unwanted default bases if they exist
      for (const id of basesToDelete) {
        if (baseDoc.docs.some(doc => doc.id === id)) {
          await deleteDoc(doc(db, BASES_COLLECTION, id));
        }
      }

      const hasStandardBase = baseDoc.docs.some(doc => doc.id === standardBaseId);
      
      if (!hasStandardBase || force) {
        // Delete existing CCs and WSs for this base if they exist to ensure a clean restore
        const existingCCs = await getDocs(collection(db, BASES_COLLECTION, standardBaseId, 'costCenters'));
        const existingWSs = await getDocs(collection(db, BASES_COLLECTION, standardBaseId, 'workStages'));
        
        if (!existingCCs.empty || !existingWSs.empty) {
          const deleteBatch = writeBatch(db);
          existingCCs.docs.forEach(doc => deleteBatch.delete(doc.ref));
          existingWSs.docs.forEach(doc => deleteBatch.delete(doc.ref));
          await deleteBatch.commit();
        }

        const standardBase: PlanningBase = {
          id: standardBaseId,
          code: '00',
          name: 'Base de Dados Padrão',
          description: 'Base de dados padrão do sistema',
          isDefault: true,
          createdAt: new Date().toISOString(),
          type: 'cc',
          hideMetrics: true
        };

        await setDoc(doc(db, BASES_COLLECTION, standardBaseId), cleanObject(standardBase));

        const scheduleBaseId = 'base-cronograma-fisico';
        const scheduleBase: PlanningBase = {
          id: scheduleBaseId,
          code: '01',
          name: 'Cronograma Físico',
          description: 'Acompanhamento da evolução física das obras',
          isDefault: true,
          createdAt: new Date().toISOString(),
          type: 'schedule',
          hideMetrics: false
        };
        await setDoc(doc(db, BASES_COLLECTION, scheduleBaseId), cleanObject(scheduleBase));

        const batch = writeBatch(db);
        STANDARD_BASE_COST_CENTERS.forEach(cc => {
          batch.set(doc(db, BASES_COLLECTION, standardBaseId, 'costCenters', cc.code), cleanObject(cc));
        });
        STANDARD_BASE_WORK_STAGES.forEach(ws => {
          batch.set(doc(db, BASES_COLLECTION, standardBaseId, 'workStages', ws.code), cleanObject(ws));
        });
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, BASES_COLLECTION);
    }
  }
};
