export interface CostCenterData {
  id?: string;
  code: string;
  name: string;
  unit?: string;
  description?: string;
  percentage?: number;
  createdAt?: string;
}

export interface WorkStageData {
  code: string;
  costCenterCode: string;
  name: string;
  percentage?: number;
  quantity?: number;
  unit?: string;
  unitPrice?: number;
  unitPriceLabor?: number;
  unitPriceMaterials?: number;
  discountPercentage?: number;
  totalWithoutBDI?: number;
  unitPriceWithBDI_Labor?: number;
  unitPriceWithBDI_Materials?: number;
  totalWithBDI?: number;
  totalPrice?: number;
  days?: number;
  startDate?: string;
  endDate?: string;
  parentCode?: string;
  executedPercentage?: number;
}

export const INITIAL_COST_CENTERS: CostCenterData[] = [];
export const INITIAL_WORK_STAGES: WorkStageData[] = [];
export const INITIAL_BUDGET_COST_CENTERS: CostCenterData[] = [];
export const INITIAL_BUDGET_WORK_STAGES: WorkStageData[] = [];
