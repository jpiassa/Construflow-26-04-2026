import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import * as XLSX from 'xlsx';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Save, 
  X, 
  ChevronRight, 
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  BarChart3,
  Database,
  Binary,
  ArrowRightLeft,
  ArrowRight,
  Copy,
  RefreshCw,
  Percent,
  Scale,
  Calculator,
  Columns,
  AlertCircle,
  GripVertical,
  List,
  ListOrdered,
  Hash,
  LayoutGrid,
  Filter,
  Grid as GridIcon,
  ChevronsUpDown,
  ChevronsDownUp,
  Table,
  Square,
  CheckSquare,
  FileText,
  FileDown,
  FileSpreadsheet,
  File as FileIcon,
  Calendar,
  CalendarDays,
  Clock,
  HardHat,
  Upload
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth } from '@/src/contexts/AuthContext';
import { planningService, PlanningBase } from '@/src/services/planningService';
import { Obra } from '@/src/types';
import { CostCenterData, WorkStageData } from '@/src/constants/initialPlanningData';
import { db } from '@/src/lib/firebase';
import { doc, writeBatch } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { GanttScheduler } from '../GanttScheduler';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { maskDecimal, parseDecimal } from '@/src/lib/masks';
import { NumberInput } from '@/src/components/common/NumberInput';
import { generatePDF, generateXLSX, generateDOCX } from '@/src/lib/reportGenerator';

const formatNumber = (val: number | undefined | null) => {
  if (val === undefined || val === null) return '0,00';
  return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const calculateWSMetrics = (wsData: WorkStageData, bdi: number) => {
  const bdiFactor = 1 + (bdi || 0) / 100;
  const qty = Number(wsData.quantity) || 0;
  const unitLabor = Number(wsData.unitPriceLabor) || 0;
  const unitMat = Number(wsData.unitPriceMaterials) || 0;
  const disc = (Number(wsData.discountPercentage) || 0) / 100;

  const totalWithoutBDI = qty * (unitLabor + unitMat) * (1 - disc);
  const unitWithBDI_Labor = unitLabor * bdiFactor;
  const unitWithBDI_Materials = unitMat * bdiFactor;
  const totalWithBDI = qty * (unitWithBDI_Labor + unitWithBDI_Materials) * (1 - disc);
  
  return {
    ...wsData,
    totalWithoutBDI,
    unitPriceWithBDI_Labor: unitWithBDI_Labor,
    unitPriceWithBDI_Materials: unitWithBDI_Materials,
    totalWithBDI,
    totalPrice: totalWithBDI
  };
};

interface BaseCardProps {
  base: PlanningBase;
  mode: 'grid' | 'list' | 'kanban' | 'table';
  selectedBases: string[];
  setSelectedBases: React.Dispatch<React.SetStateAction<string[]>>;
  handleCopyBase: (base: PlanningBase) => void;
  handleEdit: (type: 'base' | 'cc' | 'ws', item: any) => void;
  handleDelete: (type: 'base' | 'cc' | 'ws', id: string, name: string) => void;
  setSelectedBase: (base: PlanningBase) => void;
  setView: (view: 'main' | 'bases' | 'database' | 'composer' | 'new-base-options') => void;
}

const BaseCard: React.FC<BaseCardProps> = ({ 
  base, 
  mode, 
  selectedBases, 
  setSelectedBases, 
  handleCopyBase, 
  handleEdit, 
  handleDelete, 
  setSelectedBase, 
  setView 
}) => {
  const isSelected = selectedBases.includes(base.id);
  
  const toggleSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSelected) setSelectedBases(selectedBases.filter(id => id !== base.id));
    else setSelectedBases([...selectedBases, base.id]);
  };

  if (mode === 'table') {
    return (
      <div className={cn(
        "group bg-white px-4 py-2 rounded-xl border transition-all flex items-center gap-4 hover:border-accent-primary shadow-sm",
        isSelected ? "border-accent-primary bg-accent-primary/5" : "border-slate-100"
      )}>
        <button onClick={toggleSelection} className={cn("transition-colors", isSelected ? "text-accent-primary" : "text-slate-300 group-hover:text-slate-400")}>
          {isSelected ? <CheckSquare size={16} /> : <Square size={16} />}
        </button>
        
        <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-accent-primary shrink-0 border border-slate-100 shadow-sm">
          {base.type === 'cc' ? <Database size={16} /> : 
           base.type === 'budget' ? <Calculator size={16} /> : 
           <BarChart3 size={16} />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono text-text-muted bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100 italic leading-none">
              {base.code}
            </span>
            <h3 className="font-bold text-slate-700 text-xs truncate uppercase tracking-tight">{base.name}</h3>
          </div>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <span className={cn(
            "px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest",
            base.isDefault ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-400"
          )}>
            {base.isDefault ? 'Padrão' : 'Personalizada'}
          </span>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
            <button 
              onClick={() => handleCopyBase(base)} 
              className="p-1.5 text-slate-300 hover:text-accent-primary transition-all"
              title={base.isDefault ? "Usar como Referência" : "Copiar"}
            >
              <Copy size={13} />
            </button>
            {!base.isDefault && (
              <button 
                onClick={() => handleDelete('base', base.id, base.name)} 
                className="p-1.5 text-slate-300 hover:text-red-500 transition-all"
                title="Excluir"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>

          <button 
            onClick={() => {
              setSelectedBase(base);
              setView('database');
            }}
            className="w-8 h-8 bg-slate-50 text-accent-primary rounded-lg hover:bg-accent-primary hover:text-white transition-all flex items-center justify-center border border-slate-100"
            title="Abrir"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'list') {
    return (
      <div className={cn(
        "group bg-white p-4 rounded-2xl border transition-all flex items-center gap-4 hover:border-accent-primary shadow-sm",
        isSelected ? "border-accent-primary bg-accent-primary/5" : "border-slate-100"
      )}>
        <button onClick={toggleSelection} className={cn("transition-colors", isSelected ? "text-accent-primary" : "text-slate-300 group-hover:text-slate-400")}>
          {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
        </button>
        
        <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-accent-primary shrink-0">
          {base.type === 'cc' ? <Database size={20} /> : 
           base.type === 'budget' ? <Calculator size={20} /> : 
           <BarChart3 size={20} />}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[10px] font-mono text-text-muted bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
              {base.code}
            </span>
            <h3 className="font-bold text-text-primary truncate">{base.name}</h3>
          </div>
          <p className="text-xs text-text-muted truncate">{base.description || 'Sem descrição.'}</p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className={cn(
            "px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-widest",
            base.isDefault ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-500"
          )}>
            {base.isDefault ? 'Padrão' : 'Personalizada'}
          </span>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={() => handleCopyBase(base)} 
              className="p-1.5 text-slate-400 hover:text-accent-primary hover:bg-slate-50 rounded-lg transition-all"
              title={base.isDefault ? "Usar como Referência" : "Copiar"}
            >
              <Copy size={14} />
            </button>
            {!base.isDefault && (
              <button 
                onClick={() => handleEdit('base', base)} 
                className="p-1.5 text-slate-400 hover:text-accent-primary hover:bg-slate-50 rounded-lg transition-all"
                title="Editar"
              >
                <Edit2 size={14} />
              </button>
            )}
            {!base.isDefault && (
              <button 
                onClick={() => handleDelete('base', base.id, base.name)} 
                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                title="Excluir"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>

          <button 
            onClick={() => {
              setSelectedBase(base);
              setView('database');
            }}
            className="p-2.5 bg-slate-50 text-accent-primary rounded-xl hover:bg-accent-primary hover:text-white transition-all flex items-center justify-center"
            title="Abrir Configurações"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "group bg-white p-6 rounded-2xl border transition-all hover:border-accent-primary shadow-sm relative",
      isSelected ? "border-accent-primary bg-accent-primary/5" : "border-slate-100"
    )}>
      <button onClick={toggleSelection} className={cn("absolute top-4 left-4 transition-colors z-10", isSelected ? "text-accent-primary" : "text-slate-300 opacity-0 group-hover:opacity-100")}>
        {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
      </button>

      <div className="flex items-start justify-between mb-4 pl-6">
        <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center text-accent-primary">
          {base.type === 'cc' ? <Database size={20} /> : 
           base.type === 'budget' ? <Calculator size={20} /> : 
           <BarChart3 size={20} />}
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => handleCopyBase(base)} 
            className="p-1.5 text-text-muted hover:text-accent-primary hover:bg-slate-50 rounded-lg transition-all"
            title={base.isDefault ? "Usar como Referência" : "Copiar"}
          >
            <Copy size={14} />
          </button>
          {!base.isDefault && (
            <button 
              onClick={() => handleEdit('base', base)} 
              className="p-1.5 text-text-muted hover:text-accent-primary hover:bg-slate-50 rounded-lg transition-all"
              title="Editar"
            >
              <Edit2 size={14} />
            </button>
          )}
          {!base.isDefault && (
            <button 
              onClick={() => handleDelete('base', base.id, base.name)} 
              className="p-1.5 text-text-muted hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
              title="Excluir"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>
      
      <h3 className="font-bold text-text-primary mb-1">{base.name}</h3>
      <p className="text-xs text-text-muted line-clamp-2 mb-6 h-8">{base.description || 'Sem descrição.'}</p>
      
      <div className="flex items-center justify-between pt-4 border-t border-slate-50">
        <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">
          {base.isDefault ? 'Base Padrão' : 'Personalizada'}
        </span>
        <button 
          onClick={() => {
            setSelectedBase(base);
            setView('database');
          }}
          className="p-2.5 bg-slate-50 text-accent-primary rounded-xl hover:bg-accent-primary hover:text-white transition-all flex items-center justify-center"
          title="Abrir Configurações"
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};

const COMMON_UNITS = [
  { value: 'un', label: 'un - Unidade' },
  { value: 'm', label: 'm - Metro' },
  { value: 'm2', label: 'm2 - Metro Quadrado' },
  { value: 'm3', label: 'm3 - Metro Cúbico' },
  { value: 'kg', label: 'kg - Quilograma' },
  { value: 't', label: 't - Tonelada' },
  { value: 'l', label: 'l - Litro' },
  { value: 'h', label: 'h - Hora' },
  { value: 'dia', label: 'dia - Dia' },
  { value: 'mês', label: 'mês - Mês' },
  { value: 'vb', label: 'vb - Verba' },
  { value: 'cj', label: 'cj - Conjunto' },
  { value: 'par', label: 'par - Par' },
];

const calculateDays = (start?: string, end?: string) => {
  if (!start || !end) return 0;
  const s = new Date(start + 'T12:00:00');
  const e = new Date(end + 'T12:00:00');
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return 0;
  const diffTime = e.getTime() - s.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Inclusive
  return diffDays > 0 ? diffDays : 0;
};

const addDays = (dateStr: string, days: number) => {
  if (!dateStr || isNaN(days) || days <= 0) return dateStr;
  const date = new Date(dateStr + 'T12:00:00');
  if (isNaN(date.getTime())) return dateStr;
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

interface WorkStageItemProps {
  ws: WorkStageData;
  prevWS?: WorkStageData;
  index: number;
  totalItems: number;
  isEditing: { type: 'cc' | 'ws' | 'base' | 'copy', code: string, originalCode?: string } | null;
  handleSave: () => Promise<void>;
  setIsEditing: (val: any) => void;
  handleEdit: (type: 'cc' | 'ws' | 'base', item: any) => void;
  handleDelete: (type: 'cc' | 'ws' | 'base', code: string, name: string) => void;
  onMove: (direction: 'up' | 'down') => void;
  baseType: 'cc' | 'budget' | 'schedule';
  ccTotalValue: number;
  ccTotalDays: number;
  projectTotalDays: number;
  handleCopyWS: (ws: WorkStageData) => void;
  isSelected?: boolean;
  onSelect?: (code: string) => void;
  isEditingServices?: boolean;
  onLocalDataChange?: (wsCode: string, data: WorkStageData) => void;
  localData?: WorkStageData;
  hideMetrics?: boolean;
  handleAddSubWS?: (parentWS: WorkStageData) => void;
  isDefault?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  groupTotals?: Record<string, { without: number; with: number }>;
  bdi: number;
}

function WorkStageItem({ 
  ws, 
  prevWS,
  index, 
  totalItems, 
  isEditing, 
  handleSave, 
  setIsEditing, 
  handleEdit, 
  handleDelete, 
  onMove, 
  baseType, 
  ccTotalValue, 
  ccTotalDays,
  projectTotalDays,
  handleCopyWS, 
  isSelected, 
  onSelect,
  isEditingServices,
  onLocalDataChange,
  localData,
  hideMetrics,
  handleAddSubWS,
  isDefault,
  isFirst,
  isLast,
  groupTotals,
  bdi
}: WorkStageItemProps) {
  const currentData = localData || ws;
  const metrics = calculateWSMetrics(currentData, bdi);
  const wsValue = Number(metrics.totalWithBDI || metrics.totalPrice) || 0;
  
  const parentTotal = ws.parentCode && groupTotals
    ? (groupTotals[ws.parentCode]?.with || 0) 
    : ccTotalValue;

  const rowPercentage = (baseType === 'budget' && parentTotal > 0) 
    ? (wsValue / parentTotal) * 100 
    : 0;
  
  const gridCols = hideMetrics || baseType === 'cc'
    ? "grid-cols-[120px_1fr_80px]"
    : baseType === 'budget' 
      ? "grid-cols-[120px_1fr_60px_80px_90px_90px_100px_110px_110px_110px_60px]" 
      : baseType === 'schedule'
        ? "grid-cols-[120px_1fr_100px_80px_150px_60px]"
        : "grid-cols-[120px_1fr_100px_80px_60px]";

  const isRepeatedDate = prevWS && prevWS.startDate === currentData.startDate && prevWS.endDate === currentData.endDate;
  const displayDays = isRepeatedDate ? "" : (currentData.days || 0);
  
  const isSubItem = !!ws.parentCode;
  
  return (
    <div 
      className={cn(
        "grid gap-3 p-2.5 items-center rounded-xl transition-all group/item border border-transparent",
        gridCols,
        isEditingServices && "bg-accent-primary/5 border-accent-primary/20",
        !isSubItem ? "bg-slate-50/80 border-slate-100 shadow-sm" : "hover:bg-slate-50/30"
      )}
    >
      <div className="flex items-center gap-1">
        {isEditingServices ? (
          <div className="p-1 text-amber-500">
            <Edit2 size={12} />
          </div>
        ) : isEditing?.type === 'ws' && isEditing.code === ws.code ? (
          <>
            <button onClick={handleSave} title="Salvar" className="p-1 text-green-600 hover:bg-green-50 rounded-lg transition-all"><Save size={12} /></button>
            <button onClick={() => setIsEditing(null)} title="Cancelar" className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-all"><X size={12} /></button>
          </>
        ) : (
          <>
            <div className="flex flex-col">
              <button 
                type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMove('up'); }} 
                disabled={isFirst}
                className="p-0.5 text-slate-300 hover:text-amber-500 disabled:opacity-0 transition-all"
              >
                <ChevronUp size={12} />
              </button>
              <button 
                type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onMove('down'); }} 
                disabled={isLast}
                className="p-0.5 text-slate-300 hover:text-amber-500 disabled:opacity-0 transition-all"
              >
                <ChevronDown size={12} />
              </button>
            </div>
            {!isDefault && (
              <>
                <button onClick={() => handleEdit('ws', ws)} title="Editar" className="p-1 text-[#F59E0B] hover:scale-110 transition-all"><Edit2 size={12} /></button>
                {!isSubItem && (
                  <button 
                    onClick={() => handleAddSubWS?.(ws)} 
                    title="Adicionar Serviço" 
                    className="flex items-center gap-1 p-1 text-accent-primary hover:scale-105 transition-all bg-accent-primary/5 rounded border border-accent-primary/10"
                  >
                    <Plus size={12} />
                    <span className="text-[8px] font-black uppercase tracking-tighter">Serviço</span>
                  </button>
                )}
                <button onClick={() => handleDelete('ws', ws.code, ws.name)} title="Excluir" className="p-1 text-slate-400 hover:text-red-600 transition-all"><Trash2 size={12} /></button>
              </>
            )}
            <button 
              onClick={() => onSelect?.(ws.code)} 
              title="Selecionar" 
              className={cn(
                "p-1 transition-all",
                isSelected ? "text-amber-500" : "text-slate-400 hover:text-amber-500"
              )}
            >
              {isSelected ? <CheckSquare size={12} /> : <Square size={12} />}
            </button>
          </>
        )}
      </div>

      {isEditingServices ? (
        <>
          <div className={cn(
            "text-xs text-text-secondary flex items-center gap-2 overflow-hidden flex-1",
            isSubItem && "pl-6"
          )}>
            <input 
              type="text"
              value={currentData.code || ''}
              readOnly
              className="text-[10px] font-mono text-text-muted shrink-0 bg-slate-50 px-2 py-1.5 rounded-md border border-slate-200 w-16 focus:outline-none cursor-not-allowed"
            />
            <input 
              type="text"
              value={currentData.name || ''}
              onChange={(e) => onLocalDataChange?.(ws.code, { ...currentData, name: e.target.value })}
              className={cn(
                "flex-1 text-slate-600 bg-white px-3 py-1.5 rounded-md border border-slate-200 focus:ring-2 focus:ring-amber-500/20 outline-none",
                !isSubItem ? "font-black uppercase tracking-tight" : "font-medium"
              )}
            />
          </div>
          
          {baseType === 'budget' && (
            <>
              {/* UNIT */}
              <div className="flex items-center">
                <input 
                  type="text"
                  value={currentData.unit || ''}
                  onChange={(e) => onLocalDataChange?.(ws.code, { ...currentData, unit: e.target.value })}
                  placeholder="Un"
                  className="w-full px-1 py-1.5 bg-white border border-slate-200 rounded text-[10px] text-center focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>

              {/* QTY */}
              <div className="flex items-center">
                <input 
                  type="number"
                  value={currentData.quantity || ''}
                  onChange={(e) => onLocalDataChange?.(ws.code, { ...currentData, quantity: parseFloat(e.target.value) || 0 })}
                  placeholder="0,00"
                  className="w-full px-1 py-1.5 bg-white border border-slate-200 rounded text-[10px] text-right focus:ring-2 focus:ring-amber-500/20 outline-none font-bold"
                />
              </div>

              {/* M.O. S/ BDI */}
              <div className="flex items-center">
                <NumberInput 
                  value={currentData.unitPriceLabor || 0}
                  onChange={(val) => onLocalDataChange?.(ws.code, { ...currentData, unitPriceLabor: val })}
                  className="w-full px-1 py-1.5 bg-white border border-slate-200 rounded text-[10px] text-right focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>

              {/* MAT S/ BDI */}
              <div className="flex items-center">
                <NumberInput 
                  value={currentData.unitPriceMaterials || 0}
                  onChange={(val) => onLocalDataChange?.(ws.code, { ...currentData, unitPriceMaterials: val })}
                  className="w-full px-1 py-1.5 bg-white border border-slate-200 rounded text-[10px] text-right focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>

              {/* TOTAL S/ BDI */}
              <div className="text-right text-[10px] font-bold text-slate-400">
                {formatNumber(metrics.totalWithoutBDI)}
              </div>

              {/* M.O. C/ BDI */}
              <div className="flex items-center">
                <NumberInput 
                  value={metrics.unitPriceWithBDI_Labor || 0}
                  onChange={(val) => {
                    const bdiFactor = 1 + (bdi || 0) / 100;
                    const unitPriceLabor = val / bdiFactor;
                    onLocalDataChange?.(ws.code, { ...currentData, unitPriceLabor });
                  }}
                  className="w-full px-1 py-1.5 bg-amber-50 border border-amber-200 rounded text-[10px] text-right text-amber-900 focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>

              {/* MAT C/ BDI */}
              <div className="flex items-center">
                <NumberInput 
                  value={metrics.unitPriceWithBDI_Materials || 0}
                  onChange={(val) => {
                    const bdiFactor = 1 + (bdi || 0) / 100;
                    const unitPriceMaterials = val / bdiFactor;
                    onLocalDataChange?.(ws.code, { ...currentData, unitPriceMaterials });
                  }}
                  className="w-full px-1 py-1.5 bg-amber-50 border border-amber-200 rounded text-[10px] text-right text-amber-900 focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>

              {/* TOTAL C/ BDI */}
              <div className="text-right text-[10px] font-black text-slate-800 bg-slate-100/50 py-1 rounded px-1.5 border border-slate-200">
                {formatNumber(metrics.totalWithBDI)}
              </div>
            </>
          )}

          {baseType === 'cc' && (
            <div className="flex items-center">
              <input 
                type="text"
                value={currentData.unit || ''}
                onChange={(e) => onLocalDataChange?.(ws.code, { ...currentData, unit: e.target.value })}
                placeholder="Un"
                className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-[10px] text-center focus:ring-2 focus:ring-amber-500/20 outline-none"
              />
            </div>
          )}
          
          {!hideMetrics && baseType !== 'cc' && (
            <>
              <div className="text-right">
                <input 
                  type="date"
                  value={currentData.startDate || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    const endDate = currentData.endDate || '';
                    const days = calculateDays(val, endDate);
                    onLocalDataChange?.(ws.code, { ...currentData, startDate: val, days });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSave();
                  }}
                  className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-[10px] focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>

              <div className="text-right">
                <input 
                  type="number"
                  value={currentData.days || ''}
                  onChange={(e) => {
                    const val = parseInt(e.target.value) || 0;
                    const startDate = currentData.startDate || '';
                    const endDate = val > 0 ? addDays(startDate, val - 1) : startDate;
                    onLocalDataChange?.(ws.code, { ...currentData, days: val, endDate });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSave();
                  }}
                  className="w-16 px-2 py-1.5 bg-white border border-slate-200 rounded text-right text-[11px] focus:ring-2 focus:ring-amber-500/20 outline-none"
                />
              </div>
            </>
          )}
        </>
      ) : isEditing?.type === 'ws' && isEditing.code === ws.code ? (
        <div className="col-span-2 flex items-center gap-2 text-accent-primary animate-pulse">
          <RefreshCw size={12} className="animate-spin" />
          <span className="text-xs font-bold">Editando no modal...</span>
        </div>
      ) : (
        <>
          <div className={cn(
            "text-xs text-text-secondary flex items-center gap-2 overflow-hidden flex-1",
            isSubItem && "pl-6"
          )}>
            <span className={cn(
              "truncate text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-[#E2E8F0] flex-1 flex items-center justify-between",
              !isSubItem ? "font-black uppercase tracking-tight" : "font-medium"
            )}>
              <div className="flex items-center gap-2 truncate flex-1">
                <span className="font-mono text-text-muted mr-2 text-[8px]">{ws.code}</span>
                <span className="truncate">{ws.name}</span>
              </div>
              {baseType === 'budget' && (
                <div className="flex items-center gap-3 shrink-0 ml-4 pointer-events-none">
                  {/* Minimized metrics in view mode to keep UI clean */}
                  <span className="text-[9px] font-bold text-slate-400 px-1 border-r border-slate-100">
                    {ws.unit}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 px-1 border-r border-slate-100">
                    {formatNumber(ws.quantity)}
                  </span>
                  <span className="text-[10px] font-black text-slate-800">
                    {formatNumber(metrics.totalWithBDI)}
                  </span>
                  <span className="text-[10px] font-black text-accent-primary bg-accent-primary/5 px-1.5 py-0.5 rounded border border-accent-primary/10 leading-none">
                    {formatNumber(rowPercentage)}%
                  </span>
                </div>
              )}
            </span>
          </div>
          
          {!hideMetrics && baseType !== 'cc' && baseType !== 'budget' && (
            <>
              <div className="text-right text-[10px] text-slate-500">
                {ws.startDate ? new Date(ws.startDate + 'T12:00:00').toLocaleDateString('pt-BR') : '-'}
              </div>
 
              <div className="text-right text-xs text-slate-500">
                {displayDays}
              </div>

              {baseType === 'schedule' && (
                <div className="flex items-center gap-2 px-2">
                  <input 
                    type="range"
                    min="0"
                    max="100"
                    value={currentData.executedPercentage || 0}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      onLocalDataChange?.(ws.code, { ...currentData, executedPercentage: val });
                    }}
                    className="flex-1 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-accent-primary"
                  />
                  <div className="w-12 text-right">
                    <input 
                      type="number"
                      min="0"
                      max="100"
                      value={currentData.executedPercentage || 0}
                      onChange={(e) => {
                        const val = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
                        onLocalDataChange?.(ws.code, { ...currentData, executedPercentage: val });
                      }}
                      className="w-full text-right text-[10px] font-black text-accent-primary bg-transparent focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </>
          )}
          {baseType === 'cc' && (
            <div className="text-right">
              <span className="text-[10px] font-bold text-slate-500">
                {ws.unit || '-'}
              </span>
            </div>
          )}
        </>
      )}
      {baseType !== 'cc' && (
        <div className="text-right">
          <span className={cn(
            "text-[10px] font-black uppercase tracking-widest",
            isEditingServices ? "text-amber-500" : "text-accent-primary"
          )}>
            {formatNumber(rowPercentage)}%
          </span>
        </div>
      )}
    </div>
  );
}

interface CostCenterItemProps {
  cc: CostCenterData;
  baseId: string;
  index: number;
  totalItems: number;
  workStages: WorkStageData[];
  expandedCC: string[];
  toggleCC: (code: string) => void;
  isEditing: { type: 'cc' | 'ws' | 'base' | 'copy', code: string, originalCode?: string } | null;
  editData: any;
  handleSave: () => Promise<void>;
  setIsEditing: (val: any) => void;
  handleEdit: (type: 'cc' | 'ws' | 'base', item: any) => void;
  handleDelete: (type: 'cc' | 'ws' | 'base', code: string, name: string) => void;
  handleReorderWS: (ccCode: string, newOrder: WorkStageData[]) => Promise<void>;
  handleRedistributeWS: (ccCode: string) => Promise<void>;
  isAdding: 'cc' | 'ws' | 'base' | 'copy' | 'bulk-base' | null;
  newData: any;
  setIsAdding: (val: any) => void;
  setNewData: (val: any) => void;
  onMove: (direction: 'up' | 'down') => void;
  onMoveWS: (ccCode: string, wsIndex: number, direction: 'up' | 'down') => void;
  isSearching: boolean;
  displayMode: 'list' | 'grid' | 'table' | 'kanban';
  baseType: 'cc' | 'budget' | 'schedule';
  handleCopyCC: (cc: CostCenterData) => void;
  handleCopyWS: (ws: WorkStageData) => void;
  projectTotalValue: number;
  projectTotalDays: number;
  isSelected?: boolean;
  onSelect?: (code: string) => void;
  bdi?: number;
  selectedWS?: string[];
  onSelectWS?: (code: string) => void;
  hideMetrics?: boolean;
  view: string;
  setView: (view: 'main' | 'bases' | 'database' | 'composer' | 'new-base-options') => void;
  isDefault?: boolean;
}

function CostCenterItem({ 
  cc, 
  baseId,
  index,
  totalItems,
  workStages, 
  expandedCC, 
  toggleCC, 
  isEditing, 
  editData,
  handleSave, 
  setIsEditing, 
  handleEdit, 
  handleDelete,
  handleReorderWS,
  handleRedistributeWS,
  isAdding,
  newData,
  setIsAdding,
  setNewData,
  onMove,
  onMoveWS,
  isSearching,
  displayMode,
  baseType,
  handleCopyCC,
  handleCopyWS,
  projectTotalValue,
  projectTotalDays,
  isSelected,
  onSelect,
  selectedWS,
  onSelectWS,
  hideMetrics,
  view,
  setView,
  isDefault,
  bdi // Added from props
}: CostCenterItemProps) {
  const [isEditingMode, setIsEditingMode] = useState(false);
  const [localCCData, setLocalCCData] = useState<CostCenterData>(cc);
  const [localWSData, setLocalWSData] = useState<Record<string, WorkStageData>>({});
  const [distributeStartDate, setDistributeStartDate] = useState('');
  const [distributeEndDate, setDistributeEndDate] = useState('');

  useEffect(() => {
    setLocalCCData(cc);
  }, [cc]);

  const ccWorkStages = workStages.filter(ws => ws.costCenterCode === cc.code);
  const etapasCount = ccWorkStages.filter(ws => !ws.parentCode).length;
  const servicosCount = ccWorkStages.filter(ws => ws.parentCode).length;

  const handleDistributeDates = () => {
    if (!distributeStartDate || !distributeEndDate) return;
    
    const totalDays = calculateDays(distributeStartDate, distributeEndDate);
    if (totalDays <= 0) return;

    const stagesToUpdate = ccWorkStages;
    if (stagesToUpdate.length === 0) return;

    const newLocalWSData = { ...localWSData };

    stagesToUpdate.forEach((ws) => {
      newLocalWSData[ws.code] = {
        ...(newLocalWSData[ws.code] || ws),
        startDate: distributeStartDate,
        endDate: distributeEndDate,
        days: totalDays
      };
    });

    setLocalWSData(newLocalWSData);
  };

  const ccStartDate = useMemo(() => {
    const dates = ccWorkStages.map(ws => {
      if (isEditingMode) {
        const local = localWSData[ws.code];
        return local?.startDate || ws.startDate;
      }
      return ws.startDate;
    }).filter(Boolean) as string[];
    if (dates.length === 0) return null;
    return dates.sort()[0];
  }, [ccWorkStages, isEditingMode, localWSData]);

  const ccEndDate = useMemo(() => {
    const dates = ccWorkStages.map(ws => {
      if (isEditingMode) {
        const local = localWSData[ws.code];
        return local?.endDate || ws.endDate;
      }
      return ws.endDate;
    }).filter(Boolean) as string[];
    if (dates.length === 0) return null;
    return dates.sort().reverse()[0];
  }, [ccWorkStages, isEditingMode, localWSData]);

  const onAddSubWS = (parent: WorkStageData) => {
    const ccWS = workStages.filter(w => w.costCenterCode === parent.costCenterCode);
    const siblings = ccWS.filter(w => w.parentCode === parent.code);
    const maxSubSubCode = siblings.reduce((max, w) => {
      const parts = w.code.split('.');
      return parts.length > 2 ? Math.max(max, parseInt(parts[2]) || 0) : max;
    }, 0);
    const nextSubSubCode = (maxSubSubCode + 1).toString().padStart(2, '0');
    const nextCode = `${parent.code}.${nextSubSubCode}`;
    
    setIsAdding('ws');
    setNewData({ 
      costCenterCode: parent.costCenterCode, 
      code: nextCode, 
      parentCode: parent.code,
      name: '', 
      percentage: 0,
      startDate: parent.startDate || '',
      endDate: parent.endDate || '',
      days: parent.days || 0,
      quantity: 0,
      unit: '',
      unitPrice: 0,
      totalPrice: 0
    });
  };

  const ccPeriodDays = useMemo(() => {
    if (!ccStartDate || !ccEndDate) return 0;
    return calculateDays(ccStartDate, ccEndDate);
  }, [ccStartDate, ccEndDate]);

  const handleSaveAll = async () => {
    // Exit editing mode immediately
    const stagesToSave = [...ccWorkStages];
    const localWS = { ...localWSData };
    const localCC = { ...localCCData };
    
    setIsEditingMode(false);
    setLocalWSData({});

    try {
      const batch = writeBatch(db);
      
      // Calculate CC Percentage relative to project
      const ccPct = projectTotalValue > 0 ? (ccTotalValue / projectTotalValue) * 100 : 0;
      const finalCC = { ...localCC, percentage: ccPct };
      
      // Save Cost Center if changed
      if (finalCC.code !== cc.code || finalCC.name !== cc.name || finalCC.description !== cc.description || finalCC.percentage !== cc.percentage) {
        const ccRef = doc(db, 'planningBases', baseId, 'costCenters', finalCC.code);
        batch.set(ccRef, finalCC, { merge: true });
      }
      
      for (const ws of stagesToSave) {
        const currentWS = localWS[ws.code] || ws;
        const calculated = calculateWSMetrics(currentWS, bdi || 0);
        
        let pct = 0;
        if (baseType === 'budget') {
          const parentTotal = ws.parentCode 
            ? (groupTotals[ws.parentCode]?.with || 0) 
            : ccTotalValue;
          pct = parentTotal > 0 ? (calculated.totalWithBDI / parentTotal) * 100 : 0;
        } else {
          pct = ccTotalDays > 0 ? (Number(currentWS.days) / ccTotalDays) * 100 : 0;
        }
        
        const finalData = { ...calculated, percentage: pct };
        const wsRef = doc(db, 'planningBases', baseId, 'workStages', ws.code);
        batch.set(wsRef, finalData, { merge: true });
      }

      await batch.commit();
      setIsEditingMode(false);
      setLocalWSData({});
    } catch (error) {
      console.error('Error saving all:', error);
      alert('Erro ao salvar alterações.');
    }
  };
  
  const groupTotals = useMemo(() => {
    const totals: Record<string, { without: number; with: number }> = {};
    ccWorkStages.forEach(ws => {
      if (ws.parentCode) {
        const currentWS = (isEditingMode && localWSData[ws.code]) ? localWSData[ws.code] : ws;
        const metrics = calculateWSMetrics(currentWS, bdi || 0);
        if (!totals[ws.parentCode]) totals[ws.parentCode] = { without: 0, with: 0 };
        totals[ws.parentCode].without += metrics.totalWithoutBDI;
        totals[ws.parentCode].with += metrics.totalWithBDI;
      }
    });
    return totals;
  }, [ccWorkStages, localWSData, isEditingMode, bdi]);

  const ccTotalValue = useMemo(() => {
    // Sum all services (items with parentCode) or stages that have no children
    return ccWorkStages.reduce((sum, ws) => {
      const hasChildren = ccWorkStages.some(w => w.parentCode === ws.code);
      if (ws.parentCode || (!ws.parentCode && !hasChildren)) {
        const currentWS = (isEditingMode && localWSData[ws.code]) ? localWSData[ws.code] : ws;
        const metrics = calculateWSMetrics(currentWS, bdi || 0);
        return sum + metrics.totalWithBDI;
      }
      return sum;
    }, 0);
  }, [ccWorkStages, localWSData, isEditingMode, bdi]);

  const ccProjectPercentage = useMemo(() => {
    if (!projectTotalValue || projectTotalValue === 0) return 0;
    return (ccTotalValue / projectTotalValue) * 100;
  }, [ccTotalValue, projectTotalValue]);

  const ccTotalDays = useMemo(() => {
    return ccWorkStages.reduce((sum, ws) => {
      let d = Number(ws.days) || 0;
      if (isEditingMode && localWSData[ws.code]) {
        d = Number(localWSData[ws.code].days) || 0;
      } else if (isEditing?.type === 'ws' && isEditing.code === ws.code) {
        d = Number(editData?.days) || 0;
      }
      return sum + d;
    }, 0) + (isAdding === 'ws' && newData?.costCenterCode === cc.code ? (Number(newData?.days) || 0) : 0);
  }, [ccWorkStages, isEditing, editData, isAdding, newData, isEditingMode, localWSData]);

  const totalWSPercentage = ccWorkStages.reduce((sum, ws) => {
    // Only sum top-level stages (Etapas)
    if (ws.parentCode) return sum;
    
    const hasChildren = ccWorkStages.some(w => w.parentCode === ws.code);
    let val = 0;
    if (hasChildren) {
      val = groupTotals[ws.code]?.with || 0;
    } else {
      val = (isEditingMode && localWSData[ws.code]) 
        ? calculateWSMetrics(localWSData[ws.code], bdi || 0).totalWithBDI
        : (isEditing?.type === 'ws' && isEditing.code === ws.code) ? Number(editData?.totalWithBDI || editData?.totalPrice) : Number(ws.totalWithBDI || ws.totalPrice);
    }
    
    let pct = 0;
    if (baseType === 'budget') {
      pct = ccTotalValue > 0 ? (val / ccTotalValue) * 100 : 0;
    } else {
      const d = (isEditingMode && localWSData[ws.code])
        ? Number(localWSData[ws.code].days)
        : (isEditing?.type === 'ws' && isEditing.code === ws.code) ? Number(editData?.days) : Number(ws.days);
      pct = ccTotalDays > 0 ? (d / ccTotalDays) * 100 : 0;
    }
    return sum + pct;
  }, 0) + (isAdding === 'ws' && newData?.costCenterCode === cc.code && !newData.parentCode ? (
    baseType === 'budget' 
      ? (ccTotalValue > 0 ? (Number(newData?.totalWithBDI || newData?.totalPrice) / ccTotalValue) * 100 : 0)
      : (ccTotalDays > 0 ? (Number(newData?.days) / ccTotalDays) * 100 : 0)
  ) : 0);

  if (displayMode === 'kanban') {
    return (
      <div className="flex flex-col items-center p-6 h-full w-full bg-white rounded-[24px] border border-slate-100 shadow-sm hover:shadow-md hover:border-[#F59E0B] cursor-grab active:cursor-grabbing transition-all group relative">
        {/* Top Left: Grip and Code */}
        <div className="absolute top-4 left-4 flex items-center gap-2">
          <div className="text-slate-200">
            <GripVertical size={16} />
          </div>
          <span className="text-xs font-mono text-slate-400 font-medium">{cc.code}</span>
        </div>

        {/* Center Content */}
        <div className="flex-1 flex flex-col items-center justify-center text-center w-full">
          <div className="w-14 h-14 bg-[#FFFBEB] rounded-2xl flex items-center justify-center text-[#F59E0B] mb-5 shadow-sm border border-[#FEF3C7]">
            <Database size={28} />
          </div>
          
          <h3 className="font-bold text-[#1E293B] text-sm uppercase tracking-tight mb-2 line-clamp-2 px-2 leading-tight">
            {cc.name}
          </h3>
          
          <div className="flex flex-col gap-1.5 flex-1 w-full items-center justify-center">
            {baseType === 'budget' && (
              <div className="flex flex-col items-center mb-4 gap-0.5 w-full">
                <span className="text-[12px] font-black text-slate-700">
                  {ccTotalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
                <span className="text-[10px] font-bold text-accent-primary px-2 py-0.5 bg-accent-primary/5 rounded-full border border-accent-primary/10">
                  {formatNumber(ccProjectPercentage)}% do Total
                </span>
              </div>
            )}
            <div className="text-[13px] font-medium text-[#94A3B8]">
              Etapas: <span className="text-[#64748B]">{String(etapasCount).padStart(2, '0')}</span>
            </div>
            <div className="text-[13px] font-medium text-[#64748B]">
              Serviços: <span className="text-[#475569]">{String(servicosCount).padStart(2, '0')}</span>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-center gap-6 mt-6 w-full">
          {!isDefault && (
            <>
              <button 
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => handleEdit('cc', cc)} 
                className="p-1 text-[#94A3B8] hover:text-[#F59E0B] transition-all"
              >
                <Edit2 size={18} />
              </button>
              <button 
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => handleDelete('cc', cc.code, cc.name)} 
                className="p-1 text-[#94A3B8] hover:text-red-500 transition-all"
              >
                <Trash2 size={18} />
              </button>
            </>
          )}
          <button 
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => onSelect?.(cc.code)} 
            className={cn(
              "p-1 transition-all",
              isSelected ? "text-[#F59E0B]" : "text-[#94A3B8] hover:text-[#F59E0B]"
            )}
          >
            {isSelected ? <CheckSquare size={18} /> : <Square size={18} />}
          </button>
        </div>
      </div>
    );
  }

  if (displayMode === 'grid') {
    return (
      <div
        className={cn(
          "bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-[#F59E0B] transition-all overflow-hidden flex flex-col mb-4",
          "p-5"
        )}
      >
        <div className="flex items-center justify-between p-4 bg-white border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center text-[#F59E0B] border border-slate-100 shadow-sm">
              <Database size={20} />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <div className="bg-slate-50 border border-slate-100 rounded-lg px-2 py-0.5">
                  <span className="text-[10px] font-mono text-text-muted leading-none">
                    {isEditingMode ? (
                      <input 
                        type="text"
                        value={localCCData.code || ''}
                        readOnly
                        className="text-[10px] font-mono text-text-muted bg-transparent w-16 focus:outline-none cursor-not-allowed"
                      />
                    ) : cc.code}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <div className={cn(
                  "border border-slate-200 rounded-xl px-4 py-2 bg-white shadow-sm",
                  isEditingMode && "border-accent-primary ring-2 ring-accent-primary/10"
                )}>
                  <h3 className="font-bold text-text-primary uppercase tracking-tight text-sm flex items-center justify-between gap-4 w-full">
                    <span className="truncate flex-1">
                      {isEditingMode ? (
                        <input 
                          type="text"
                          value={localCCData.name || ''}
                          onChange={(e) => setLocalCCData(prev => ({ ...prev, name: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveAll();
                          }}
                          className="bg-transparent border-none focus:ring-0 w-full p-0 font-bold text-sm uppercase"
                        />
                      ) : cc.name}
                    </span>
                    {baseType === 'budget' && !isEditingMode && (
                      <div className="flex flex-col items-end shrink-0 text-right">
                        <span className="text-[11px] font-black text-slate-700">
                          {ccTotalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </span>
                        <span className="text-[10px] font-black text-accent-primary leading-none mt-0.5">
                          {formatNumber(ccProjectPercentage)}%
                        </span>
                      </div>
                    )}
                  </h3>
                </div>
                <div className="flex items-center gap-4 px-1">
                  {baseType !== 'cc' && (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Alvo:</span>
                        <span className="text-[10px] font-bold text-accent-primary">{formatNumber(cc.percentage)}%</span>
                      </div>
                      <div className="w-[1px] h-2 bg-slate-200" />
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Atual:</span>
                        <span className={cn(
                          "text-[10px] font-bold",
                          Math.abs(ccProjectPercentage - (cc.percentage || 0)) < 0.01 ? "text-green-600" : "text-amber-500"
                        )}>
                          {formatNumber(ccProjectPercentage)}%
                        </span>
                      </div>
                      <div className="w-[1px] h-2 bg-slate-200" />
                    </>
                  )}
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Etapas:</span>
                    <span className="text-[10px] font-bold text-slate-600">{String(etapasCount).padStart(2, '0')}</span>
                  </div>
                  <div className="w-[1px] h-2 bg-slate-200" />
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Serviços:</span>
                    <span className="text-[10px] font-bold text-slate-600">{String(servicosCount).padStart(2, '0')}</span>
                  </div>
                </div>
              </div>
              {isEditingMode ? (
                <textarea 
                  value={localCCData.description || ''}
                  onChange={(e) => setLocalCCData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descrição do Centro de Custo..."
                  className="mt-2 text-xs text-text-muted bg-white px-2 py-1.5 rounded border border-slate-200 focus:ring-2 focus:ring-accent-primary/20 outline-none w-full resize-none"
                  rows={2}
                />
              ) : cc.description && (
                <p className="text-xs text-text-muted mt-1 line-clamp-2">{cc.description}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <button 
                onClick={() => onMove('up')} 
                disabled={index === 0}
                className="p-0.5 text-slate-300 hover:text-accent-primary disabled:opacity-0 transition-all"
              >
                <ChevronUp size={14} />
              </button>
              <button 
                onClick={() => onMove('down')} 
                disabled={index === totalItems - 1}
                className="p-0.5 text-slate-300 hover:text-accent-primary disabled:opacity-0 transition-all"
              >
                <ChevronDown size={14} />
              </button>
            </div>
            {!isDefault && (
              <div className="flex items-center gap-1.5">
                {isEditingMode ? (
                  <>
                    <button 
                      onClick={handleSaveAll} 
                      title="Salvar Todas as Alterações" 
                      className="flex items-center gap-2 px-3 py-1.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all shadow-sm font-bold text-[10px] uppercase"
                    >
                      <Save size={14} />
                      Salvar
                    </button>
                    <button 
                      onClick={() => { 
                        setIsEditingMode(false); 
                        setLocalWSData({}); 
                        setLocalCCData(cc); 
                      }} 
                      title="Cancelar" 
                      className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all font-bold text-[10px] uppercase"
                    >
                      <X size={14} />
                      Cancelar
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => setIsEditingMode(true)} 
                      title={baseType === 'budget' ? "Editar Orçamento" : "Editar Tudo"} 
                      className="p-1.5 rounded-xl text-slate-400 hover:text-accent-primary hover:bg-slate-50 transition-all border border-transparent hover:border-slate-200"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete('cc', cc.code, cc.name)} title="Excluir" className="p-1.5 text-slate-400 hover:text-red-600 transition-all">
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            )}
            <button 
              onClick={() => onSelect?.(cc.code)} 
              title="Selecionar" 
              className={cn(
                "p-1.5 transition-all",
                isSelected ? "text-accent-primary" : "text-slate-400 hover:text-accent-primary"
              )}
            >
              {isSelected ? <CheckSquare size={16} /> : <Square size={16} />}
            </button>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {!hideMetrics && (
            <div className="h-0" />
          )}

          <button 
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCC(cc.code); }} 
            className="flex items-center gap-2 text-[10px] font-black text-[#F59E0B] uppercase tracking-widest hover:opacity-80 transition-all"
          >
            {expandedCC.includes(cc.code) ? 'OCULTAR' : 'MOSTRAR'}
            <ChevronDown size={14} className={cn("transition-transform", !expandedCC.includes(cc.code) && "-rotate-90")} />
          </button>
        </div>

        {expandedCC.includes(cc.code) && (
          <div className="mt-3 pt-3 border-t border-slate-50 space-y-1 max-h-[500px] overflow-y-auto custom-scrollbar">
            {ccWorkStages.length > 0 && (
              <div className={cn(
                "grid gap-3 px-2.5 mb-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100 pb-2",
                hideMetrics || baseType === 'cc' ? "grid-cols-[120px_1fr_80px]" : 
                baseType === 'budget' ? "grid-cols-[120px_1fr_60px_80px_90px_90px_100px_110px_110px_110px_60px]" :
                baseType === 'schedule' ? "grid-cols-[120px_1fr_100px_80px_150px_60px]" :
                "grid-cols-[120px_1fr_100px_80px_60px]"
              )}>
                <div className="col-span-2 flex items-center gap-2">
                  ETAPAS
                  {isEditingMode ? (
                    <button 
                      onClick={handleSaveAll}
                      className="flex items-center gap-1.5 px-2 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all shadow-sm font-bold text-[9px] uppercase"
                      title="Salvar"
                    >
                      <Save size={12} />
                      SALVAR
                    </button>
                  ) : (
                    <button 
                      onClick={() => setIsEditingMode(true)}
                      className="p-1.5 rounded-lg transition-all shadow-sm bg-[#F59E0B] text-white hover:bg-[#D97706]"
                      title="Editar Tudo"
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                </div>
                {baseType === 'cc' && (
                  <div className="text-right">UNI</div>
                )}
                {!hideMetrics && baseType !== 'cc' && (
                  <>
                    {baseType === 'budget' ? (
                      <>
                        <div className="text-center">Uni</div>
                        <div className="text-right">Qtd</div>
                        <div className="text-right">M.O</div>
                        <div className="text-right">MAT</div>
                        <div className="text-right">TOTAL S/ BDI</div>
                        <div className="text-right">M.O C/ BDI</div>
                        <div className="text-right">MAT C/ BDI</div>
                        <div className="text-right">TOTAL C/ BDI</div>
                        <div className="text-right text-accent-primary">%</div>
                      </>
                    ) : (
                      <>
                        <div className="text-right">Início</div>
                        <div className="text-right">Dias</div>
                        {baseType === 'schedule' && <div className="text-right">Lançamento</div>}
                        <div className="text-right">%</div>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
            <div className="space-y-1">
              {ccWorkStages.map((ws, wsIdx) => {
                const isSubItem = !!ws.parentCode;
                let isFirst = false;
                let isLast = false;
                
                if (!isSubItem) {
                  const stages = ccWorkStages.filter(w => !w.parentCode);
                  const stageIdx = stages.findIndex(w => w.code === ws.code);
                  isFirst = stageIdx === 0;
                  isLast = stageIdx === stages.length - 1;
                } else {
                  const siblings = ccWorkStages.filter(w => w.parentCode === ws.parentCode);
                  const siblingIdx = siblings.findIndex(w => w.code === ws.code);
                  isFirst = siblingIdx === 0;
                  isLast = siblingIdx === siblings.length - 1;
                }

                return (
                  <WorkStageItem 
                    key={ws.code}
                    ws={ws}
                    index={wsIdx}
                    totalItems={ccWorkStages.length}
                    isEditing={isEditing}
                    handleSave={handleSave}
                    setIsEditing={setIsEditing}
                    handleEdit={handleEdit}
                    handleDelete={handleDelete}
                    onMove={(dir) => onMoveWS(cc.code, wsIdx, dir)}
                    baseType={baseType}
                    ccTotalValue={ccTotalValue}
                    ccTotalDays={ccTotalDays}
                    projectTotalDays={projectTotalDays}
                    handleCopyWS={handleCopyWS}
                    isSelected={selectedWS?.includes(ws.code)}
                    onSelect={onSelectWS}
                    isEditingServices={isEditingMode}
                    onLocalDataChange={(code, data) => setLocalWSData(prev => ({ ...prev, [code]: data }))}
                    localData={localWSData[ws.code]}
                    hideMetrics={hideMetrics}
                    isDefault={isDefault}
                    isFirst={isFirst}
                    isLast={isLast}
                    handleAddSubWS={onAddSubWS}
                    groupTotals={groupTotals}
                    bdi={bdi || 0}
                  />
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between px-2.5">
                {!isDefault && (
                  <button 
                    onClick={() => {
                      const topLevelWS = workStages.filter(w => w.costCenterCode === cc.code && !w.parentCode);
                      const maxSubCode = topLevelWS.reduce((max, w) => {
                        const parts = w.code.split('.');
                        return parts.length > 1 ? Math.max(max, parseInt(parts[1]) || 0) : max;
                      }, 0);
                      const nextSubCode = (maxSubCode + 1).toString().padStart(2, '0');
                      const nextCode = `${cc.code}.${nextSubCode}`;
                      
                      setIsAdding('ws');
                      setNewData({ 
                        costCenterCode: cc.code, 
                        code: nextCode, 
                        name: '', 
                        percentage: 0,
                        startDate: '',
                        endDate: '',
                        days: 0,
                        quantity: 0,
                        unit: '',
                        unitPrice: 0,
                        totalPrice: 0
                      });
                    }}
                    title="Adicionar Serviço"
                    className="p-1.5 text-accent-primary hover:bg-accent-primary/5 rounded-lg transition-all border border-accent-primary/20"
                  >
                    <Plus size={14} />
                  </button>
                )}

                {baseType === 'budget' && ccWorkStages.length > 0 && (
                  <div className="text-right space-x-4">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total:</span>
                    <span className="text-xs font-bold text-slate-400">{ccTotalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                    <span className={cn(
                      "text-xs font-black",
                      Math.abs(totalWSPercentage - 100) < 0.01 ? "text-green-600" : "text-amber-500"
                    )}>
                      {formatNumber(totalWSPercentage)}%
                    </span>
                  </div>
                )}
              </div>
          {isEditingMode && (
            <div className="mt-4 flex items-center justify-end gap-2">
              <button 
                onClick={() => {
                  setIsEditingMode(false);
                  setLocalWSData({});
                  setLocalCCData(cc);
                }}
                className="px-3 py-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 rounded-lg transition-all"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveAll}
                title="Salvar Todas as Alterações"
                className="p-2 text-white bg-accent-primary rounded-lg shadow-sm shadow-accent-primary/20 hover:bg-accent-primary/90 transition-all flex items-center justify-center"
              >
                <Save size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
);
}

if (displayMode === 'table') {
    return (
      <>
        {/* Cost Center Row */}
        <tr className={cn(
          "group/row border-b border-slate-100/50 transition-all",
          expandedCC.includes(cc.code) ? "bg-slate-50/50" : "hover:bg-slate-50/30"
        )}>
          <td className="py-3 pl-6 w-12 text-center">
            <button 
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCC(cc.code); }}
              className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-accent-primary hover:bg-white rounded-lg transition-all shadow-sm border border-transparent hover:border-slate-100"
            >
              <ChevronRight size={16} className={cn("transition-transform duration-300", expandedCC.includes(cc.code) && "rotate-90")} />
            </button>
          </td>
          <td className="py-3 w-28">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-black text-slate-400 bg-slate-100/50 px-2 py-0.5 rounded border border-slate-200 shadow-sm leading-none">
                {cc.code}
              </span>
            </div>
          </td>
          <td className="py-3 px-4">
            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0">
                {isEditingMode ? (
                  <input 
                    type="text"
                    value={localCCData.name || ''}
                    onChange={(e) => setLocalCCData(prev => ({ ...prev, name: e.target.value }))}
                    className="bg-transparent border-none focus:ring-0 w-full p-0 font-bold text-sm uppercase"
                  />
                ) : (
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-tight truncate">{cc.name}</span>
                )}
              </div>
              {baseType === 'budget' && (
                <div className="flex items-center gap-2 ml-auto shrink-0">
                  <span className="text-[10px] font-black text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                    {ccTotalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </span>
                  <span className={cn(
                    "text-[10px] font-black px-1.5 py-0.5 rounded",
                    Math.abs(ccProjectPercentage - 100) < 0.01 ? "bg-green-50 text-green-600" : "bg-blue-50 text-blue-600"
                  )}>
                    {formatNumber(ccProjectPercentage)}%
                  </span>
                </div>
              )}
            </div>
          </td>
          <td className="py-3 w-20 text-center">
            {isEditingMode ? (
              <input 
                type="text"
                value={localCCData.unit || ''}
                onChange={(e) => setLocalCCData(prev => ({ ...prev, unit: e.target.value }))}
                placeholder="Unid"
                className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[10px] text-center uppercase font-bold focus:ring-2 focus:ring-accent-primary/20 outline-none"
              />
            ) : (
              <span className="text-[10px] font-bold text-slate-500 uppercase">{cc.unit || '-'}</span>
            )}
          </td>
          <td className="py-3 w-16 text-center opacity-0 group-hover/row:opacity-100 transition-all">
            <div className="flex items-center justify-center gap-1">
              {!isDefault && (
                <>
                  <button 
                    onClick={() => handleEdit('cc', cc)}
                    className="p-1.5 text-slate-300 hover:text-accent-primary hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-100"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button 
                    onClick={() => handleDelete('cc', cc.code, cc.name)}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </>
              )}
            </div>
          </td>
        </tr>

        {/* Work Stage Rows (Unrolled in the same table) */}
          {expandedCC.includes(cc.code) && ccWorkStages.map((ws, i) => {
            const currentWSData = localWSData[ws.code] || ws;
            const isSubItem = !!ws.parentCode;
            const metrics = calculateWSMetrics(currentWSData, bdi || 0);
            const wsValue = Number(metrics.totalWithBDI || metrics.totalPrice) || 0;
            
            const parentValue = ws.parentCode 
              ? (groupTotals[ws.parentCode]?.with || 0) 
              : ccTotalValue;

            const rowPercentage = (baseType === 'budget' && parentValue > 0) 
              ? (wsValue / parentValue) * 100 
              : 0;
            
            return (
            <tr key={ws.code} className={cn(
              "group/ws border-b border-slate-50 last:border-b-0 transition-colors",
              isSubItem ? "bg-slate-50/5" : "bg-slate-50/10"
            )}>
              <td className="py-2 text-center">
                {!isSubItem && <div className="w-1.5 h-1.5 rounded-full bg-accent-primary/30 mx-auto" />}
              </td>
              <td className="py-2">
                <span className="text-[9px] font-mono text-slate-400 pl-4">{ws.code}</span>
              </td>
              <td className="py-2 px-4">
                <div className={cn("flex items-center gap-2 min-w-0", isSubItem && "pl-4")}>
                  <div className="flex-1 min-w-0">
                    {isEditingMode ? (
                      <input 
                        type="text"
                        value={currentWSData.name || ''}
                        onChange={(e) => setLocalWSData(prev => ({ ...prev, [ws.code]: { ...currentWSData, name: e.target.value } }))}
                        className={cn(
                          "w-full bg-transparent border-none focus:ring-0 p-0 text-[10px]",
                          !isSubItem ? "font-bold text-slate-600 uppercase" : "font-medium text-slate-500"
                        )}
                      />
                    ) : (
                      <span className={cn(
                        "text-[10px] truncate",
                        !isSubItem ? "font-bold text-slate-600 uppercase" : "font-medium text-slate-500"
                      )}>{ws.name}</span>
                    )}
                  </div>
                  {baseType === 'budget' && (
                    <div className="flex items-center gap-2 ml-auto shrink-0">
                      <span className="text-[9px] font-bold text-slate-400">
                        {wsValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </span>
                      <span className="text-[9px] font-black text-accent-primary leading-none">
                        {formatNumber(rowPercentage)}%
                      </span>
                    </div>
                  )}
                </div>
              </td>
              <td className="py-2 text-center">
                {isEditingMode ? (
                  <input 
                    type="text"
                    value={currentWSData.unit || ''}
                    onChange={(e) => setLocalWSData(prev => ({ ...prev, [ws.code]: { ...currentWSData, unit: e.target.value } }))}
                    placeholder="Unid"
                    className="w-full max-w-[60px] bg-white border border-slate-200 rounded px-1.5 py-0.5 text-[9px] text-center focus:ring-2 focus:ring-accent-primary/20 outline-none"
                  />
                ) : (
                  <span className="text-[9px] text-slate-400 uppercase">{ws.unit || '-'}</span>
                )}
              </td>
              <td className="py-2 text-center opacity-0 group-hover/ws:opacity-100 transition-opacity">
                {!isDefault && (
                  <button 
                    onClick={() => handleDelete('ws', ws.code, ws.name)}
                    className="p-1 text-slate-300 hover:text-red-400"
                  >
                    <X size={10} />
                  </button>
                )}
              </td>
            </tr>
          );
        })}
      </>
    );
  }

if (displayMode === 'list') {
    return (
      <div className="mb-6">
        <div
          className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-[#F59E0B] transition-all overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 bg-white border-b border-slate-100">
            <div className="flex items-center gap-6 w-full">
              {/* Left Actions & Icon */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-amber-500 border border-slate-100 shadow-sm transition-transform hover:scale-105">
                  <Database size={20} />
                </div>
                
                <div className="flex items-center gap-1.5 p-1 bg-slate-50 rounded-xl border border-slate-100">
                  <button 
                    type="button"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCC(cc.code); }}
                    className="p-1 px-1.5 text-slate-400 hover:text-amber-500 transition-all"
                  >
                    <ChevronDown size={18} className={cn("transition-transform duration-300", expandedCC.includes(cc.code) && "rotate-180")} />
                  </button>
                  
                  {!isDefault && !isEditingMode && (
                    <>
                      <button 
                        onClick={() => handleEdit('cc', cc)} 
                        className="p-1.5 text-slate-300 hover:text-amber-500 transition-all"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button 
                        onClick={() => handleDelete('cc', cc.code, cc.name)} 
                        className="p-1.5 text-slate-300 hover:text-red-500 transition-all"
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  )}

                  <button 
                    onClick={() => onSelect?.(cc.code)} 
                    className={cn(
                      "flex items-center gap-2 px-3 py-1 bg-white border rounded-lg transition-all text-[10px] font-black uppercase tracking-widest ml-1",
                      isSelected ? "text-amber-500 border-amber-200 bg-amber-50/50" : "text-slate-400 border-slate-200 hover:border-amber-200"
                    )}
                  >
                    {isSelected ? <CheckSquare size={13} className="text-amber-500" /> : <Square size={13} />}
                    <span>SELECIONAR</span>
                  </button>
                </div>
              </div>

              {/* Center Info */}
              <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono font-black text-slate-400 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 shadow-sm shrink-0">
                    {cc.code}
                  </span>
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <h3 className="font-black text-[#1E293B] uppercase tracking-tight text-[15px] truncate">
                      {isEditingMode ? (
                        <input 
                          type="text"
                          autoFocus
                          value={localCCData.name || ''}
                          onChange={(e) => setLocalCCData(prev => ({ ...prev, name: e.target.value }))}
                          className="bg-white px-3 py-1.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-amber-500/10 outline-none w-full shadow-inner"
                        />
                      ) : cc.name}
                    </h3>
                    
                    {baseType === 'budget' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm">
                          <span className="text-[11px] font-black text-slate-500">
                            {ccTotalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                        </div>
                        <div className="px-2.5 py-1.5 bg-blue-50/50 text-blue-600 rounded-xl border border-blue-100/50 text-[10px] font-black tracking-widest shadow-sm">
                          {formatNumber(ccProjectPercentage)}%
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-4 px-1 mt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-black text-[#94A3B8] uppercase tracking-[0.1em]">Etapas:</span>
                    <span className="text-[10px] font-bold text-amber-500">{String(etapasCount).padStart(2, '0')}</span>
                  </div>
                  <div className="w-[1.5px] h-3 bg-slate-100" />
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-black text-[#94A3B8] uppercase tracking-[0.1em]">Serviços:</span>
                    <span className="text-[10px] font-bold text-amber-500">{String(servicosCount).padStart(2, '0')}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons (Right) */}
              {isEditingMode && (
                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  <button 
                    onClick={() => {
                      setIsEditingMode(false);
                      setLocalWSData({});
                      setLocalCCData(cc);
                    }}
                    className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 rounded-xl transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleSaveAll}
                    className="px-6 py-2.5 bg-amber-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
                  >
                    <Save size={16} />
                    Salvar Tudo
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="p-4 space-y-6">
            {/* Toggle Ocultar */}
            <div className="px-2">
              <button 
                type="button"
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCC(cc.code); }} 
                className="flex items-center gap-2 text-[11px] font-black text-[#F59E0B] uppercase tracking-widest hover:opacity-80 transition-all px-4 py-2 bg-amber-50 rounded-lg border border-amber-100/50"
              >
                {expandedCC.includes(cc.code) ? 'OCULTAR' : 'MOSTRAR'}
                <ChevronDown size={14} className={cn("transition-transform duration-300", !expandedCC.includes(cc.code) && "-rotate-90")} />
              </button>
            </div>

            {/* Table (if expanded) */}
            {expandedCC.includes(cc.code) && (
              <div className="mt-4 overflow-hidden rounded-[24px] border border-slate-100 overflow-x-auto bg-white shadow-sm">
                  <div className="min-w-full">
                    <table className="w-full text-left border-collapse table-fixed">
                      <thead>
                        <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.1em] border-b border-slate-100 bg-slate-50/30">
                          <th className="py-4 pl-6 w-[120px]">CÓDIGO</th>
                          <th className="py-4 w-[350px]">ETAPAS / SERVIÇOS</th>
                          {baseType === 'budget' && !hideMetrics && (
                            <>
                              <th className="py-4 text-center w-[80px]">UNIDADE</th>
                              <th className="py-4 text-right w-[100px]">QUANTIDADE</th>
                              <th className="py-4 text-right w-[100px]">V. UNIT MO</th>
                              <th className="py-4 text-right w-[100px]">V. UNIT MAT</th>
                              <th className="py-4 text-right w-[80px]">DESC %</th>
                              <th className="py-4 text-right w-[130px]">TOTAL S/ BDI</th>
                              <th className="py-4 text-right w-[130px]">V. UNIT C/ BDI MO</th>
                              <th className="py-4 text-right w-[130px]">V. UNIT C/ BDI MAT</th>
                              <th className="py-4 text-right w-[130px]">TOTAL C/ BDI</th>
                              <th className="py-4 text-right w-[80px] pr-6">%</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                          {ccWorkStages.map((ws, i) => {
                            const currentWSData = localWSData[ws.code] || ws;
                            const isSubItem = !!ws.parentCode;
                            const metrics = calculateWSMetrics(currentWSData, bdi || 0);
                            
                            const rowPercentage = isSubItem 
                              ? (ccTotalValue > 0 ? (metrics.totalWithBDI / ccTotalValue) * 100 : 0)
                              : (ccTotalValue > 0 ? ((groupTotals[ws.code]?.with || 0) / ccTotalValue) * 100 : 0);

                            return (
                              <tr key={ws.code} className={cn(
                                "transition-all group/row",
                                !isSubItem ? "bg-slate-50/50" : "bg-white hover:bg-slate-50/30"
                              )}>
                                <td className="py-2.5 pl-6">
                                  <div className="flex items-center gap-2">
                                    <span className={cn(
                                      "text-[10px] font-black font-mono tracking-tight",
                                      !isSubItem ? "text-slate-500" : "text-slate-300"
                                    )}>
                                      {ws.code}
                                    </span>
                                  </div>
                                </td>
                                <td className="py-2.5">
                                  <div className={cn("flex items-center gap-2 pr-4", isSubItem && "pl-4")}>
                                    {isSubItem && <div className="w-1.5 h-1.5 rounded-full bg-slate-200 shrink-0" />}
                                    <span className={cn(
                                      "text-[11px] truncate",
                                      !isSubItem ? "font-black text-slate-700 uppercase tracking-tight" : "font-medium text-slate-500"
                                    )}>
                                      {ws.name}
                                    </span>
                                    {baseType === 'budget' && !isEditingMode && (
                                       <div className="flex items-center gap-2 ml-auto shrink-0">
                                         <span className="text-[10px] font-bold text-blue-500/60 leading-none">
                                           {(isSubItem ? metrics.totalWithBDI : (groupTotals[ws.code]?.with || 0)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                         </span>
                                         <span className="bg-amber-50 text-amber-600 text-[9px] font-black px-1.5 py-0.5 rounded-md border border-amber-100 leading-none">
                                           {formatNumber(rowPercentage)}%
                                         </span>
                                       </div>
                                    )}
                                  </div>
                                </td>
                                {baseType === 'budget' && !hideMetrics && (
                                  <>
                                    <td className="py-2.5 text-center">
                                      {isEditingMode ? (
                                        <input 
                                          type="text"
                                          value={currentWSData.unit || ''}
                                          onChange={(e) => setLocalWSData(prev => ({ ...prev, [ws.code]: { ...currentWSData, unit: e.target.value } }))}
                                          className="w-full h-8 px-2 bg-slate-50 border border-slate-200 rounded-lg text-center text-[11px] focus:ring-2 focus:ring-amber-500/20 outline-none"
                                        />
                                      ) : (
                                        <span className="text-[11px] text-slate-400 font-medium">{ws.unit || '-'}</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 text-right px-2">
                                      {isEditingMode ? (
                                        <input 
                                          type="number"
                                          value={currentWSData.quantity || ''}
                                          onChange={(e) => setLocalWSData(prev => ({ ...prev, [ws.code]: { ...currentWSData, quantity: Number(e.target.value) } }))}
                                          className="w-full h-8 px-2 bg-white border border-slate-100 rounded-lg text-right text-[11px] focus:ring-2 focus:ring-amber-500/20 outline-none shadow-sm"
                                        />
                                      ) : (
                                        <span className="text-[11px] text-slate-500 font-bold">{isSubItem ? formatNumber(metrics.quantity) : '-'}</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 text-right px-2">
                                      {isEditingMode ? (
                                        <input 
                                          type="number"
                                          value={currentWSData.unitPriceLabor || ''}
                                          onChange={(e) => setLocalWSData(prev => ({ ...prev, [ws.code]: { ...currentWSData, unitPriceLabor: Number(e.target.value) } }))}
                                          className="w-full h-8 px-2 bg-white border border-slate-100 rounded-lg text-right text-[11px] focus:ring-2 focus:ring-amber-500/20 outline-none shadow-sm"
                                        />
                                      ) : (
                                        <span className="text-[11px] text-slate-500">{isSubItem ? metrics.unitPriceLabor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 text-right px-2">
                                      {isEditingMode ? (
                                        <input 
                                          type="number"
                                          value={currentWSData.unitPriceMaterials || ''}
                                          onChange={(e) => setLocalWSData(prev => ({ ...prev, [ws.code]: { ...currentWSData, unitPriceMaterials: Number(e.target.value) } }))}
                                          className="w-full h-8 px-2 bg-white border border-slate-100 rounded-lg text-right text-[11px] focus:ring-2 focus:ring-amber-500/20 outline-none shadow-sm"
                                        />
                                      ) : (
                                        <span className="text-[11px] text-slate-500">{isSubItem ? metrics.unitPriceMaterials?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 text-right px-2">
                                      {isEditingMode ? (
                                        <input 
                                          type="number"
                                          value={currentWSData.discountPercentage || ''}
                                          onChange={(e) => setLocalWSData(prev => ({ ...prev, [ws.code]: { ...currentWSData, discountPercentage: Number(e.target.value) } }))}
                                          className="w-full h-8 px-2 bg-white border border-slate-100 rounded-lg text-right text-[11px] focus:ring-2 focus:ring-amber-500/20 outline-none shadow-sm"
                                        />
                                      ) : (
                                        <span className="text-[11px] text-slate-400">{isSubItem ? `${formatNumber(metrics.discountPercentage)}%` : '-'}</span>
                                      )}
                                    </td>
                                    <td className="py-2.5 text-right px-3">
                                      <span className={cn(
                                        "text-[11px] font-bold",
                                        !isSubItem ? "text-slate-600" : "text-slate-400"
                                      )}>
                                        {(isSubItem ? metrics.totalWithoutBDI : (groupTotals[ws.code]?.without || 0)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                      </span>
                                    </td>
                                    <td className="py-2.5 text-right px-3">
                                      <span className="text-[11px] text-slate-400 italic">
                                        {isSubItem ? metrics.unitPriceWithBDI_Labor?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}
                                      </span>
                                    </td>
                                    <td className="py-2.5 text-right px-3">
                                      <span className="text-[11px] text-slate-400 italic">
                                        {isSubItem ? metrics.unitPriceWithBDI_Materials?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '-'}
                                      </span>
                                    </td>
                                    <td className="py-2.5 text-right px-3">
                                      <span className={cn(
                                        "text-[11px] font-black",
                                        !isSubItem ? "text-amber-500" : "text-slate-300"
                                      )}>
                                        {(isSubItem ? metrics.totalWithBDI : (groupTotals[ws.code]?.with || 0)).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                      </span>
                                    </td>
                                    <td className="py-2.5 text-right pr-6">
                                      <span className={cn(
                                        "text-[11px] font-black",
                                        !isSubItem ? "text-amber-500" : "text-amber-300"
                                      )}>{formatNumber(rowPercentage)}%</span>
                                    </td>
                                  </>
                                )}
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => {
                          const ccWS = workStages.filter(w => w.costCenterCode === cc.code);
                          const etapas = ccWS.filter(w => !w.parentCode);
                          const maxEtapaNum = etapas.reduce((max, w) => {
                            const parts = w.code.split('.');
                            return parts.length > 1 ? Math.max(max, parseInt(parts[1]) || 0) : max;
                          }, 0);
                          const nextEtapaNum = (maxEtapaNum + 1).toString().padStart(2, '0');
                          const nextCode = `${cc.code}.${nextEtapaNum}`;
                          
                          setIsAdding('ws');
                          setNewData({ 
                            costCenterCode: cc.code, 
                            code: nextCode, 
                            name: '', 
                            percentage: 0,
                            startDate: '',
                            endDate: '',
                            days: 0,
                            quantity: 0,
                            unit: '',
                            unitPrice: 0,
                            totalPrice: 0
                          });
                        }}
                        title="Adicionar Etapa de Obra"
                        className="p-1.5 text-accent-primary hover:bg-accent-primary/5 rounded-lg transition-all border border-accent-primary/20"
                      >
                        <Plus size={14} />
                      </button>

                      <button 
                        onClick={() => {
                          const ccWS = workStages.filter(w => w.costCenterCode === cc.code);
                          const etapas = ccWS.filter(w => !w.parentCode);
                          if (etapas.length === 0) {
                            alert('Adicione primeiro uma Etapa da Obra.');
                            return;
                          }
                          const lastEtapa = etapas[etapas.length - 1];
                          const servicos = ccWS.filter(w => w.parentCode === lastEtapa.code);
                          const maxServicoNum = servicos.reduce((max, w) => {
                            const parts = w.code.split('.');
                            return parts.length > 2 ? Math.max(max, parseInt(parts[2]) || 0) : max;
                          }, 0);
                          const nextServicoNum = (maxServicoNum + 1).toString().padStart(2, '0');
                          const nextCode = `${lastEtapa.code}.${nextServicoNum}`;
                          
                          setIsAdding('ws');
                          setNewData({ 
                            costCenterCode: cc.code, 
                            code: nextCode, 
                            parentCode: lastEtapa.code,
                            name: '', 
                            percentage: 0,
                            startDate: '',
                            endDate: '',
                            days: 0,
                            quantity: 0,
                            unit: '',
                            unitPrice: 0,
                            totalPrice: 0
                          });
                        }}
                        title="Adicionar Serviço"
                        className="p-1.5 text-accent-primary hover:bg-accent-primary/5 rounded-lg transition-all border border-accent-primary/20"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    {!hideMetrics && (
                      <div className="flex-1 flex items-center gap-4 ml-4 text-[10px] font-bold text-text-muted uppercase tracking-widest">
                        {ccStartDate && ccEndDate && (
                          <div className="flex items-center gap-2 bg-slate-50 px-2 py-1 rounded-lg border border-slate-100">
                            <Calendar size={12} className="text-accent-primary" />
                            <span>{new Date(ccStartDate + 'T12:00:00').toLocaleDateString('pt-BR')} ({ccPeriodDays} dias)</span>
                          </div>
                        )}
                      </div>
                    )}

                    {!hideMetrics && (
                      baseType === 'budget' ? (
                        <div className="text-right space-x-6 flex items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">TOTAL:</span>
                            <span className="text-sm font-black text-slate-700">R$ {formatNumber(ccTotalValue)}</span>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className={cn(
                              "text-sm font-black",
                              Math.abs(totalWSPercentage - 100) < 0.01 ? "text-green-600" : "text-amber-500"
                            )}>
                              {formatNumber(totalWSPercentage)}%
                            </span>
                            {projectTotalValue > 0 && (
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                                {formatNumber(ccProjectPercentage)}% DO TOTAL
                              </span>
                            )}
                          </div>
                        </div>
                      ) : baseType === 'schedule' ? (
                        <div className="text-right space-x-4">
                          <span className={cn("text-xs font-black", Math.abs(totalWSPercentage - 100) < 0.01 ? "text-green-600" : "text-amber-500")}>
                            {formatNumber(totalWSPercentage)}%
                          </span>
                        </div>
                      ) : null
                    )}
                  </div>

          {isEditingMode && (
            <div className="mt-4 flex items-center justify-end gap-2">
              <button 
                onClick={() => {
                  setIsEditingMode(false);
                  setLocalWSData({});
                  setLocalCCData(cc);
                }}
                className="px-3 py-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 rounded-lg transition-all"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveAll}
                title="Salvar Todas as Alterações"
                className="p-2 text-white bg-accent-primary rounded-lg shadow-sm shadow-accent-primary/20 hover:bg-accent-primary/90 transition-all flex items-center justify-center"
              >
                <Save size={16} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  </div>
</div>
);
}

  return (
    <div className="group">
      {/* Cost Center Row */}
      <div className={cn(
        "grid grid-cols-[40px_1fr_auto_auto] gap-4 px-4 py-3 items-center transition-colors hover:bg-slate-50/50 border-b border-slate-50",
        expandedCC.includes(cc.code) && "bg-slate-50/30"
      )}>
        <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-500">
          <Database size={16} />
        </div>

        <div className="flex items-center gap-4 flex-1 overflow-hidden">
          {isEditingMode ? (
            <div className="flex flex-col gap-2 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <input 
                  type="text"
                  value={localCCData.code || ''}
                  readOnly
                  className="text-[11px] font-mono font-bold text-slate-500 bg-slate-50 px-2 py-1.5 rounded-lg border border-slate-200 w-16 focus:outline-none cursor-not-allowed"
                />
                <input 
                  type="text"
                  value={localCCData.name || ''}
                  onChange={(e) => setLocalCCData(prev => ({ ...prev, name: e.target.value }))}
                  className="font-black text-slate-800 uppercase tracking-tight text-sm bg-white px-3 py-1.5 rounded-lg border border-slate-200 focus:ring-2 focus:ring-amber-500/20 outline-none flex-1 min-w-[500px]"
                />
              </div>
              <textarea 
                placeholder="Descrição do Centro de Custo..."
                value={localCCData.description || ''}
                onChange={(e) => setLocalCCData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 focus:ring-2 focus:ring-amber-500/20 outline-none resize-none h-16"
              />
            </div>
          ) : isEditing?.type === 'cc' && isEditing.code === cc.code ? (
            <div className="flex items-center gap-2 text-accent-primary animate-pulse">
              <RefreshCw size={14} className="animate-spin" />
              <span className="text-sm font-bold">Editando no modal...</span>
            </div>
          ) : (
            <div className="flex flex-col gap-1 overflow-hidden">
              <div className="font-bold text-text-primary text-sm flex items-center gap-2">
                <span className="text-[10px] font-mono text-text-muted shrink-0">{cc.code}</span>
                <span className="truncate">{cc.name}</span>
              </div>
              <div className="flex items-center gap-3 px-1">
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Etapas:</span>
                  <span className="text-[10px] font-bold text-accent-primary">{String(etapasCount).padStart(2, '0')}</span>
                </div>
                <div className="w-[1px] h-2 bg-slate-200" />
                <div className="flex items-center gap-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Serviços:</span>
                  <span className="text-[10px] font-bold text-accent-primary">{String(servicosCount).padStart(2, '0')}</span>
                </div>
              </div>
              {cc.description && (
                <p className="text-[10px] text-text-muted truncate">{cc.description}</p>
              )}
            </div>
          )}
        </div>

        {!hideMetrics && baseType !== 'cc' && (
          <div className="flex flex-col items-end min-w-[80px]">
            {baseType === 'budget' && (
              <div className="text-[10px] font-bold text-text-muted">
                {ccTotalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </div>
            )}
            <div className={cn(
              "flex items-center gap-1 text-[9px] font-medium transition-colors",
              Math.abs(totalWSPercentage - 100) < 0.01 
                ? "text-green-600" 
                : "text-amber-500"
            )}>
              {Math.abs(totalWSPercentage - 100) >= 0.01 && (
                <AlertCircle size={10} />
              )}
              Soma: {formatNumber(totalWSPercentage)}%
            </div>
          </div>
        )}

        <div className="flex items-center gap-1">
          {!isDefault && (
            <>
              <button 
                onClick={() => setIsEditingMode(!isEditingMode)} 
                title="Editar Tudo" 
                className={cn(
                  "p-1.5 rounded-lg transition-all",
                  isEditingMode ? "bg-accent-primary text-white" : "text-slate-400 hover:text-accent-primary hover:bg-white"
                )}
              >
                <Edit2 size={16} />
              </button>
              <button onClick={() => handleDelete('cc', cc.code, cc.name)} title="Excluir" className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-white rounded-lg transition-all"><Trash2 size={16} /></button>
            </>
          )}
          <button 
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCC(cc.code); }}
            className="p-1.5 rounded-lg hover:bg-white transition-all text-text-muted hover:text-accent-primary"
            title={expandedCC.includes(cc.code) ? "Ocultar" : "Ver Etapas"}
          >
            <ChevronRight size={16} className={cn("transition-transform", expandedCC.includes(cc.code) && "rotate-90")} />
          </button>
        </div>
      </div>

      {/* Work Stages (Sub-items) */}
      {expandedCC.includes(cc.code) && (
        <div className="overflow-hidden bg-slate-50/30">
            <div className="pl-12 pr-4 py-2 space-y-4">
              {/* Progress Bars */}
              {baseType !== 'cc' && (
                <div className="space-y-4 mb-6">
                  <div>
                    <div className="flex justify-end items-end mb-1">
                      <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Soma: {formatNumber(totalWSPercentage)}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        style={{ width: `${totalWSPercentage}%` }}
                        className="h-full bg-green-500 rounded-full transition-all duration-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 mb-6">
                <button 
                  type="button"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCC(cc.code); }}
                  className="flex items-center gap-1 text-[9px] font-black text-amber-500 uppercase tracking-widest hover:text-amber-600 transition-colors"
                >
                  Ocultar
                  <ChevronUp size={12} />
                </button>
              </div>

              {ccWorkStages.length > 0 && (
                <div className={cn(
                  "grid gap-3 px-2.5 mb-1 text-[9px] font-black text-text-muted uppercase tracking-widest border-b border-slate-100 pb-1",
                  baseType === 'budget' 
                    ? "grid-cols-[120px_1fr_80px_60px_100px_110px_100px_60px_60px]" 
                    : "grid-cols-[120px_1fr_100px_80px_60px]"
                )}>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-black text-[#64748B] uppercase tracking-widest">Etapas</span>
                    <button 
                      onClick={() => setIsEditingMode(!isEditingMode)}
                      className={cn(
                        "p-1 rounded-md transition-all",
                        isEditingMode ? "bg-amber-500 text-white" : "text-amber-500 bg-amber-50 hover:bg-amber-100"
                      )}
                      title="Editar Tudo"
                    >
                      <Edit2 size={10} />
                    </button>
                  </div>
                  <div className="col-span-1"></div>
                  {isEditingMode && baseType !== 'cc' && (
                    <div className="col-span-full mt-2 mb-4">
                      <div className="inline-flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-[32px] shadow-sm">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider ml-2">PERÍODO GLOBAL</label>
                          <div className="flex items-center gap-3">
                            <div className="relative group">
                              <input 
                                id={`distribute-start-${cc.code}`}
                                type="date"
                                value={distributeStartDate}
                                onChange={(e) => setDistributeStartDate(e.target.value)}
                                onClick={(e) => {
                                  if ('showPicker' in e.target) {
                                    (e.target as any).showPicker();
                                  }
                                }}
                                className="text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-amber-500/20 outline-none w-44 cursor-pointer"
                              />
                              <button 
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const input = document.getElementById(`distribute-start-${cc.code}`) as HTMLInputElement;
                                  if (input) {
                                    if (input.showPicker) {
                                      input.showPicker();
                                    } else {
                                      input.focus();
                                      input.click();
                                    }
                                  }
                                }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-500 transition-colors z-10"
                              >
                                <Calendar size={16} />
                              </button>
                            </div>
                            <span className="text-slate-300 font-light">—</span>
                            <div className="relative group">
                              <input 
                                id={`distribute-end-${cc.code}`}
                                type="date"
                                value={distributeEndDate}
                                onChange={(e) => setDistributeEndDate(e.target.value)}
                                onClick={(e) => {
                                  if ('showPicker' in e.target) {
                                    (e.target as any).showPicker();
                                  }
                                }}
                                className="text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-amber-500/20 outline-none w-44 cursor-pointer"
                              />
                              <button 
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const input = document.getElementById(`distribute-end-${cc.code}`) as HTMLInputElement;
                                  if (input) {
                                    if (input.showPicker) {
                                      input.showPicker();
                                    } else {
                                      input.focus();
                                      input.click();
                                    }
                                  }
                                }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-500 transition-colors z-10"
                              >
                                <CalendarDays size={16} />
                              </button>
                            </div>
                            <button 
                              onClick={handleDistributeDates}
                              className="p-3 bg-amber-500 text-white rounded-2xl hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 active:scale-95"
                              title="Distribuir Datas"
                            >
                              <RefreshCw size={20} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  {baseType === 'budget' && (
                    <>
                      <div className="text-right">Total</div>
                    </>
                  )}
                  {baseType !== 'cc' && (
                    <>
                      <div className="text-right">Início</div>
                      <div className="text-right">Dias</div>
                    </>
                  )}
                  {baseType !== 'cc' && <div className="text-right">%</div>}
                </div>
              )}
              <div className="space-y-1">
                {ccWorkStages.map((ws, wsIdx) => {
                  const isSubItem = !!ws.parentCode;
                  let isFirst = false;
                  let isLast = false;
                  
                  if (!isSubItem) {
                    const stages = ccWorkStages.filter(w => !w.parentCode);
                    const stageIdx = stages.findIndex(w => w.code === ws.code);
                    isFirst = stageIdx === 0;
                    isLast = stageIdx === stages.length - 1;
                  } else {
                    const siblings = ccWorkStages.filter(w => w.parentCode === ws.parentCode);
                    const siblingIdx = siblings.findIndex(w => w.code === ws.code);
                    isFirst = siblingIdx === 0;
                    isLast = siblingIdx === siblings.length - 1;
                  }

                  return (
                    <WorkStageItem 
                      key={ws.code}
                      ws={ws}
                      prevWS={wsIdx > 0 ? ccWorkStages[wsIdx-1] : undefined}
                      index={wsIdx}
                      totalItems={ccWorkStages.length}
                      isEditing={isEditing}
                      handleSave={handleSave}
                      setIsEditing={setIsEditing}
                      handleEdit={handleEdit}
                      handleDelete={handleDelete}
                      onMove={(dir) => onMoveWS(cc.code, wsIdx, dir)}
                      baseType={baseType}
                      ccTotalValue={ccTotalValue}
                      ccTotalDays={ccTotalDays}
                      projectTotalDays={projectTotalDays}
                      handleCopyWS={handleCopyWS}
                      isSelected={selectedWS?.includes(ws.code)}
                      onSelect={onSelectWS}
                      isEditingServices={isEditingMode}
                      onLocalDataChange={(code, data) => setLocalWSData(prev => ({ ...prev, [code]: data }))}
                      localData={localWSData[ws.code]}
                      isFirst={isFirst}
                      isLast={isLast}
                      handleAddSubWS={onAddSubWS}
                      groupTotals={groupTotals}
                      bdi={bdi || 0}
                    />
                  );
                })}
              </div>

              {isEditingMode && (
                <div className="mt-6 flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => {
                          const maxCode = ccWorkStages.reduce((max, ws) => Math.max(max, parseInt(ws.code.split('.')[1]) || 0), 0);
                          const nextCode = `${cc.code}.${(maxCode + 1).toString().padStart(2, '0')}`;
                          const newWS: WorkStageData = {
                            code: nextCode,
                            name: '',
                            costCenterCode: cc.code,
                            percentage: 0,
                            startDate: ccStartDate || '',
                            endDate: ccStartDate || '',
                            days: 1
                          };
                          setLocalWSData(prev => ({ ...prev, [newWS.code]: newWS }));
                        }}
                        title="Adicionar Etapa de Obra"
                        className="p-2 bg-white border border-amber-500 text-amber-500 rounded-xl hover:bg-amber-50 transition-all shadow-sm"
                      >
                        <Plus size={18} />
                      </button>

                      {ccStartDate && ccEndDate && (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50/50 border border-amber-100 rounded-xl text-[10px] font-bold text-amber-600">
                          <Calendar size={14} />
                          {new Date(ccStartDate + 'T12:00:00').toLocaleDateString('pt-BR')} ({ccPeriodDays} DIAS)
                        </div>
                      )}
                    </div>

                    {baseType !== 'cc' && (
                      <div className="text-sm font-black text-green-600 tracking-tight">
                        {formatNumber(totalWSPercentage)}%
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-100">
                    <button 
                      onClick={() => {
                        setIsEditingMode(false);
                        setLocalWSData({});
                        setLocalCCData(cc);
                      }}
                      className="px-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-all"
                    >
                      Cancelar
                    </button>
                    <button 
                      onClick={handleSaveAll}
                      title="Salvar Todas as Alterações"
                      className="p-3 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center"
                    >
                      <Save size={20} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

// IMPORTANTE: As configurações da Base de Dados Centro de Custos ('cc') 
// são distintas das configurações da Base de Dados Orçamentos ('budget').
// Alterações devem ser aplicadas apenas à base requisitada pelo usuário.

const SortableKanbanItem = ({ cc, ...props }: any) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: cc.code });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="w-full h-full">
      <CostCenterItem cc={cc} {...props} displayMode="kanban" isDefault={props.isDefault} />
    </div>
  );
};

const ComposerTreeItem = ({ item, level, onMove, isSelected, allWS, expandedItems, toggleExpand, direction }: any) => {
  const isCC = !item.costCenterCode;
  const isStage = item.costCenterCode && !item.parentCode;
  
  const children = isCC 
    ? allWS.filter((ws: any) => ws.costCenterCode === item.code && !ws.parentCode)
    : isStage 
      ? allWS.filter((ws: any) => ws.parentCode === item.code)
      : [];

  const isExpanded = expandedItems.includes(item.code);

  return (
    <div className="space-y-1">
      <div 
        className={cn(
          "flex items-center justify-between p-3 rounded-xl transition-all group",
          level === 0 ? "bg-slate-50 border border-slate-200" : "bg-white border border-slate-100",
          direction === 'to-selected' && isSelected(item) ? "opacity-40 grayscale pointer-events-none" : "hover:border-accent-primary hover:shadow-sm"
        )}
        style={{ marginLeft: `${level * 16}px` }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {children.length > 0 ? (
            <button 
              type="button"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleExpand(item.code); }}
              className="p-1 hover:bg-slate-200 rounded transition-colors"
            >
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            </button>
          ) : (
            <div className="w-6" />
          )}
          <div className="flex flex-col min-w-0">
            <span className="text-[8px] font-mono text-slate-400 leading-none mb-0.5">{item.code}</span>
            <span className="text-xs font-bold text-slate-700 truncate uppercase tracking-tight">{item.name}</span>
          </div>
        </div>
        <button 
          onClick={() => onMove(item, direction)}
          className={cn(
            "p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100",
            direction === 'to-selected' 
              ? "bg-accent-primary/10 text-accent-primary hover:bg-accent-primary hover:text-white" 
              : "bg-red-50 text-red-500 hover:bg-red-500 hover:text-white"
          )}
        >
          {direction === 'to-selected' ? <ArrowRight size={14} /> : <Trash2 size={14} />}
        </button>
      </div>
      {isExpanded && children.map((child: any) => (
        <ComposerTreeItem 
          key={child.code}
          item={child}
          level={level + 1}
          onMove={onMove}
          isSelected={isSelected}
          allWS={allWS}
          expandedItems={expandedItems}
          toggleExpand={toggleExpand}
          direction={direction}
        />
      ))}
    </div>
  );
};

export function PlanningView({ setBreadcrumbExtra, resetKey }: { setBreadcrumbExtra?: (val: string | null) => void, resetKey?: number }) {
  const { user } = useAuth();
  const [view, setView] = useState<'main' | 'bases' | 'database' | 'composer' | 'new-base-options'>('main');
  const [bases, setBases] = useState<PlanningBase[]>([]);
  const [selectedBase, setSelectedBase] = useState<PlanningBase | null>(null);
  const [selectedBases, setSelectedBases] = useState<string[]>([]);
  const [costCenters, setCostCenters] = useState<CostCenterData[]>([]);
  const [workStages, setWorkStages] = useState<WorkStageData[]>([]);
  const [obras, setObras] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState<{ type: 'cc' | 'ws' | 'base' | 'copy', code: string, originalCode?: string } | null>(null);
  const [editData, setEditData] = useState<any>(null);
  const [isAdding, setIsAdding] = useState<'cc' | 'ws' | 'base' | 'copy' | null>(null);
  const [newData, setNewData] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'code' | 'name' | 'percentage'>('code');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showReportMenu, setShowReportMenu] = useState(false);
  const [showBaseReportMenu, setShowBaseReportMenu] = useState(false);
  const [showObrasFilterMenu, setShowObrasFilterMenu] = useState(false);
  const [selectedObraFilter, setSelectedObraFilter] = useState<string | null>(null);
  const [expandedCC, setExpandedCC] = useState<string[]>([]);
  const [selectedCC, setSelectedCC] = useState<string[]>([]);
  const [selectedWS, setSelectedWS] = useState<string[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'cc' | 'ws' | 'base' | 'bulk-base' | 'bulk-cc', code: string, name: string } | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [globalDistributeStartDate, setGlobalDistributeStartDate] = useState('');
  const [globalDistributeEndDate, setGlobalDistributeEndDate] = useState('');
  const [showGlobalDistributeModal, setShowGlobalDistributeModal] = useState(false);
  const [displayMode, setDisplayMode] = useState<'list' | 'grid' | 'table' | 'kanban' | 'gantt'>('list');
  const [sourceBase, setSourceBase] = useState<PlanningBase | null>(null);
  const [composerSourceBase, setComposerSourceBase] = useState<PlanningBase | null>(null);
  const [composerSelectedCCs, setComposerSelectedCCs] = useState<CostCenterData[]>([]);
  const [composerAvailableCCs, setComposerAvailableCCs] = useState<CostCenterData[]>([]);
  const [composerSearchTerm, setComposerSearchTerm] = useState('');
  const [composerNewBaseName, setComposerNewBaseName] = useState('');
  const [composerSelectedObraId, setComposerSelectedObraId] = useState<string>('');
  const [composerAllWorkStages, setComposerAllWorkStages] = useState<WorkStageData[]>([]);
  const [composerSelectedWS, setComposerSelectedWS] = useState<WorkStageData[]>([]);
  const [composerExpandedItems, setComposerExpandedItems] = useState<string[]>([]);
  const [savingBaseMessage, setSavingBaseMessage] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check for duplicate base name
    const baseName = file.name.split('.')[0];
    if (bases.some(b => b.name === baseName)) {
      alert(`Já existe uma base de dados com o nome "${baseName}". Por favor, renomeie o arquivo ou a base existente.`);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsImporting(true);
    setSavingBaseMessage(`A Base de Dados "${baseName}" está sendo criada, por favor aguarde...`);
    
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const data = event.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        
        // Use the first sheet for Cost Centers and second for Work Stages if available
        const ccSheetName = workbook.SheetNames[0];
        const wsSheetName = workbook.SheetNames[1];
        
        const ccRows = XLSX.utils.sheet_to_json(workbook.Sheets[ccSheetName]) as any[];
        const wsRows = wsSheetName ? XLSX.utils.sheet_to_json(workbook.Sheets[wsSheetName]) as any[] : [];

        if (ccRows.length === 0) {
          throw new Error('A planilha está vazia.');
        }

        const newBaseId = `base-import-${Date.now()}`;
        const maxCode = bases.filter(b => b.type === baseType).reduce((max, b) => Math.max(max, parseInt(b.code) || 0), 0);
        const newCode = (maxCode + 1).toString().padStart(2, '0');

        const newBase: PlanningBase = {
          id: newBaseId,
          code: newCode,
          name: baseName,
          description: `Importada de Excel em ${new Date().toLocaleDateString('pt-BR')}`,
          isDefault: false,
          createdAt: new Date().toISOString(),
          type: baseType,
          obraId: selectedObraFilter || undefined
        };

        // Fuzzy helper for column mapping
        const getVal = (row: any, keys: string[]) => {
          const key = Object.keys(row).find(k => keys.some(s => k.toLowerCase() === s.toLowerCase() || k.toLowerCase().includes(s.toLowerCase())));
          return key ? row[key] : undefined;
        };

        const colKeys = {
          code: ['código', 'codigo', 'code'],
          cc: ['centrocusto', 'centro de custo', 'cc'],
          name: ['nome', 'name', 'descrição', 'descricao', 'description', 'serviço', 'servico', 'item'],
          pct: ['percentual', 'percentage', 'percent', '%', 'pct'],
          start: ['inicio', 'início', 'start', 'data'],
          end: ['fim', 'conclusão', 'conclusao', 'end'],
          days: ['dias', 'days', 'prazo', 'duração', 'duracao'],
          qty: ['quantidade', 'quantity', 'qtd'],
          unit: ['unidade', 'unit', 'un'],
          uPrice: ['preçounitário', 'precounitario', 'unitprice', 'valorunitario'],
          tPrice: ['preçototal', 'precototal', 'totalprice', 'valortotal', 'valor', 'total'],
          parent: ['pai', 'parent', 'superior']
        };

        const finalCCs = new Map<string, any>();
        const finalWSs: any[] = [];

        const sanitize = (obj: any) => {
          const res = { ...obj };
          Object.keys(res).forEach(k => {
            if (res[k] === undefined) delete res[k];
          });
          return res;
        };

        // 1. Determine if we have one or two logical sheets
        const isSingleSheet = wsRows.length === 0;
        const sourceRowsForWS = isSingleSheet ? ccRows : wsRows;
        
        // 2. Process Cost Centers from first sheet (or generate from single sheet)
        ccRows.forEach((row, idx) => {
          const rawCode = getVal(row, colKeys.cc) || getVal(row, colKeys.code) || String(idx + 1);
          const code = rawCode.toString().split('.')[0].padStart(2, '0'); // Get first level
          
          if (!finalCCs.has(code)) {
            finalCCs.set(code, {
              code,
              name: (getVal(row, colKeys.name) || `CC ${code}`).toString().substring(0, 100),
              description: (getVal(row, ['descrição', 'descricao', 'description']) || '').toString(),
              percentage: Number(getVal(row, colKeys.pct) || 0),
              createdAt: new Date().toISOString()
            });
          }
        });

        // 3. Process Work Stages
        sourceRowsForWS.forEach((row, idx) => {
          const rawCC = getVal(row, colKeys.cc) || getVal(row, colKeys.code) || '';
          const ccCode = rawCC.toString().split('.')[0].padStart(2, '0');
          
          // Ensure CC exists
          if (!finalCCs.has(ccCode)) {
            finalCCs.set(ccCode, {
              code: ccCode,
              name: `CC ${ccCode}`,
              percentage: 0,
              createdAt: new Date().toISOString()
            });
          }

          const rawCode = getVal(row, colKeys.code) || `${ccCode}.${(idx + 1).toString().padStart(2, '0')}`;
          let code = rawCode.toString();
          
          // If code is just a number like 1.1, ensure it is CC.XX
          if (!code.includes('.') && isSingleSheet) {
             // Skip if it is a CC row (just the main code)
             if (code.padStart(2, '0') === ccCode) return;
          }

          const ws: WorkStageData = {
            costCenterCode: ccCode,
            code: code.includes('.') ? code : (code.length <= 2 ? `${ccCode}.${code.padStart(2, '0')}` : code),
            name: (getVal(row, colKeys.name) || `Item ${idx + 1}`).toString().substring(0, 150),
            percentage: Number(getVal(row, colKeys.pct) || 0),
            startDate: (getVal(row, colKeys.start) || '').toString(),
            endDate: (getVal(row, colKeys.end) || '').toString(),
            days: Number(getVal(row, colKeys.days) || 0),
            quantity: Number(getVal(row, colKeys.qty) || 0),
            unit: (getVal(row, colKeys.unit) || '').toString(),
            unitPrice: Number(getVal(row, colKeys.uPrice) || 0),
            totalPrice: Number(getVal(row, colKeys.tPrice) || 0),
            parentCode: getVal(row, colKeys.parent) || undefined
          };
          
          finalWSs.push(ws);
        });

        // 4. Batch Save
        await planningService.saveBase(newBase);
        const batch = writeBatch(db);

        finalCCs.forEach(cc => {
          batch.set(doc(db, 'planningBases', newBaseId, 'costCenters', cc.code), sanitize(cc));
        });

        finalWSs.forEach(ws => {
          batch.set(doc(db, 'planningBases', newBaseId, 'workStages', ws.code), sanitize(ws));
        });

        await batch.commit();

        // 5. Intelligent Redistribution
        if (baseType === 'budget') {
          await planningService.redistributeCostCentersByValue(newBaseId);
        } else {
          // Check if imported percentages are valid (sum ~100)
          const totalPct = Array.from(finalCCs.values()).reduce((sum, cc) => sum + cc.percentage, 0);
          if (Math.abs(totalPct - 100) > 1) {
            await planningService.redistributeCostCenters(newBaseId);
          }
        }
        
        alert('Base de dados importada com sucesso!');
        setSelectedBase(newBase);
        setView('database');
      } catch (err) {
        console.error('Import error:', err);
        alert('Erro ao importar Excel. Verifique o formato do arquivo.');
      } finally {
        setIsImporting(false);
        setSavingBaseMessage(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      alert('Erro ao ler arquivo.');
      setIsImporting(false);
      setSavingBaseMessage(null);
    };

    reader.readAsBinaryString(file);
  };

  const handleComposerMove = (item: any, direction: 'to-selected' | 'from-selected') => {
    const isCC = !item.costCenterCode;
    const isStage = item.costCenterCode && !item.parentCode;
    const isService = !!item.parentCode;

    if (direction === 'to-selected') {
      if (isCC) {
        if (!composerSelectedCCs.find(c => c.code === item.code)) {
          setComposerSelectedCCs(prev => [...prev, item]);
        }
        // "todas as opção vão junto"
        const relatedWS = composerAllWorkStages.filter(ws => ws.costCenterCode === item.code);
        setComposerSelectedWS(prev => {
          const newWS = [...prev];
          relatedWS.forEach(ws => {
            if (!newWS.find(w => w.code === ws.code)) newWS.push(ws);
          });
          return newWS;
        });
      } else if (isStage) {
        const cc = composerAvailableCCs.find(c => c.code === item.costCenterCode);
        if (cc && !composerSelectedCCs.find(c => c.code === cc.code)) {
          setComposerSelectedCCs(prev => [...prev, cc]);
        }
        // "irá apenas a Etapa escolhida"
        setComposerSelectedWS(prev => {
          if (!prev.find(w => w.code === item.code)) return [...prev, item];
          return prev;
        });
      } else {
        const cc = composerAvailableCCs.find(c => c.code === item.costCenterCode);
        if (cc && !composerSelectedCCs.find(c => c.code === cc.code)) {
          setComposerSelectedCCs(prev => [...prev, cc]);
        }
        const stage = composerAllWorkStages.find(s => s.code === item.parentCode);
        if (stage && !composerSelectedWS.find(w => w.code === stage.code)) {
          setComposerSelectedWS(prev => [...prev, stage]);
        }
        // "o mesmo vale para os serviços"
        setComposerSelectedWS(prev => {
          if (!prev.find(w => w.code === item.code)) return [...prev, item];
          return prev;
        });
      }
    } else {
      if (isCC) {
        setComposerSelectedCCs(prev => prev.filter(c => c.code !== item.code));
        setComposerSelectedWS(prev => prev.filter(ws => ws.costCenterCode !== item.code));
      } else if (isStage) {
        setComposerSelectedWS(prev => prev.filter(ws => ws.code !== item.code && ws.parentCode !== item.code));
      } else {
        setComposerSelectedWS(prev => prev.filter(ws => ws.code !== item.code));
      }
    }
  };

  const [restoreConfirm, setRestoreConfirm] = useState(false);
  const [showOnlyInconsistent, setShowOnlyInconsistent] = useState(false);
  const [baseType, setBaseType] = useState<'cc' | 'budget' | 'schedule'>('cc');
  const [baseSearchTerm, setBaseSearchTerm] = useState('');
  const [obraFilterSearchTerm, setObraFilterSearchTerm] = useState('');
  const [showAllDashboardObras, setShowAllDashboardObras] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    if (view === 'main') {
      setBreadcrumbExtra?.(null);
    } else {
      let extra = 'CENTRO DE CUSTOS';
      if (baseType === 'budget') extra = 'ORÇAMENTOS';
      if (baseType === 'schedule') extra = 'CRONOGRAMA FÍSICO';
      setBreadcrumbExtra?.(extra);
    }
  }, [view, baseType, setBreadcrumbExtra]);

  useEffect(() => {
    if (resetKey) {
      setView('main');
      setSelectedBase(null);
    }
  }, [resetKey]);

  const fetchObras = async () => {
    try {
      const response = await fetch('/api/obras');
      if (response.ok) {
        const data = await response.json();
        setObras(data);
      }
    } catch (error) {
      console.error('Error fetching obras:', error);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchObras();
  }, [user]);

  // -- BDI REMOVED --

  const handleCreateStandardBudgetBase = async () => {
    setSavingBaseMessage('A Base de Dados Padrão, está sendo criada, por favor aguarde');
    try {
      const ccBases = await planningService.getBases('cc');
      const sourceBase = ccBases.find(b => b.name === 'Base de Dados Padrão');
      
      if (!sourceBase) {
        alert('Base de Dados Padrão (Centro de Custos) não encontrada.');
        return;
      }

      await planningService.copyBase(
        sourceBase.id,
        'Base de Dados Padrão',
        'Base de Dados Padrão criada a partir da Base de Centro de Custos',
        'budget',
        undefined,
        true
      );
      
      alert('Base de Dados Padrão (Orçamentos) criada com sucesso!');
    } catch (error) {
      console.error('Error creating standard budget base:', error);
      alert('Erro ao criar base padrão.');
    } finally {
      setSavingBaseMessage(null);
    }
  };

  const projectTotalValue = useMemo(() => {
    if (baseType !== 'budget') return 0;
    return costCenters.reduce((sum, cc) => {
      const ccWS = workStages.filter(ws => ws.costCenterCode === cc.code);
      const ccTotal = ccWS.reduce((s, ws) => {
        let val = Number(ws.totalWithBDI || ws.totalPrice) || 0;
        if (isEditing?.type === 'ws' && isEditing.code === ws.code) {
          val = Number(editData?.totalWithBDI || editData?.totalPrice) || 0;
        }
        return s + val;
      }, 0) + (isAdding === 'ws' && newData?.costCenterCode === cc.code ? (Number(newData?.totalWithBDI || newData?.totalPrice) || 0) : 0);
      return sum + ccTotal;
    }, 0);
  }, [costCenters, workStages, isEditing, editData, isAdding, newData, baseType]);

  const projectTotalDays = useMemo(() => {
    return costCenters.reduce((sum, cc) => {
      const ccWS = workStages.filter(ws => ws.costCenterCode === cc.code);
      const ccDays = ccWS.reduce((s, ws) => {
        let d = Number(ws.days) || 0;
        if (isEditing?.type === 'ws' && isEditing.code === ws.code) {
          d = Number(editData?.days) || 0;
        }
        return s + d;
      }, 0) + (isAdding === 'ws' && newData?.costCenterCode === cc.code ? (Number(newData?.days) || 0) : 0);
      return sum + ccDays;
    }, 0);
  }, [costCenters, workStages, isEditing, editData, isAdding, newData]);

  const projectTotalExecuted = useMemo(() => {
    const totalWeight = workStages.reduce((sum, ws) => sum + (Number(ws.percentage) || 0), 0);
    if (totalWeight === 0) return 0;
    const weightedExecuted = workStages.reduce((sum, ws) => {
      const weight = Number(ws.percentage) || 0;
      const executed = Number(ws.executedPercentage) || 0;
      return sum + (weight * executed / 100);
    }, 0);
    return weightedExecuted;
  }, [workStages]);

  // Automate percentage calculation for services
  useEffect(() => {
    if (isAdding === 'ws' || isEditing?.type === 'ws') {
      let calculatedPct = 0;
      const ccCode = isAdding ? newData?.costCenterCode : editData?.costCenterCode;
      if (!ccCode) return;

      const ccWS = workStages.filter(ws => ws.costCenterCode === ccCode);
      
      if (baseType === 'budget') {
        const ccTotalValue = ccWS.reduce((s, ws) => {
          let val = Number(ws.totalWithBDI || ws.totalPrice) || 0;
          if (isEditing?.type === 'ws' && isEditing.code === ws.code) val = 0;
          return s + val;
        }, 0) + (Number(isAdding ? (newData?.totalWithBDI || newData?.totalPrice) : (editData?.totalWithBDI || editData?.totalPrice)) || 0);

        const currentPrice = isAdding ? (newData?.totalWithBDI || newData?.totalPrice || 0) : (editData?.totalWithBDI || editData?.totalPrice || 0);
        if (ccTotalValue > 0) {
          calculatedPct = Number(((currentPrice / ccTotalValue) * 100).toFixed(2));
        }
      } else {
        const ccTotalDays = ccWS.reduce((s, ws) => {
          let d = Number(ws.days) || 0;
          if (isEditing?.type === 'ws' && isEditing.code === ws.code) d = 0;
          return s + d;
        }, 0) + (Number(isAdding ? newData?.days : editData?.days) || 0);

        const currentDays = isAdding ? (newData?.days || 0) : (editData?.days || 0);
        if (ccTotalDays > 0) {
          calculatedPct = Number(((currentDays / ccTotalDays) * 100).toFixed(2));
        }
      }

      if (calculatedPct >= 0) {
        if (isAdding && newData && newData.percentage !== calculatedPct) {
          setNewData(prev => ({ ...prev, percentage: calculatedPct }));
        } else if (isEditing && editData && editData.percentage !== calculatedPct) {
          setEditData(prev => ({ ...prev, percentage: calculatedPct }));
        }
      }
    }
  }, [newData?.totalPrice, editData?.totalPrice, newData?.days, editData?.days, workStages, isAdding, isEditing, baseType]);

  // Automate percentage calculation for cost centers
  useEffect(() => {
    if (isAdding === 'cc' || isEditing?.type === 'cc') {
      let calculatedPct = 0;
      if (baseType === 'budget') {
        const currentPrice = isAdding ? (newData?.totalValue || 0) : (editData?.totalValue || 0);
        if (projectTotalValue > 0) {
          calculatedPct = Number(((currentPrice / projectTotalValue) * 100).toFixed(2));
        }
      } else {
        const currentDays = isAdding ? (newData?.totalDays || 0) : (editData?.totalDays || 0);
        if (projectTotalDays > 0) {
          calculatedPct = Number(((currentDays / projectTotalDays) * 100).toFixed(2));
        }
      }

      if (calculatedPct >= 0) {
        if (isAdding && newData && newData.percentage !== calculatedPct) {
          setNewData(prev => ({ ...prev, percentage: calculatedPct }));
        } else if (isEditing && editData && editData.percentage !== calculatedPct) {
          setEditData(prev => ({ ...prev, percentage: calculatedPct }));
        }
      }
    }
  }, [newData?.totalValue, editData?.totalValue, newData?.totalDays, editData?.totalDays, projectTotalValue, projectTotalDays, isAdding, isEditing, baseType]);

  const totalCCPercentage = useMemo(() => {
    if (baseType === 'budget') {
      return projectTotalValue > 0 ? 100 : 0;
    }
    return costCenters.reduce((sum, item) => {
      let pct = Number(item.percentage) || 0;
      if (isEditing?.type === 'cc' && isEditing.code === item.code) {
        pct = Number(editData?.percentage) || 0;
      }
      return sum + pct;
    }, 0) + (isAdding === 'cc' ? (Number(newData?.percentage) || 0) : 0);
  }, [costCenters, isEditing, editData, isAdding, newData, baseType, projectTotalValue]);

  const [baseSortBy, setBaseSortBy] = useState<'name' | 'createdAt' | 'code'>('createdAt');
  const [baseSortOrder, setBaseSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showBaseSortMenu, setShowBaseSortMenu] = useState(false);
  const [baseFilterType, setBaseFilterType] = useState<'all' | 'default' | 'custom'>('all');
  const [showBaseFilterTypeMenu, setShowBaseFilterTypeMenu] = useState(false);
  const [ccFilterType, setCcFilterType] = useState<'all' | 'inconsistent' | 'with_ws' | 'without_ws'>('all');
  const [showCcFilterMenu, setShowCcFilterMenu] = useState(false);

  const filteredBases = useMemo(() => {
    let filtered = bases.filter(base => {
      const matchesSearch = base.name.toLowerCase().includes(baseSearchTerm.toLowerCase()) || 
                           base.description?.toLowerCase().includes(baseSearchTerm.toLowerCase()) ||
                           base.code.toLowerCase().includes(baseSearchTerm.toLowerCase());
      const matchesObra = !selectedObraFilter || base.obraId === selectedObraFilter;
      const matchesType = baseFilterType === 'all' || 
                         (baseFilterType === 'default' && base.isDefault) || 
                         (baseFilterType === 'custom' && !base.isDefault);
      return matchesSearch && matchesObra && matchesType;
    });

    return [...filtered].sort((a, b) => {
      let valA = (a[baseSortBy] || '').toString().toLowerCase();
      let valB = (b[baseSortBy] || '').toString().toLowerCase();

      if (baseSortBy === 'createdAt') {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return baseSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
      }

      if (valA < valB) return baseSortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return baseSortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [bases, baseSearchTerm, selectedObraFilter, baseSortBy, baseSortOrder, baseFilterType]);

  const allWSValid = useMemo(() => {
    return costCenters.every(cc => {
      const ccWS = workStages.filter(ws => ws.costCenterCode === cc.code);
      if (ccWS.length === 0) return true;
      const sum = ccWS.reduce((s, ws) => {
        let pct = Number(ws.percentage) || 0;
        if (isEditing?.type === 'ws' && isEditing.code === ws.code) {
          pct = Number(editData?.percentage) || 0;
        }
        return s + pct;
      }, 0) + (isAdding === 'ws' && newData?.costCenterCode === cc.code ? (Number(newData?.percentage) || 0) : 0);
      return Math.abs(sum - 100) < 0.01;
    });
  }, [costCenters, workStages, isEditing, editData, isAdding, newData]);

  const isCCValid = allWSValid;

  const inconsistentCCs = useMemo(() => {
    return costCenters.filter(cc => {
      const ccWS = workStages.filter(ws => ws.costCenterCode === cc.code);
      if (ccWS.length === 0) return false;
      const sum = ccWS.reduce((s, ws) => {
        let pct = Number(ws.percentage) || 0;
        if (isEditing?.type === 'ws' && isEditing.code === ws.code) {
          pct = Number(editData?.percentage) || 0;
        }
        return s + pct;
      }, 0) + (isAdding === 'ws' && newData?.costCenterCode === cc.code ? (Number(newData?.percentage) || 0) : 0);
      return Math.abs(sum - 100) > 0.01;
    }).map(cc => cc.code);
  }, [costCenters, workStages, isEditing, editData, isAdding, newData]);

  const totalWSPercentage = useMemo(() => {
    if (!isEditing && !isAdding) return 0;
    
    let ccCode = '';
    if (isEditing?.type === 'ws') {
      const ws = workStages.find(w => w.code === isEditing.code);
      ccCode = ws?.costCenterCode || '';
    } else if (isAdding === 'ws') {
      ccCode = newData?.costCenterCode || '';
    }

    if (!ccCode) return 0;

    const ccWorkStages = workStages.filter(ws => ws.costCenterCode === ccCode);
    return ccWorkStages.reduce((sum, ws) => {
      let pct = Number(ws.percentage) || 0;
      if (isEditing?.type === 'ws' && isEditing.code === ws.code) {
        pct = Number(editData?.percentage) || 0;
      }
      return sum + pct;
    }, 0) + (isAdding === 'ws' ? (Number(newData?.percentage) || 0) : 0);
  }, [workStages, isEditing, editData, isAdding, newData]);

  useEffect(() => {
    if (!user) return;
    
    // Seed database on mount if needed (don't force)
    planningService.seedDatabase(false);

    // Subscribe to bases
    const unsubBases = planningService.subscribeBases(setBases, baseType);

    return () => {
      unsubBases();
    };
  }, [baseType, user]);

  useEffect(() => {
    if (!selectedBase) return;

    // Subscribe to changes for the selected base
    const unsubCC = planningService.subscribeCostCenters(selectedBase.id, setCostCenters);
    const unsubWS = planningService.subscribeWorkStages(selectedBase.id, setWorkStages);

    return () => {
      unsubCC();
      unsubWS();
    };
  }, [selectedBase]);

  const toggleCC = (code: string) => {
    setExpandedCC(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
  };

  const handleToggleAll = () => {
    if (expandedCC.length === costCenters.length) {
      setExpandedCC([]);
    } else {
      setExpandedCC(costCenters.map(cc => cc.code));
    }
  };

  const handleEdit = (type: 'cc' | 'ws' | 'base', item: any) => {
    let editItem = { ...item };
    if (type === 'base' && !editItem.obraId) {
      const obra = obras.find(o => o.planningBaseId === item.id);
      if (obra) editItem.obraId = obra.id;
    }

    // If editing a budget base from the bases list, open it to allow editing services
    if (type === 'base' && item.type === 'budget' && view === 'bases') {
      setSelectedBase(item);
      setView('database');
    }

    setIsEditing({ type, code: item.code || item.id, originalCode: item.code });
    setEditData(editItem);
  };

  // Automatic calculation of totals in the edit/add modal
  useEffect(() => {
    if ((isAdding === 'ws' || isEditing?.type === 'ws') && (editData || newData)) {
      const data = isAdding ? newData : editData;
      const setData = isAdding ? setNewData : setEditData;

      const qty = Number(data.quantity) || 0;
      const labor = Number(data.unitPriceLabor) || 0;
      const materials = Number(data.unitPriceMaterials) || 0;
      const discPct = Number(data.discountPercentage) || 0;

      // Calculate Total without BDI
      const totalWithoutBDI = Number((qty * (labor + materials) * (1 - discPct / 100)).toFixed(2));

      // Calculate Total with BDI based on unit prices with BDI
      const laborWithBDI = Number(data.unitPriceWithBDI_Labor) || 0;
      const materialsWithBDI = Number(data.unitPriceWithBDI_Materials) || 0;
      const totalWithBDI = Number((qty * (laborWithBDI + materialsWithBDI)).toFixed(2));

      // Check if values have changed to avoid circular updates
      const updates: any = {};
      if (data.totalWithoutBDI !== totalWithoutBDI) updates.totalWithoutBDI = totalWithoutBDI;
      if (data.totalWithBDI !== totalWithBDI) updates.totalWithBDI = totalWithBDI;

      if (Object.keys(updates).length > 0) {
        setData({ ...data, ...updates });
      }
    }
  }, [
    isAdding, 
    isEditing?.type, 
    newData?.quantity, newData?.unitPriceLabor, newData?.unitPriceMaterials, newData?.discountPercentage,
    newData?.unitPriceWithBDI_Labor, newData?.unitPriceWithBDI_Materials,
    editData?.quantity, editData?.unitPriceLabor, editData?.unitPriceMaterials, editData?.discountPercentage,
    editData?.unitPriceWithBDI_Labor, editData?.unitPriceWithBDI_Materials
  ]);

  const handleSave = async () => {
    if (!isEditing || !editData) return;

    // Validation for duplicate names/codes on edit
    if (isEditing.type === 'cc') {
      const exists = costCenters.some(cc => cc.code !== isEditing.code && (cc.name.toLowerCase() === editData.name.toLowerCase() || cc.code === editData.code));
      if (exists) {
        setValidationError('Já existe outro Centro de Custo com este nome ou código.');
        return;
      }
    } else if (isEditing.type === 'ws' && !editData.parentCode) {
      // Only restrict duplicate names for Etapas (no parentCode)
      const exists = workStages.some(ws => ws.code !== isEditing.code && !ws.parentCode && ws.name.toLowerCase() === editData.name.toLowerCase());
      if (exists) {
        setValidationError('Já existe outra Etapa com este nome neste Orçamento.');
        return;
      }
    } else if (isEditing.type === 'base') {
      if (!editData.name?.trim()) {
        setValidationError('O nome da base é obrigatório.');
        return;
      }
      const exists = bases.some(b => b.id !== editData.id && b.name.toLowerCase() === editData.name.toLowerCase());
      if (exists) {
        setValidationError('Já existe outra Base com este nome.');
        return;
      }
    }

    // Close modal immediately
    const currentEditing = isEditing;
    const currentEditData = editData;
    setIsEditing(null);
    setEditData(null);
    setValidationError(null);

    try {
      if (currentEditing.type === 'base') {
        await planningService.saveBase(currentEditData);
        
        // Update local bases state
        setBases(prev => prev.map(b => b.id === currentEditData.id ? { ...b, ...currentEditData } : b));
        
        // If editing the selected base, update it too
        if (selectedBase && selectedBase.id === currentEditData.id) {
          setSelectedBase(prev => prev ? { ...prev, ...currentEditData } : currentEditData);
        }
        
        // Update Obra link
        if (currentEditData.obraId) {
          // Clear old link if it exists and is different
          const oldObra = obras.find(o => o.planningBaseId === currentEditData.id);
          if (oldObra && oldObra.id !== currentEditData.obraId) {
            await fetch(`/api/obras/${oldObra.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...oldObra, planningBaseId: null })
            });
          }

          const obra = obras.find(o => o.id === currentEditData.obraId);
          if (obra) {
            await fetch(`/api/obras/${obra.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...obra, planningBaseId: currentEditData.id })
            });
          }
        } else {
          // Clear old link if no obraId is provided (unlinked)
          const oldObra = obras.find(o => o.planningBaseId === currentEditData.id);
          if (oldObra) {
            await fetch(`/api/obras/${oldObra.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...oldObra, planningBaseId: null })
            });
          }
        }
        
        // Refresh obras to update UI links
        await fetchObras();
      } else if (selectedBase) {
        // If code changed, delete the old one
        if (currentEditing.originalCode && currentEditing.originalCode !== currentEditData.code) {
          if (currentEditing.type === 'cc') {
            await planningService.deleteCostCenter(selectedBase.id, currentEditing.originalCode);
          } else {
            await planningService.deleteWorkStage(selectedBase.id, currentEditing.originalCode, selectedBase.type);
          }
        }

        if (currentEditing.type === 'cc') {
          const updatedCCs = costCenters.map(cc => cc.code === currentEditing.code ? currentEditData : cc);
          await handleReorderCC(updatedCCs);
        } else {
          await planningService.saveWorkStage(selectedBase.id, currentEditData, selectedBase.type);
          
          if (selectedBase.type === 'budget') {
            // Automatically recalculate Cost Center percentages based on new values
            await planningService.redistributeCostCentersByValue(selectedBase.id);
            // Also recalculate WS percentages within the same CC
            await planningService.redistributeWorkStagesByValue(selectedBase.id, currentEditData.costCenterCode);
          }
        }
      }
    } catch (error) {
      console.error('Error saving data:', error);
      alert('Erro ao salvar dados. Verifique suas permissões.');
    }
  };

  const handleReorderBases = async (remainingBases: PlanningBase[]) => {
    const sortedBases = [...remainingBases].sort((a, b) => (parseInt(a.code) || 0) - (parseInt(b.code) || 0));
    for (let i = 0; i < sortedBases.length; i++) {
      const newCode = (i + 1).toString().padStart(2, '0');
      if (sortedBases[i].code !== newCode) {
        await planningService.updateBase(sortedBases[i].id, { code: newCode });
      }
    }
  };

  const handleReorderCC = async (newOrder: CostCenterData[]) => {
    setSavingBaseMessage('Ajustando sequência de códigos, por favor aguarde...');
    
    // Clear search term when reordering/adding/deleting to ensure the new order is visible and consistent
    if (searchTerm) setSearchTerm('');

    // Renumber CCs based on their new index in the passed array
    const renumberedOrder = newOrder.map((cc, idx) => ({
      ...cc,
      code: (idx + 1).toString().padStart(2, '0')
    }));

    // Renumber WSs based on their new CC codes and their existing order within each CC
    const updatedWS: WorkStageData[] = [];
    renumberedOrder.forEach((cc, ccIdx) => {
      const oldCC = newOrder[ccIdx];
      // Get WSs for this CC in their current order
      const ccWS = [...workStages]
        .filter(ws => ws.costCenterCode === oldCC.code)
        .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }));
      
      let currentParentCode = null;
      let parentIdx = 0;
      let childIdx = 0;
      const oldToNewCodeMap: Record<string, string> = {};

      ccWS.forEach((ws) => {
        let newWSCode;
        if (!ws.parentCode) {
          parentIdx++;
          newWSCode = `${cc.code}.${parentIdx.toString().padStart(2, '0')}`;
          currentParentCode = newWSCode;
          childIdx = 0;
          oldToNewCodeMap[ws.code] = newWSCode;

          updatedWS.push({
            ...ws,
            code: newWSCode,
            costCenterCode: cc.code
          });
        } else {
          childIdx++;
          const newParentCode = oldToNewCodeMap[ws.parentCode] || currentParentCode || `${cc.code}.01`;
          newWSCode = `${newParentCode}.${childIdx.toString().padStart(2, '0')}`;
          oldToNewCodeMap[ws.code] = newWSCode;

          updatedWS.push({
            ...ws,
            code: newWSCode,
            costCenterCode: cc.code,
            parentCode: newParentCode
          });
        }
      });
    });

    // Keep WSs from other CCs
    const otherWS = workStages.filter(ws => !newOrder.some(cc => cc.code === ws.costCenterCode));

    // Update local state immediately for responsiveness
    setCostCenters(renumberedOrder);
    setWorkStages([...updatedWS, ...otherWS]);

    if (!selectedBase) {
      setSavingBaseMessage(null);
      return;
    }
    try {
      // Pass the new order directly to the service
      await planningService.reorderCostCenters(selectedBase.id, newOrder);
    } catch (error) {
      console.error('Error reordering CCs:', error);
      alert('Erro ao ajustar sequência de códigos.');
    } finally {
      setSavingBaseMessage(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const oldIndex = costCenters.findIndex((cc) => cc.code === active.id);
      const newIndex = costCenters.findIndex((cc) => cc.code === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newOrder = arrayMove(costCenters, oldIndex, newIndex);
        handleReorderCC(newOrder);
      }
    }
  };

  const handleMoveCC = async (index: number, direction: 'up' | 'down') => {
    if (searchTerm) return;
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= costCenters.length) return;

    const newOrder = [...costCenters];
    const [item] = newOrder.splice(index, 1);
    newOrder.splice(newIndex, 0, item);
    
    handleReorderCC(newOrder);
  };

  const handleMoveWS = async (ccCode: string, index: number, direction: 'up' | 'down') => {
    if (searchTerm) return;
    const ccWS = workStages.filter(ws => ws.costCenterCode === ccCode);
    const item = ccWS[index];
    
    if (!item) return;

    const newOrder = [...ccWS];
    
    if (!item.parentCode) {
      // Moving a Stage (and its children)
      const children = ccWS.filter(ws => ws.parentCode === item.code);
      const itemsToMove = [item, ...children];
      const startIndex = index;
      const count = itemsToMove.length;
      
      if (direction === 'up') {
        // Find previous stage
        let prevStageIndex = -1;
        for (let i = startIndex - 1; i >= 0; i--) {
          if (!ccWS[i].parentCode) {
            prevStageIndex = i;
            break;
          }
        }
        if (prevStageIndex === -1) return;
        
        const removed = newOrder.splice(startIndex, count);
        newOrder.splice(prevStageIndex, 0, ...removed);
      } else {
        // Find next stage
        let nextStageIndex = -1;
        for (let i = startIndex + count; i < ccWS.length; i++) {
          if (!ccWS[i].parentCode) {
            nextStageIndex = i;
            break;
          }
        }
        if (nextStageIndex === -1) return;
        
        // Find where the next stage ends (its last child)
        let nextStageEndIndex = nextStageIndex;
        for (let i = nextStageIndex + 1; i < ccWS.length; i++) {
          if (ccWS[i].parentCode) nextStageEndIndex = i;
          else break;
        }
        
        const removed = newOrder.splice(startIndex, count);
        const insertAt = nextStageEndIndex - count + 1;
        newOrder.splice(insertAt, 0, ...removed);
      }
    } else {
      // Moving a Service (within its siblings)
      const siblings = ccWS.filter(ws => ws.parentCode === item.parentCode);
      const siblingIndex = siblings.findIndex(s => s.code === item.code);
      const targetSiblingIndex = direction === 'up' ? siblingIndex - 1 : siblingIndex + 1;
      
      if (targetSiblingIndex < 0 || targetSiblingIndex >= siblings.length) return;
      
      const targetItem = siblings[targetSiblingIndex];
      const targetGlobalIndex = ccWS.findIndex(ws => ws.code === targetItem.code);
      
      const removed = newOrder.splice(index, 1);
      newOrder.splice(targetGlobalIndex, 0, ...removed);
    }
    
    handleReorderWS(ccCode, newOrder);
  };

  const handleReorderWS = async (ccCode: string, newOrder: WorkStageData[]) => {
    if (searchTerm) return; // Disable reordering during search
    setSavingBaseMessage('Ajustando sequência de códigos, por favor aguarde...');

    // Ensure parents always precede their children in the array for correct re-sequencing
    const baseItems = newOrder.filter(ws => !ws.parentCode);
    const resultOrder: WorkStageData[] = [];
    
    baseItems.forEach(baseItem => {
      resultOrder.push(baseItem);
      const children = newOrder.filter(ws => ws.parentCode === baseItem.code);
      resultOrder.push(...children);
    });

    // Renumber WSs locally (Hierarchical)
    let currentParentCode = null;
    let parentIdx = 0;
    let childIdx = 0;
    const oldToNewCodeMap: Record<string, string> = {};

    const renumberedOrder = resultOrder.map((ws) => {
      let newWSCode;
      let updatedWS = { ...ws };

      if (!ws.parentCode) {
        parentIdx++;
        newWSCode = `${ccCode}.${parentIdx.toString().padStart(2, '0')}`;
        currentParentCode = newWSCode;
        childIdx = 0;
        oldToNewCodeMap[ws.code] = newWSCode;
        updatedWS.code = newWSCode;
      } else {
        childIdx++;
        const newParentCode = oldToNewCodeMap[ws.parentCode] || currentParentCode || `${ccCode}.01`;
        newWSCode = `${newParentCode}.${childIdx.toString().padStart(2, '0')}`;
        oldToNewCodeMap[ws.code] = newWSCode;
        updatedWS.code = newWSCode;
        updatedWS.parentCode = newParentCode;
      }
      return updatedWS;
    });

    // Update local state by replacing only the WSs for this CC
    const otherWS = workStages.filter(ws => ws.costCenterCode !== ccCode);
    setWorkStages([...otherWS, ...renumberedOrder]);
    
    if (!selectedBase) {
      setSavingBaseMessage(null);
      return;
    }
    try {
      await planningService.reorderWorkStages(selectedBase.id, ccCode, resultOrder);
    } catch (error) {
      console.error('Error reordering WSs:', error);
      alert('Erro ao ajustar sequência de códigos.');
    } finally {
      setSavingBaseMessage(null);
    }
  };

  const handleRedistributeCC = async () => {
    if (!selectedBase) return;
    try {
      await planningService.redistributeCostCenters(selectedBase.id);
    } catch (error) {
      console.error('Error redistributing CCs:', error);
    }
  };

  const handleRedistributeCCByWS = async () => {
    if (!selectedBase) return;
    try {
      await planningService.redistributeCostCentersByWSCount(selectedBase.id);
    } catch (error) {
      console.error('Error redistributing CCs by WS count:', error);
    }
  };

  const handleRedistributeWS = async (ccCode: string) => {
    if (!selectedBase) return;
    try {
      await planningService.redistributeWorkStages(selectedBase.id, ccCode);
    } catch (error) {
      console.error('Error redistributing WSs:', error);
    }
  };

  const handleEqualizeModal = () => {
    if (isAdding) {
      if (isAdding === 'cc') {
        setNewData({ ...newData, percentage: Number((100 / (costCenters.length + 1)).toFixed(2)) });
      } else {
        const ccWS = workStages.filter(ws => ws.costCenterCode === newData.costCenterCode);
        setNewData({ ...newData, percentage: Number((100 / (ccWS.length + 1)).toFixed(2)) });
      }
    } else if (isEditing) {
      if (isEditing.type === 'cc') {
        setEditData({ ...editData, percentage: Number((100 / costCenters.length).toFixed(2)) });
      } else {
        const ccWS = workStages.filter(ws => ws.costCenterCode === editData.costCenterCode);
        setEditData({ ...editData, percentage: Number((100 / ccWS.length).toFixed(2)) });
      }
    }
  };
  const handleDelete = (type: 'cc' | 'ws' | 'base', code: string, name: string) => {
    setDeleteConfirm({ type, code, name });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    const { type, code } = deleteConfirm;

    try {
      if (type === 'base') {
        await planningService.deleteBase(code);
        const remaining = bases.filter(b => b.id !== code && b.type === baseType);
        await handleReorderBases(remaining);
        if (selectedBase?.id === code) {
          setSelectedBase(null);
          setView('bases');
        }
      } else if (type === 'bulk-base') {
        for (const baseId of selectedBases) {
          await planningService.deleteBase(baseId);
          if (selectedBase?.id === baseId) {
            setSelectedBase(null);
            setView('bases');
          }
        }
        const remaining = bases.filter(b => !selectedBases.includes(b.id) && b.type === baseType);
        await handleReorderBases(remaining);
        setSelectedBases([]);
      } else if (type === 'bulk-cc' && selectedBase) {
        for (const ccCode of selectedCC) {
          await planningService.deleteCostCenter(selectedBase.id, ccCode);
        }
        setSelectedCC([]);
      } else if (selectedBase) {
        if (type === 'cc') {
          await planningService.deleteCostCenter(selectedBase.id, code);
          // Renumber remaining CCs to maintain sequential order
          const remainingCCs = costCenters.filter(cc => cc.code !== code);
          await handleReorderCC(remainingCCs);
          
          if (selectedBase.type === 'budget') {
            await planningService.redistributeCostCentersByValue(selectedBase.id);
          }
        } else {
          const targetWS = workStages.find(ws => ws.code === code);
          await planningService.deleteWorkStage(selectedBase.id, code, selectedBase.type);
          
          if (targetWS) {
            // Automatic adjustment of codes within the same CC
            const ccWS = workStages.filter(ws => ws.costCenterCode === targetWS.costCenterCode && ws.code !== code);
            await handleReorderWS(targetWS.costCenterCode, ccWS);

            if (selectedBase.type === 'budget') {
              // Recalculate CC percentages automatically
              await planningService.redistributeCostCentersByValue(selectedBase.id);
            }
          }
        }
      }
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting data:', error);
    }
  };

  const handleCopyBase = (base: PlanningBase) => {
    const maxCode = bases.filter(b => b.type === baseType).reduce((max, b) => Math.max(max, parseInt(b.code) || 0), 0);
    const nextCode = (maxCode + 1).toString().padStart(2, '0');
    setSourceBase(base);
    setIsAdding('copy');
    setNewData({ code: nextCode, name: `Cópia de ${base.name}`, description: base.description || '', obraId: base.obraId || '' });
  };

  const handleRestoreBase = async () => {
    setRestoreConfirm(false);
    try {
      await planningService.seedDatabase(true);
    } catch (error) {
      console.error('Error restoring base:', error);
      alert('Erro ao restaurar base. Verifique suas permissões.');
    }
  };

  const toggleSelectCC = (code: string) => {
    setSelectedCC(prev => 
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  const toggleSelectWS = (code: string) => {
    setSelectedWS(prev => 
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    );
  };

  const handleSelectAll = () => {
    if (selectedCC.length === filteredCC.length && filteredCC.length > 0) {
      setSelectedCC([]);
    } else {
      setSelectedCC(filteredCC.map(cc => cc.code));
    }
  };

  const handleBulkCopyCC = async () => {
    if (!selectedBase || selectedCC.length === 0) return;
    try {
      for (const code of selectedCC) {
        await planningService.copyCostCenter(selectedBase.id, code);
      }
      setSelectedCC([]);
    } catch (error) {
      console.error('Error in bulk copy:', error);
    }
  };

  const handleBulkDeleteCC = () => {
    if (!selectedBase || selectedCC.length === 0) return;
    setDeleteConfirm({
      type: 'bulk-cc',
      code: 'bulk',
      name: `${selectedCC.length} centros de custo selecionados`
    });
  };

  const handleBulkDeleteBases = () => {
    if (selectedBases.length === 0) return;
    setDeleteConfirm({
      type: 'bulk-base',
      code: 'bulk',
      name: `${selectedBases.length} ${baseType === 'cc' ? 'centros de custo' : 'orçamentos'} selecionados`
    });
  };

  const handleBulkCopyBases = async () => {
    if (selectedBases.length === 0) return;
    try {
      for (const baseId of selectedBases) {
        const base = bases.find(b => b.id === baseId);
        if (base) {
          await planningService.copyBase(baseId, `Cópia de ${base.name}`);
        }
      }
      setSelectedBases([]);
    } catch (error) {
      console.error('Error in bulk copy bases:', error);
    }
  };

  const handleGlobalDistributeDates = async () => {
    if (!selectedBase || !globalDistributeStartDate || !globalDistributeEndDate) return;
    
    const totalDays = calculateDays(globalDistributeStartDate, globalDistributeEndDate);
    if (totalDays <= 0) {
      alert('A data final deve ser posterior à data inicial.');
      return;
    }

    let stagesToUpdate = [];
    if (selectedCC.length > 0) {
      stagesToUpdate = workStages.filter(ws => selectedCC.includes(ws.costCenterCode));
    } else {
      stagesToUpdate = [...workStages];
    }

    if (stagesToUpdate.length === 0) {
      alert('Nenhuma etapa encontrada para distribuir.');
      return;
    }

    const updatedStages = [...workStages];

    stagesToUpdate.forEach((ws) => {
      const wsIdx = updatedStages.findIndex(s => s.code === ws.code);
      if (wsIdx !== -1) {
        updatedStages[wsIdx] = {
          ...ws,
          startDate: globalDistributeStartDate,
          endDate: globalDistributeEndDate,
          days: totalDays
        };
      }
    });

    setWorkStages(updatedStages);
    
    try {
      await planningService.updateAllWorkStages(selectedBase.id, updatedStages);
      setShowGlobalDistributeModal(false);
    } catch (error) {
      console.error('Error in global distribution:', error);
      alert('Erro ao distribuir datas.');
    }
  };

  const handleCopyCC = (cc: CostCenterData) => {
    const maxCode = Math.max(...costCenters.map(c => parseInt(c.code) || 0), 0);
    const newCode = (maxCode + 1).toString().padStart(2, '0');
    
    setIsAdding('cc');
    setNewData({ 
      ...cc, 
      name: `Cópia de ${cc.name}`, 
      code: newCode,
      percentage: 0 
    });
  };

  const handleCopyWS = (ws: WorkStageData) => {
    const ccWS = workStages.filter(w => w.costCenterCode === ws.costCenterCode);
    const maxSubCode = Math.max(...ccWS.map(w => {
      const parts = w.code.split('.');
      return parts.length > 1 ? parseInt(parts[1]) || 0 : 0;
    }), 0);
    const newSubCode = (maxSubCode + 1).toString().padStart(2, '0');
    const newCode = `${ws.costCenterCode}.${newSubCode}`;

    setIsAdding('ws');
    setNewData({ 
      ...ws, 
      name: `Cópia de ${ws.name}`, 
      code: newCode,
      percentage: 0,
      startDate: ws.startDate || '',
      endDate: ws.endDate || '',
      days: ws.days || 0,
      quantity: null,
      unitPrice: null,
      totalPrice: 0
    });
  };

  const handleAdd = async () => {
    if (!isAdding || !newData) return;

    if (!newData.name?.trim()) {
      setValidationError('O nome é obrigatório.');
      return;
    }
    
    // Validation for duplicate names/codes on add
    if (isAdding === 'cc') {
      const exists = costCenters.some(cc => cc.name.toLowerCase() === newData.name.toLowerCase() || cc.code === newData.code);
      if (exists) {
        setValidationError('Já existe um Centro de Custo com este nome ou código.');
        return;
      }
    } else if (isAdding === 'ws' && !newData.parentCode) {
      // Only restrict duplicate names for Etapas (no parentCode)
      const exists = workStages.some(ws => !ws.parentCode && ws.name.toLowerCase() === newData.name.toLowerCase());
      if (exists) {
        setValidationError('Já existe uma Etapa com este nome neste Orçamento.');
        return;
      }
    } else if (isAdding === 'base' || isAdding === 'copy') {
      if (!newData.name?.trim() || !newData.obraId) {
        setValidationError('É necessário informar o NOME DA BASE e Selecionar uma obra para vincular a base');
        return;
      }
      const exists = bases.some(b => b.name.trim().toLowerCase() === newData.name.trim().toLowerCase());
      if (exists) {
        setValidationError('Já existe uma Base com este nome. Por favor, escolha um nome diferente.');
        return;
      }
    }

    // Close modal immediately
    const currentAdding = isAdding;
    const currentNewData = newData;
    const currentSourceBase = sourceBase;
    setIsAdding(null);
    setNewData(null);
    setSourceBase(null);
    setValidationError(null);

    try {
      if (currentAdding === 'base' || currentAdding === 'copy') {
        const baseName = currentAdding === 'base' ? currentNewData.name : (`Cópia de ${currentSourceBase?.name}`);
        setSavingBaseMessage(`A Base de Dados "${baseName}", está sendo criada, por favor aguarde`);
      }

      if (currentAdding === 'base') {
        const id = `base-${Date.now()}`;
        const maxCode = bases.filter(b => b.type === baseType).reduce((max, b) => Math.max(max, parseInt(b.code) || 0), 0);
        const code = (maxCode + 1).toString().padStart(2, '0');
        await planningService.saveBase({ ...currentNewData, id, code, createdAt: new Date().toISOString(), isDefault: false });
        
        // Link to Obra
        if (currentNewData.obraId) {
          const obra = obras.find(o => o.id === currentNewData.obraId);
          if (obra) {
            await fetch(`/api/obras/${obra.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...obra, planningBaseId: id })
            });
          }
        }
      } else if (currentAdding === 'copy' && currentSourceBase) {
        const newBase = await planningService.copyBase(
          currentSourceBase.id, 
          currentNewData.name, 
          currentNewData.description,
          currentSourceBase.type,
          currentNewData.obraId
        );
        
        // Link to Obra for copy as well
        if (currentNewData.obraId && newBase) {
          const obra = obras.find(o => o.id === currentNewData.obraId);
          if (obra) {
            await fetch(`/api/obras/${obra.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...obra, planningBaseId: newBase.id })
            });
          }
        }
      } else if (selectedBase) {
        if (currentAdding === 'cc') {
          // Just call handleReorderCC with the new item, it will handle the saving and re-sequencing
          const updatedCCs = [...costCenters, currentNewData];
          await handleReorderCC(updatedCCs);
        } else {
          await planningService.saveWorkStage(selectedBase.id, currentNewData, selectedBase.type);
          
          // Automatic reordering of codes after adding a WS
          const ccWS = [...workStages.filter(ws => ws.costCenterCode === currentNewData.costCenterCode), currentNewData];
          await handleReorderWS(currentNewData.costCenterCode, ccWS);

          if (selectedBase.type === 'budget') {
            // Automatically recalculate Cost Center percentages based on new values
            await planningService.redistributeCostCentersByValue(selectedBase.id);
            // Also recalculate WS percentages within the same CC
            await planningService.redistributeWorkStagesByValue(selectedBase.id, currentNewData.costCenterCode);
          }
        }
      }
    } catch (error) {
      console.error('Error adding data:', error);
      alert('Erro ao adicionar dados. Verifique suas permissões.');
    } finally {
      setSavingBaseMessage(null);
    }
  };

  const filteredCC = useMemo(() => {
    const filtered = costCenters.filter(cc => {
      const matchesSearch = cc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           cc.code.includes(searchTerm);
      
      let matchesFilter = true;
      if (ccFilterType === 'inconsistent') {
        matchesFilter = inconsistentCCs.includes(cc.code);
      } else if (ccFilterType === 'with_ws') {
        matchesFilter = workStages.some(ws => ws.costCenterCode === cc.code);
      } else if (ccFilterType === 'without_ws') {
        matchesFilter = !workStages.some(ws => ws.costCenterCode === cc.code);
      }
      
      return matchesSearch && matchesFilter;
    });

    return [...filtered].sort((a, b) => {
      let valA = a[sortBy] || '';
      let valB = b[sortBy] || '';
      
      if (typeof valA === 'string') valA = valA.toLowerCase();
      if (typeof valB === 'string') valB = valB.toLowerCase();

      // Natural/Numeric sort for codes (fix 1, 10, 2 issue)
      if (sortBy === 'code') {
        return sortOrder === 'asc' 
          ? a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' })
          : b.code.localeCompare(a.code, undefined, { numeric: true, sensitivity: 'base' });
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [costCenters, searchTerm, ccFilterType, inconsistentCCs, sortBy, sortOrder, workStages]);

  return (
    <div className="space-y-8">
      {view === 'main' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Planejamento de Engenharia</h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 max-w-6xl">
            <button 
              onClick={() => {
                setBaseType('cc');
                setView('bases');
              }}
              title="Acessar Centro de Custos"
              className="group flex flex-col items-start p-6 bg-slate-50 border border-slate-200 rounded-2xl hover:border-accent-primary hover:bg-accent-primary/5 transition-all text-left shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-accent-primary mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <Database size={24} />
              </div>
              <h3 className="font-bold text-text-primary group-hover:text-accent-primary transition-colors">Centro de Custos</h3>
              <p className="text-xs text-text-muted mt-1">Configuração de centros de custos e serviços padrão.</p>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-accent-primary uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Acessar Centro de Custos <ChevronRight size={12} />
              </div>
            </button>

            <button 
              onClick={() => {
                setBaseType('budget');
                setView('bases');
              }}
              title="Acessar Orçamentos"
              className="group flex flex-col items-start p-6 bg-slate-50 border border-slate-200 rounded-2xl hover:border-accent-primary hover:bg-accent-primary/5 transition-all text-left shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-accent-primary mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <Calculator size={24} />
              </div>
              <h3 className="font-bold text-text-primary group-hover:text-accent-primary transition-colors">Orçamentos</h3>
              <p className="text-xs text-text-muted mt-1">Configuração de orçamentos e serviços padrão.</p>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-accent-primary uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Acessar Orçamentos <ChevronRight size={12} />
              </div>
            </button>

            <button 
              onClick={() => {
                setBaseType('schedule');
                setView('bases');
              }}
              title="Acessar Cronograma Físico"
              className="group flex flex-col items-start p-6 bg-slate-50 border border-slate-200 rounded-2xl hover:border-accent-primary hover:bg-accent-primary/5 transition-all text-left shadow-sm hover:shadow-md"
            >
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-accent-primary mb-4 shadow-sm group-hover:scale-110 transition-transform">
                <BarChart3 size={24} />
              </div>
              <h3 className="font-bold text-text-primary group-hover:text-accent-primary transition-colors">Cronograma Físico</h3>
              <p className="text-xs text-text-muted mt-1">Acompanhamento da evolução física das obras.</p>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-black text-accent-primary uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                Acessar Cronograma <ChevronRight size={12} />
              </div>
            </button>
          </div>

          <div className="mt-12 max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-display font-bold text-text-primary flex items-center gap-3">
                <div className="w-2 h-8 bg-accent-primary rounded-full" />
                Projetos Ativos
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {obras.length > 0 ? (
                (showAllDashboardObras ? obras : obras.slice(0, 4)).map(obra => {
                  const obraBases = bases.filter(b => b.obraId === obra.id);
                  return (
                    <button 
                      key={obra.id}
                      onClick={() => {
                        setBaseType('cc'); // Default to CC when jumping from project
                        setSelectedObraFilter(obra.id);
                        setView('bases');
                      }}
                      className="p-5 bg-white border border-slate-100 rounded-[24px] shadow-sm hover:shadow-md transition-all group text-left w-full"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-accent-primary transition-colors">
                          <HardHat size={20} />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          {obra.codigo}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-800 line-clamp-1 mb-1">{obra.nome}</h4>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        <Database size={10} /> {obraBases.length} Bases Vinculadas
                      </div>
                      <div className="mt-4 h-1.5 bg-slate-50 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-accent-primary" 
                          style={{ width: `${obra.progresso || 0}%` }}
                        />
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="col-span-full py-12 text-center bg-slate-50/50 rounded-[32px] border border-dashed border-slate-200">
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-widest">Aguardando carregamento de obras...</p>
                </div>
              )}
              {obras.length > 4 && (
                <button 
                  onClick={() => setShowAllDashboardObras(!showAllDashboardObras)}
                  className="col-span-full text-center py-2 text-[10px] font-black text-accent-primary uppercase tracking-[0.2em] hover:tracking-[0.3em] transition-all mt-2"
                >
                  {showAllDashboardObras ? 'Recolher Lista' : `Ver todas as ${obras.length} obras`}
                  {showAllDashboardObras ? <ChevronUp size={12} className="inline ml-1" /> : <ChevronRight size={12} className="inline ml-1" />}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {view === 'new-base-options' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
              <button 
                onClick={() => setView('bases')}
                className="p-2 hover:bg-slate-100 rounded-xl transition-all text-text-muted"
              >
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-2xl font-display font-bold text-text-primary">
                {baseType === 'cc' ? 'NOVO CENTRO DE CUSTOS' : 'NOVO ORÇAMENTO'}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <button 
                onClick={() => {
                  setComposerSourceBase(null);
                  setView('composer');
                }}
                className="group p-8 bg-slate-50 border border-slate-200 rounded-3xl hover:border-accent-primary hover:bg-accent-primary/5 transition-all text-center flex flex-col items-center gap-4"
              >
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-accent-primary shadow-sm group-hover:scale-110 transition-transform">
                  <Database size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-text-primary group-hover:text-accent-primary transition-colors uppercase tracking-wider">Selecionar Bases de Dados Existente</h3>
                  <p className="text-xs text-text-muted mt-2">Monte sua base a partir de itens já cadastrados em outras bases.</p>
                </div>
              </button>

              <button 
                onClick={() => {
                  const maxCode = bases.filter(b => b.type === baseType).reduce((max, b) => Math.max(max, parseInt(b.code) || 0), 0);
                  const nextCode = (maxCode + 1).toString().padStart(2, '0');
                  setIsAdding('base');
                  setNewData({ code: nextCode, name: '', description: '', type: baseType, obraId: '' });
                  setView('bases');
                }}
                className="group p-8 bg-slate-50 border border-slate-200 rounded-3xl hover:border-accent-primary hover:bg-accent-primary/5 transition-all text-center flex flex-col items-center gap-4"
              >
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-accent-primary shadow-sm group-hover:scale-110 transition-transform">
                  <Plus size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-text-primary group-hover:text-accent-primary transition-colors uppercase tracking-wider">Criar Nova Base</h3>
                  <p className="text-xs text-text-muted mt-2">Comece uma base do zero com uma estrutura vazia.</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {view === 'composer' && (
        <div className="space-y-6">
          {validationError && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold"
            >
              <AlertCircle size={18} />
              {validationError}
              <button 
                onClick={() => setValidationError(null)}
                className="ml-auto p-1 hover:bg-red-100 rounded-lg transition-all"
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
          <div className="sticky top-0 z-20 flex items-center justify-between bg-white/80 backdrop-blur-md p-6 rounded-b-2xl border-b border-slate-100 shadow-sm -mx-8 px-8">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => {
                  setView('bases');
                }}
                className="p-2 hover:bg-slate-50 rounded-xl transition-all text-slate-400 hover:text-accent-primary"
              >
                <ChevronLeft size={24} />
              </button>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-display font-bold text-text-primary">
                    {baseType === 'cc' ? 'NOVO CENTRO DE CUSTOS' : 'NOVO ORÇAMENTO'}
                  </h2>
                  {composerSourceBase && (
                    <button 
                      onClick={() => setComposerSourceBase(null)}
                      className="text-[10px] font-black text-accent-primary bg-accent-primary/10 px-2 py-1 rounded-full hover:bg-accent-primary hover:text-white transition-all uppercase tracking-widest"
                    >
                      Trocar Base
                    </button>
                  )}
                </div>
                <p className="text-xs text-text-muted">
                  {baseType === 'cc' ? 'Monte sua estrutura de Centro de Custos a partir de uma base existente' : 'Monte sua estrutura orçamentária a partir de uma base de Centro de Custos'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={composerSelectedObraId}
                onChange={(e) => setComposerSelectedObraId(e.target.value)}
                className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary/20 focus:border-accent-primary w-64"
              >
                <option value="">Vincular a uma Obra...</option>
                {obras.map(obra => (
                  <option key={obra.id} value={obra.id}>{obra.nome}</option>
                ))}
              </select>
              <input 
                type="text"
                placeholder={baseType === 'cc' ? "Nome do Novo Centro de Custos..." : "Nome do Novo Orçamento..."}
                value={composerNewBaseName || ''}
                onChange={(e) => setComposerNewBaseName(e.target.value)}
                className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary/20 focus:border-accent-primary w-64"
              />
              <button 
                onClick={async () => {
                  if (!composerNewBaseName.trim() || !composerSelectedObraId) {
                    setValidationError('É necessário informar o NOME DA BASE e Selecionar uma obra para vincular a base');
                    return;
                  }
                  
                  const exists = bases.some(b => b.name.trim().toLowerCase() === composerNewBaseName.trim().toLowerCase());
                  if (exists) {
                    setValidationError('Já existe uma Base com este nome. Por favor, escolha um nome diferente.');
                    return;
                  }

                  if (composerSelectedCCs.length === 0) {
                    setValidationError('Adicione pelo menos um Centro de Custo ao orçamento.');
                    return;
                  }
                  
                  setSavingBaseMessage(`A Base de Dados "${composerNewBaseName}", está sendo criada, por favor aguarde`);
                  
                  try {
                    const id = `${baseType}-${Date.now()}`;
                    const maxCode = bases.reduce((max, b) => Math.max(max, parseInt(b.code) || 0), 0);
                    const code = (maxCode + 1).toString().padStart(2, '0');
                    const newBase: PlanningBase = {
                      id,
                      code,
                      name: composerNewBaseName,
                      description: `${baseType === 'cc' ? 'Base de Centro de Custos' : 'Orçamento'} criado via Novo ${baseType === 'cc' ? 'Centro de Custos' : 'Orçamento'} a partir de ${composerSourceBase?.name || 'Início'}`,
                      type: baseType,
                      createdAt: new Date().toISOString(),
                      isDefault: false,
                      obraId: composerSelectedObraId
                    };
                    
                    await planningService.saveBase(newBase);
                    
                    // Link to Obra if selected
                    if (composerSelectedObraId) {
                      const obra = obras.find(o => o.id === composerSelectedObraId);
                      if (obra) {
                        await fetch(`/api/obras/${obra.id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ ...obra, planningBaseId: id })
                        });
                      }
                    }
                    
                    // Save selected CCs and their WorkStages
                    for (const cc of composerSelectedCCs) {
                      await planningService.saveCostCenter(id, cc);
                      const sourceWS = composerSelectedWS.filter(ws => ws.costCenterCode === cc.code);
                      for (const ws of sourceWS) {
                        await planningService.saveWorkStage(id, ws, baseType);
                      }
                    }
                    
                    fetchObras(); // Refresh linked obras
                    setView('bases');
                    setComposerNewBaseName('');
                    setComposerSelectedCCs([]);
                    setComposerSelectedWS([]);
                    setComposerAllWorkStages([]);
                    setComposerSourceBase(null);
                    setComposerSelectedObraId('');
                    setValidationError(null);
                  } catch (error) {
                    console.error('Error saving composed base:', error);
                  } finally {
                    setSavingBaseMessage(null);
                  }
                }}
                className={cn(
                  "px-6 py-2 bg-accent-primary text-white rounded-xl font-bold text-sm transition-all shadow-sm flex items-center gap-2",
                  savingBaseMessage ? "opacity-70 cursor-not-allowed" : "hover:bg-accent-primary/90"
                )}
                disabled={!!savingBaseMessage}
              >
                {savingBaseMessage ? (
                  <RefreshCw size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                Salvar {baseType === 'cc' ? 'Centro de Custos' : 'Orçamento'}
              </button>
            </div>
          </div>

          {!composerSourceBase ? (
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center">
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-accent-primary/10 text-accent-primary rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Database size={32} />
                </div>
                <h3 className="text-xl font-bold text-text-primary mb-2">Escolha a Base de Dados</h3>
                <p className="text-text-muted mb-8">Selecione uma base de referência para servir de base para sua nova estrutura.</p>
                <div className="grid gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {bases.map(base => (
                    <button
                      key={base.id}
                      onClick={async () => {
                        setComposerSourceBase(base);
                        const ccs = await planningService.getCostCenters(base.id);
                        const ws = await planningService.getWorkStages(base.id);
                        setComposerAvailableCCs(ccs);
                        setComposerAllWorkStages(ws);
                        setComposerSelectedCCs([]);
                        setComposerSelectedWS([]);
                      }}
                      className="p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:border-accent-primary hover:bg-accent-primary/5 transition-all text-left flex items-center justify-between group"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="font-bold text-text-primary group-hover:text-accent-primary transition-colors">{base.name}</div>
                          <span className={cn(
                            "text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase tracking-tighter",
                            base.type === 'cc' ? "bg-blue-100 text-blue-600" : "bg-amber-100 text-amber-600"
                          )}>
                            {base.type === 'cc' ? 'Centro de Custos' : 'Orçamento'}
                          </span>
                        </div>
                        <div className="text-xs text-text-muted">{base.description}</div>
                      </div>
                      <ChevronRight size={18} className="text-slate-300 group-hover:text-accent-primary transition-colors" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-300px)]">
              {/* Left Column: Available Items */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Database size={18} className="text-accent-primary" />
                    <h3 className="font-bold text-text-primary text-sm uppercase tracking-wider">Itens Disponíveis ({composerSourceBase.name})</h3>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input 
                      type="text"
                      placeholder="Buscar..."
                      value={composerSearchTerm || ''}
                      onChange={(e) => setComposerSearchTerm(e.target.value)}
                      className="pl-9 pr-4 py-1.5 bg-white border border-slate-200 rounded-full text-xs focus:outline-none focus:ring-2 focus:ring-accent-primary/20 w-48"
                    />
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                  {composerAvailableCCs
                    .filter(cc => cc.name.toLowerCase().includes(composerSearchTerm.toLowerCase()) || cc.code.includes(composerSearchTerm))
                    .map(cc => (
                      <ComposerTreeItem 
                        key={cc.code}
                        item={cc}
                        level={0}
                        onMove={handleComposerMove}
                        isSelected={(item: any) => {
                          if (!item.costCenterCode) return composerSelectedCCs.some(c => c.code === item.code);
                          return composerSelectedWS.some(w => w.code === item.code);
                        }}
                        allWS={composerAllWorkStages}
                        expandedItems={composerExpandedItems}
                        toggleExpand={(code: string) => setComposerExpandedItems(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code])}
                        direction="to-selected"
                      />
                    ))
                  }
                </div>
              </div>

              {/* Right Column: Selected Items */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {baseType === 'cc' ? <Database size={18} className="text-accent-primary" /> : <Calculator size={18} className="text-accent-primary" />}
                    <h3 className="font-bold text-text-primary text-sm uppercase tracking-wider">
                      Estrutura do {baseType === 'cc' ? 'Novo Centro de Custos' : 'Novo Orçamento'}
                    </h3>
                  </div>
                  <div className="text-[10px] font-black text-accent-primary bg-accent-primary/10 px-2 py-1 rounded-full">
                    {composerSelectedCCs.length} CCs | {composerSelectedWS.length} ETAPAS/SERV.
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                  {composerSelectedCCs.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8">
                      <div className="w-16 h-16 bg-slate-50 text-slate-300 rounded-2xl flex items-center justify-center mb-4">
                        <Plus size={32} />
                      </div>
                      <p className="text-sm text-text-muted">Clique na seta para adicionar itens aqui.</p>
                    </div>
                  ) : (
                    composerSelectedCCs.map(cc => (
                      <ComposerTreeItem 
                        key={cc.code}
                        item={cc}
                        level={0}
                        onMove={handleComposerMove}
                        isSelected={() => false}
                        allWS={composerSelectedWS}
                        expandedItems={composerExpandedItems}
                        toggleExpand={(code: string) => setComposerExpandedItems(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code])}
                        direction="from-selected"
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'bases' && (
        <div className="space-y-6">
          <div className="sticky top-0 z-20 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/80 backdrop-blur-md p-6 rounded-b-2xl border-b border-slate-100 shadow-sm -mx-8 px-8">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setView('main')}
                className="p-2 hover:bg-slate-100 rounded-xl transition-all text-text-muted"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="flex-1">
                <h1 className="text-2xl font-display font-bold text-text-primary flex items-center gap-3 uppercase">
                  {baseType === 'cc' ? <Database className="text-accent-primary" size={24} /> : 
                   baseType === 'budget' ? <Calculator className="text-accent-primary" size={24} /> :
                   <BarChart3 className="text-accent-primary" size={24} />}
                  {baseType === 'cc' ? 'Centro de Custos' : 
                   baseType === 'budget' ? 'Orçamentos' : 
                   'Cronograma Físico'}
                </h1>
              </div>
            </div>
            
            <div className="flex items-center gap-4 flex-1 justify-end">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={16} />
                <input 
                  type="text" 
                  placeholder="Buscar..."
                  value={baseSearchTerm || ''}
                  onChange={(e) => setBaseSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-full text-xs focus:outline-none focus:border-[#F59E0B] transition-all placeholder:text-[#94A3B8]"
                />
              </div>

              <AnimatePresence mode="wait">
                {selectedBases.length > 0 ? (
                  <motion.div 
                    key="bulk-actions-bases"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-2"
                  >
                    <button 
                      onClick={handleBulkCopyBases}
                      title={`Duplicar ${selectedBases.length} selecionados`}
                      className="p-2.5 rounded-full transition-all flex items-center justify-center border bg-white text-blue-600 border-blue-100 hover:bg-blue-50 hover:border-blue-200 shadow-sm"
                    >
                      <Copy size={18} />
                    </button>
                    <button 
                      onClick={handleBulkDeleteBases}
                      title={`Excluir ${selectedBases.length} selecionados`}
                      className="p-2.5 rounded-full transition-all flex items-center justify-center border bg-white text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200 shadow-sm"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button 
                      onClick={() => setSelectedBases([])}
                      className="p-2.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                      title="Limpar Seleção"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                ) : (
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <button 
                        onClick={() => setShowBaseReportMenu(!showBaseReportMenu)}
                        title="Relatórios e Exportação"
                        className="p-2.5 rounded-full transition-all flex items-center justify-center border bg-white text-slate-500 border-slate-200 hover:border-accent-primary hover:text-accent-primary"
                      >
                        <FileText size={18} />
                      </button>
                      
                      <AnimatePresence>
                        {showBaseReportMenu && (
                          <>
                            <div className="fixed inset-0 z-[100]" onClick={() => setShowBaseReportMenu(false)} />
                            <motion.div 
                              initial={{ opacity: 0, y: 10, scale: 0.95 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 10, scale: 0.95 }}
                              className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-[101] overflow-hidden"
                            >
                              <button className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors">
                                <FileDown size={16} className="text-red-500" />
                                Exportar PDF
                              </button>
                              <button className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors">
                                <FileSpreadsheet size={16} className="text-green-600" />
                                Exportar Excel
                              </button>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>

                    <button 
                      onClick={() => {
                        if (selectedBases.length === filteredBases.length) setSelectedBases([]);
                        else setSelectedBases(filteredBases.map(b => b.id));
                      }}
                      title={selectedBases.length === filteredBases.length && filteredBases.length > 0 ? "Desmarcar Todas" : "Selecionar Todas"}
                      className={cn(
                        "p-2.5 rounded-full transition-all flex items-center justify-center border",
                        selectedBases.length === filteredBases.length && filteredBases.length > 0
                          ? "bg-accent-primary text-white border-accent-primary shadow-lg shadow-accent-primary/20"
                          : "bg-white text-slate-500 border-slate-200 hover:border-accent-primary hover:text-accent-primary"
                      )}
                    >
                      {selectedBases.length === filteredBases.length && filteredBases.length > 0 ? <CheckSquare size={18} /> : <Square size={18} />}
                    </button>
                  </div>
                )}
              </AnimatePresence>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <button 
                    onClick={() => setShowBaseSortMenu(!showBaseSortMenu)}
                    className="p-2.5 bg-white border border-slate-200 rounded-full text-slate-500 hover:text-accent-primary hover:border-accent-primary transition-all flex items-center justify-center shadow-sm"
                    title="Ordenar Bases"
                  >
                    <List size={18} />
                  </button>

                  <AnimatePresence>
                    {showBaseSortMenu && (
                      <>
                        <div className="fixed inset-0 z-[100]" onClick={() => setShowBaseSortMenu(false)} />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-[101] overflow-hidden"
                        >
                          <div className="px-4 py-2 border-b border-slate-50">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Ordenar por</span>
                          </div>
                          {[
                            { id: 'code', label: 'Código', icon: Database },
                            { id: 'name', label: 'Nome', icon: FileText },
                            { id: 'createdAt', label: 'Data de Criação', icon: Clock }
                          ].map((option) => (
                            <button 
                              key={option.id}
                              onClick={() => {
                                setBaseSortBy(option.id as any);
                                setShowBaseSortMenu(false);
                              }}
                              className={cn(
                                "w-full px-4 py-2.5 text-left text-xs font-bold flex items-center justify-between transition-colors",
                                baseSortBy === option.id ? "bg-accent-primary/5 text-accent-primary" : "text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <option.icon size={14} />
                                {option.label}
                              </div>
                              {baseSortBy === option.id && <div className="w-1.5 h-1.5 bg-accent-primary rounded-full" />}
                            </button>
                          ))}
                          <div className="border-t border-slate-50 mt-1 pt-1">
                            <button 
                              onClick={() => {
                                setBaseSortOrder(baseSortOrder === 'asc' ? 'desc' : 'asc');
                                setShowBaseSortMenu(false);
                              }}
                              className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                            >
                              {baseSortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              {baseSortOrder === 'asc' ? 'Crescente' : 'Decrescente'}
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>

                <div className="relative">
                  <button 
                    onClick={() => setShowBaseFilterTypeMenu(!showBaseFilterTypeMenu)}
                    className={cn(
                      "p-2.5 border rounded-full transition-all flex items-center justify-center shadow-sm",
                      baseFilterType !== 'all' 
                        ? "bg-accent-primary/10 text-accent-primary border-accent-primary/20" 
                        : "bg-white text-slate-500 border-slate-200 hover:border-accent-primary hover:text-accent-primary"
                    )}
                    title="Filtrar por Tipo de Base"
                  >
                    <AlertCircle size={18} />
                  </button>

                  <AnimatePresence>
                    {showBaseFilterTypeMenu && (
                      <>
                        <div className="fixed inset-0 z-[100]" onClick={() => setShowBaseFilterTypeMenu(false)} />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-[101] overflow-hidden"
                        >
                          <div className="px-4 py-2 border-b border-slate-50">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Filtrar por Tipo</span>
                          </div>
                          {[
                            { id: 'all', label: 'Todas as Bases', icon: Database },
                            { id: 'default', label: 'Bases Padrão', icon: CheckSquare },
                            { id: 'custom', label: 'Personalizadas', icon: Edit2 }
                          ].map((option) => (
                            <button 
                              key={option.id}
                              onClick={() => {
                                setBaseFilterType(option.id as any);
                                setShowBaseFilterTypeMenu(false);
                              }}
                              className={cn(
                                "w-full px-4 py-2.5 text-left text-xs font-bold flex items-center justify-between transition-colors",
                                baseFilterType === option.id ? "bg-accent-primary/5 text-accent-primary" : "text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <option.icon size={14} />
                                {option.label}
                              </div>
                              {baseFilterType === option.id && <CheckSquare size={14} className="text-accent-primary" />}
                            </button>
                          ))}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="flex items-center gap-2 px-2 border-l border-slate-100">
                <div className="relative">
                  <button 
                    onClick={() => setShowObrasFilterMenu(!showObrasFilterMenu)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all relative group shadow-sm border",
                      selectedObraFilter 
                        ? "bg-accent-primary/10 text-accent-primary border-accent-primary/20" 
                        : "bg-white text-[#64748B] border-slate-200 hover:text-[#F59E0B] hover:border-[#F59E0B]/30 hover:bg-[#F59E0B]/5"
                    )}
                    title="Filtrar por Obra"
                  >
                    <HardHat size={16} />
                    <span className="text-[10px] font-black uppercase tracking-widest truncate max-w-[150px]">
                      {selectedObraFilter 
                        ? obras.find(o => o.id === selectedObraFilter)?.nome 
                        : "Filtrar por Obra"}
                    </span>
                    <ChevronDown size={14} className={cn("transition-transform", showObrasFilterMenu && "rotate-180")} />
                    {selectedObraFilter && (
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-accent-primary rounded-full border border-white shadow-sm" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showObrasFilterMenu && (
                      <>
                        <div className="fixed inset-0 z-[100]" onClick={() => setShowObrasFilterMenu(false)} />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-[101] overflow-hidden"
                        >
                          <div className="px-4 py-2 border-b border-slate-50 mb-1">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selecionar Obra</p>
                              {selectedObraFilter && (
                                <button 
                                  onClick={() => {
                                    setSelectedObraFilter(null);
                                    setShowObrasFilterMenu(false);
                                  }}
                                  className="text-[9px] font-black text-red-500 hover:underline cursor-pointer uppercase tracking-widest"
                                >
                                  Limpar
                                </button>
                              )}
                            </div>
                            <div className="relative">
                              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                              <input 
                                type="text"
                                placeholder="Buscar obra..."
                                value={obraFilterSearchTerm}
                                onChange={(e) => setObraFilterSearchTerm(e.target.value)}
                                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-xs font-medium focus:outline-none focus:border-accent-primary/30 transition-all placeholder:text-slate-300"
                              />
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              setSelectedObraFilter(null);
                              setShowObrasFilterMenu(false);
                            }}
                            className={cn(
                              "w-full px-4 py-2.5 text-left text-xs font-bold flex items-center justify-between transition-colors",
                              !selectedObraFilter ? "text-accent-primary bg-accent-primary/5" : "text-slate-600 hover:bg-slate-50"
                            )}
                          >
                            Todas as Obras
                            {!selectedObraFilter && <CheckSquare size={14} />}
                          </button>
                          <div className="max-h-64 overflow-y-auto scrollbar-thin">
                            {obras
                              .filter(obra => obra.nome.toLowerCase().includes(obraFilterSearchTerm.toLowerCase()))
                              .map(obra => (
                                <button 
                                  key={obra.id}
                                  onClick={() => {
                                    setSelectedObraFilter(obra.id);
                                    setShowObrasFilterMenu(false);
                                  }}
                                  className={cn(
                                    "w-full px-4 py-2.5 text-left text-xs font-bold flex items-center justify-between transition-colors",
                                    selectedObraFilter === obra.id ? "text-accent-primary bg-accent-primary/5" : "text-slate-600 hover:bg-slate-50"
                                  )}
                                >
                                  {obra.nome}
                                  {selectedObraFilter === obra.id && <CheckSquare size={14} />}
                                </button>
                              ))}
                            {obras.filter(obra => obra.nome.toLowerCase().includes(obraFilterSearchTerm.toLowerCase())).length === 0 && (
                              <div className="px-4 py-6 text-center">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nenhuma obra encontrada</p>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  title="Importar Excel (.xlsx)"
                  disabled={isImporting}
                  className="p-1.5 text-[#64748B] hover:text-green-600 hover:bg-green-50 rounded-lg transition-all disabled:opacity-50"
                >
                  {isImporting ? <RefreshCw size={18} className="animate-spin" /> : <Upload size={18} />}
                </button>
                <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImportExcel}
                  accept=".xlsx, .xls"
                  className="hidden"
                />
                <button 
                  onClick={handleToggleAll}
                  title={expandedCC.length === costCenters.length ? "Ocultar Todos" : "Expandir Todos"}
                  className="p-1.5 text-[#64748B] hover:text-[#F59E0B] hover:bg-[#F59E0B]/5 rounded-lg transition-all"
                >
                  {expandedCC.length === costCenters.length ? <ChevronsDownUp size={18} /> : <ChevronsUpDown size={18} />}
                </button>
                {baseType !== 'cc' && (
                  <>
                    <button 
                      onClick={handleRedistributeCC}
                      title="Ajustar Percentuais"
                      className="p-1.5 text-[#64748B] hover:text-[#F59E0B] hover:bg-[#F59E0B]/5 rounded-lg transition-all"
                    >
                      <Scale size={18} />
                    </button>
                    <button 
                      onClick={handleRedistributeCCByWS}
                      title="Ajustar Percentuais por Etapa"
                      className="p-1.5 text-[#64748B] hover:text-[#F59E0B] hover:bg-[#F59E0B]/5 rounded-lg transition-all"
                    >
                      <BarChart3 size={18} />
                    </button>
                  </>
                )}
                
                <div className="relative">
                  <button 
                    onClick={() => setShowCcFilterMenu(!showCcFilterMenu)}
                    className={cn(
                      "p-1.5 rounded-lg transition-all relative",
                      ccFilterType !== 'all' 
                        ? "bg-amber-100 text-amber-600 shadow-sm" 
                        : "text-[#64748B] hover:text-amber-600 hover:bg-amber-50"
                    )}
                    title="Filtrar Centros de Custo"
                  >
                    <Filter size={18} />
                    {inconsistentCCs.length > 0 && ccFilterType === 'all' && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full border border-white animate-pulse" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showCcFilterMenu && (
                      <>
                        <div className="fixed inset-0 z-[100]" onClick={() => setShowCcFilterMenu(false)} />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-[101] overflow-hidden"
                        >
                          <div className="px-4 py-2 border-b border-slate-50">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Filtrar por</span>
                          </div>
                          {[
                            { id: 'all', label: 'Todos os Itens', icon: LayoutGrid },
                            { id: 'inconsistent', label: 'Inconsistentes', icon: AlertCircle, color: 'text-red-500' },
                            { id: 'with_ws', label: 'Com Etapas', icon: CheckSquare },
                            { id: 'without_ws', label: 'Sem Etapas', icon: Square }
                          ].map((option) => (
                            <button 
                              key={option.id}
                              onClick={() => {
                                setCcFilterType(option.id as any);
                                setShowCcFilterMenu(false);
                              }}
                              className={cn(
                                "w-full px-4 py-2.5 text-left text-xs font-bold flex items-center justify-between transition-colors",
                                ccFilterType === option.id ? "bg-accent-primary/5 text-accent-primary" : "text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <option.icon size={14} className={option.color} />
                                {option.label}
                                {option.id === 'inconsistent' && inconsistentCCs.length > 0 && (
                                  <span className="text-[10px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded-full">{inconsistentCCs.length}</span>
                                )}
                              </div>
                              {ccFilterType === option.id && <CheckSquare size={14} className="text-accent-primary" />}
                            </button>
                          ))}
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {baseType !== 'cc' && (
                  <button 
                    onClick={() => setShowGlobalDistributeModal(true)}
                    className="p-1.5 text-[#64748B] hover:text-[#F59E0B] hover:bg-[#F59E0B]/5 rounded-lg transition-all"
                    title="Distribuir Datas Globalmente"
                  >
                    <Calendar size={18} />
                  </button>
                )}
              </div>

              <div className="flex items-center p-1 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                <button 
                  onClick={() => setDisplayMode('list')}
                  className={cn("p-2 rounded-lg transition-all", displayMode === 'list' ? "bg-white shadow-sm text-[#F59E0B]" : "text-[#94A3B8] hover:text-[#64748B]")}
                  title="Visualização em Lista"
                >
                  <List size={18} />
                </button>
                <button 
                  onClick={() => setDisplayMode('table')}
                  className={cn("p-2 rounded-lg transition-all", displayMode === 'table' ? "bg-white shadow-sm text-[#F59E0B]" : "text-[#94A3B8] hover:text-[#64748B]")}
                  title="Visualização em Tabela"
                >
                  <Table size={18} />
                </button>
                <button 
                  onClick={() => setDisplayMode('grid')}
                  className={cn("p-2 rounded-lg transition-all", displayMode === 'grid' ? "bg-white shadow-sm text-[#F59E0B]" : "text-[#94A3B8] hover:text-[#64748B]")}
                  title="Visualização em Grade"
                >
                  <LayoutGrid size={18} />
                </button>
                <button 
                  onClick={() => setDisplayMode('kanban')}
                  className={cn("p-2 rounded-lg transition-all", displayMode === 'kanban' ? "bg-white shadow-sm text-[#F59E0B]" : "text-[#94A3B8] hover:text-[#64748B]")}
                  title="Visualização Kanban"
                >
                  <Columns size={18} />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {baseType === 'schedule' && (
                  <div className="flex items-center gap-3 px-4 py-2 bg-green-50 border border-green-100 rounded-xl">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-green-600 uppercase tracking-widest">Evolução Global</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-green-200 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-green-500 transition-all duration-500" 
                            style={{ width: `${projectTotalExecuted}%` }}
                          />
                        </div>
                        <span className="text-xs font-black text-green-700">{formatNumber(projectTotalExecuted)}%</span>
                      </div>
                    </div>
                  </div>
                )}

                {baseType === 'budget' && (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={handleCreateStandardBudgetBase}
                      title="Criar Base de Dados Padrão"
                      className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:border-accent-primary hover:text-accent-primary transition-all shadow-sm active:scale-95"
                    >
                      <Database size={18} />
                    </button>
                    <button 
                      onClick={() => setView('new-base-options')}
                      title="Criar Novo Orçamento"
                      className="p-2.5 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-all shadow-lg shadow-accent-primary/20 active:scale-95"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                )}

                {baseType !== 'budget' && (
                  <button 
                    onClick={() => setView('new-base-options')}
                    title="Criar Nova Base de Dados"
                    className="p-2.5 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-all shadow-lg shadow-accent-primary/20 active:scale-95"
                  >
                    <Plus size={20} />
                  </button>
                )}

                <button 
                  onClick={() => setRestoreConfirm(true)}
                  title="Restaurar Base Padrão"
                  className="p-2.5 text-text-muted hover:text-accent-primary hover:bg-slate-50 rounded-xl transition-all border border-slate-200 shadow-sm"
                >
                  <RefreshCw size={20} />
                </button>
              </div>
            </div>
          </div>

          {filteredBases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center text-slate-300 mb-4">
                <Database size={32} />
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-2">Nenhuma base encontrada</h3>
              <p className="text-sm text-slate-500 mb-8 max-w-xs text-center">
                Você ainda não possui bases de {baseType === 'cc' ? 'centro de custos' : 'orçamento'}. 
                {baseType === 'budget' && ' Comece criando a base padrão do sistema.'}
              </p>
              {baseType === 'budget' && (
                <button 
                  onClick={handleCreateStandardBudgetBase}
                  title="Criar Base Padrão do Sistema"
                  className="p-4 bg-accent-primary text-white rounded-2xl hover:bg-accent-secondary transition-all shadow-xl shadow-accent-primary/20 active:scale-95"
                >
                  <Plus size={32} />
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <>
                {/* COLUNA BASES PADRÃO */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500" />
                      BASES PADRÃO
                    </h3>
                    <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                      {filteredBases.filter(b => b.isDefault).length}
                    </span>
                  </div>
                  <div className={cn(
                    "grid gap-4",
                    displayMode === 'grid' ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
                  )}>
                    {filteredBases.filter(b => b.isDefault).map(base => (
                      <BaseCard 
                        key={base.id} 
                        base={base} 
                        mode={displayMode === 'kanban' ? 'kanban' : (displayMode as any)} 
                        selectedBases={selectedBases}
                        setSelectedBases={setSelectedBases}
                        handleCopyBase={handleCopyBase}
                        handleEdit={handleEdit}
                        handleDelete={handleDelete}
                        setSelectedBase={setSelectedBase}
                        setView={setView}
                      />
                    ))}
                  </div>
                </div>

                {/* COLUNA BASES PERSONALIZADAS */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-slate-400" />
                      BASES PERSONALIZADAS
                    </h3>
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {filteredBases.filter(b => !b.isDefault).length}
                    </span>
                  </div>
                  <div className={cn(
                    "grid gap-4",
                    displayMode === 'grid' ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
                  )}>
                    {filteredBases.filter(b => !b.isDefault).map(base => (
                      <BaseCard 
                        key={base.id} 
                        base={base} 
                        mode={displayMode === 'kanban' ? 'kanban' : (displayMode as any)} 
                        selectedBases={selectedBases}
                        setSelectedBases={setSelectedBases}
                        handleCopyBase={handleCopyBase}
                        handleEdit={handleEdit}
                        handleDelete={handleDelete}
                        setSelectedBase={setSelectedBase}
                        setView={setView}
                      />
                    ))}
                  </div>
                </div>
              </>
            </div>
          )}
        </div>
      )}

      {view === 'database' && (
        <div className="space-y-6">
          {validationError && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold"
            >
              <AlertCircle size={18} />
              {validationError}
              <button 
                onClick={() => setValidationError(null)}
                className="ml-auto p-1 hover:bg-red-100 rounded-lg transition-all"
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
          {/* Header */}
          <div className="sticky top-0 z-[40] flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border-b border-slate-200 shadow-md -mx-8 px-8 py-5 transition-all">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setView('bases')}
                title="Voltar para Bases"
                className="p-2 hover:bg-slate-100 rounded-xl transition-all text-text-muted"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="flex items-center gap-3">
                <Database className="text-accent-primary shrink-0" size={24} />
                <div className="flex flex-col">
                  <input 
                    type="text"
                    value={selectedBase?.name || ''}
                    onChange={(e) => setSelectedBase(prev => prev ? { ...prev, name: e.target.value } : null)}
                    disabled={selectedBase?.isDefault}
                    className={cn(
                      "text-xl font-display font-bold text-text-primary bg-transparent border-none focus:ring-0 p-0 w-64 h-7",
                      selectedBase?.isDefault && "opacity-70 cursor-not-allowed"
                    )}
                    placeholder="Nome da Base..."
                  />
                  <select
                    value={selectedBase?.obraId || ''}
                    onChange={(e) => setSelectedBase(prev => prev ? { ...prev, obraId: e.target.value } : null)}
                    disabled={selectedBase?.isDefault}
                    className={cn(
                      "text-[10px] font-black uppercase tracking-widest text-accent-primary bg-transparent border-none focus:ring-0 p-0 h-4",
                      selectedBase?.isDefault ? "opacity-70 cursor-not-allowed" : "cursor-pointer"
                    )}
                  >
                    <option value="">Vincular a uma Obra...</option>
                    {obras.map(obra => (
                      <option key={obra.id} value={obra.id}>{obra.nome}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-6 w-full">
              {!selectedBase?.hideMetrics && (
                <div className="flex items-center gap-3 px-5 py-2.5 bg-[#F0F7FF]/50 border border-[#E0E7FF] rounded-2xl shrink-0">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">{baseType === 'cc' ? 'Total CC:' : 'Total Orç.:'}</span>
                      {baseType !== 'cc' && (
                        <div className="flex flex-col items-end">
                          <span className={cn(
                            "text-lg font-bold leading-none",
                            Math.abs(totalCCPercentage - 100) < 0.01 ? "text-[#10B981]" : "text-[#F59E0B]"
                          )}>
                            {formatNumber(totalCCPercentage)}%
                          </span>
                          <span className="text-[10px] font-black text-blue-600 tracking-tight mt-0.5">
                            {projectTotalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                          </span>
                        </div>
                      )}
                    </div>
                    <span className={cn(
                      "text-[8px] font-bold uppercase tracking-tighter",
                      allWSValid ? "text-[#10B981]" : "text-[#F59E0B]"
                    )}>
                      Etapas: {allWSValid ? "OK" : "Inconsistente"}
                    </span>
                  </div>
                </div>
              )}

                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]" size={16} />
                  <input 
                    type="text" 
                    placeholder="Buscar etapas..."
                    value={searchTerm || ''}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-full text-xs focus:outline-none focus:border-[#F59E0B] transition-all placeholder:text-[#94A3B8]"
                  />
                </div>

                <div className="relative">
                  <button 
                    onClick={() => setShowSortMenu(!showSortMenu)}
                    className="p-2.5 bg-white border border-slate-200 rounded-full text-slate-500 hover:text-accent-primary hover:border-accent-primary transition-all flex items-center justify-center"
                    title="Ordenar por..."
                  >
                    <List size={18} />
                  </button>

                  <AnimatePresence>
                    {showSortMenu && (
                      <>
                        <div className="fixed inset-0 z-[100]" onClick={() => setShowSortMenu(false)} />
                        <motion.div 
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-[101] overflow-hidden"
                        >
                          <div className="px-4 py-2 border-b border-slate-50">
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Ordenar por</span>
                          </div>
                          {[
                            { id: 'code', label: 'Código', icon: Database },
                            { id: 'name', label: 'Nome', icon: FileText },
                            { id: 'createdAt', label: 'Data de Criação', icon: Clock }
                          ].map((option) => (
                            <button 
                              key={option.id}
                              onClick={() => {
                                setSortBy(option.id as any);
                                setShowSortMenu(false);
                              }}
                              className={cn(
                                "w-full px-4 py-2.5 text-left text-xs font-bold flex items-center justify-between transition-colors",
                                sortBy === option.id ? "bg-accent-primary/5 text-accent-primary" : "text-slate-600 hover:bg-slate-50"
                              )}
                            >
                              <div className="flex items-center gap-3">
                                <option.icon size={14} />
                                {option.label}
                              </div>
                              {sortBy === option.id && <div className="w-1.5 h-1.5 bg-accent-primary rounded-full" />}
                            </button>
                          ))}
                          <div className="border-t border-slate-50 mt-1 pt-1">
                            <button 
                              onClick={() => {
                                setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                                setShowSortMenu(false);
                              }}
                              className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                            >
                              {sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              {sortOrder === 'asc' ? 'Crescente' : 'Decrescente'}
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
                
                <AnimatePresence mode="wait">
                  {selectedCC.length > 0 ? (
                    <motion.div 
                      key="bulk-actions"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center gap-2"
                    >
                      <button 
                        onClick={handleBulkCopyCC}
                        title={`Duplicar ${selectedCC.length} selecionados`}
                        className="p-2.5 rounded-full transition-all flex items-center justify-center border bg-white text-blue-600 border-blue-100 hover:bg-blue-50 hover:border-blue-200 shadow-sm"
                      >
                        <Copy size={18} />
                      </button>
                      <button 
                        onClick={handleBulkDeleteCC}
                        title={`Excluir ${selectedCC.length} selecionados`}
                        className="p-2.5 rounded-full transition-all flex items-center justify-center border bg-white text-red-600 border-red-100 hover:bg-red-50 hover:border-red-200 shadow-sm"
                      >
                        <Trash2 size={18} />
                      </button>
                      <button 
                        onClick={() => setSelectedCC([])}
                        className="p-2.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                        title="Limpar Seleção"
                      >
                        <X size={16} />
                      </button>
                    </motion.div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <button 
                          onClick={() => setShowReportMenu(!showReportMenu)}
                          title="Relatórios e Exportação"
                          className="p-2.5 rounded-full transition-all flex items-center justify-center border bg-white text-slate-500 border-slate-200 hover:border-accent-primary hover:text-accent-primary"
                        >
                          <FileText size={18} />
                        </button>
                        
                        <AnimatePresence>
                          {showReportMenu && (
                            <>
                              <div className="fixed inset-0 z-[100]" onClick={() => setShowReportMenu(false)} />
                              <motion.div 
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                className="absolute right-0 top-full mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-[101] overflow-hidden"
                              >
                                <button 
                                  onClick={() => {
                                    generatePDF(selectedBase?.name || '', costCenters, workStages);
                                    setShowReportMenu(false);
                                  }}
                                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                >
                                  <FileDown size={16} className="text-red-500" />
                                  Exportar PDF
                                </button>
                                <button 
                                  onClick={() => {
                                    generateXLSX(selectedBase?.name || '', costCenters, workStages);
                                    setShowReportMenu(false);
                                  }}
                                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                >
                                  <FileSpreadsheet size={16} className="text-green-600" />
                                  Exportar Excel
                                </button>
                                <button 
                                  onClick={async () => {
                                    await generateDOCX(selectedBase?.name || '', costCenters, workStages);
                                    setShowReportMenu(false);
                                  }}
                                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                >
                                  <FileIcon size={16} className="text-blue-600" />
                                  Exportar Word
                                </button>
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>

                      <motion.button 
                        key="select-all"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        onClick={handleSelectAll}
                        title={selectedCC.length === filteredCC.length && filteredCC.length > 0 ? "Desmarcar Todas" : "Selecionar Todas"}
                        className={cn(
                          "p-2.5 rounded-full transition-all flex items-center justify-center border",
                          selectedCC.length === filteredCC.length && filteredCC.length > 0
                            ? "bg-accent-primary text-white border-accent-primary shadow-lg shadow-accent-primary/20"
                            : "bg-white text-slate-500 border-slate-200 hover:border-accent-primary hover:text-accent-primary"
                        )}
                      >
                        {selectedCC.length === filteredCC.length && filteredCC.length > 0 ? <CheckSquare size={18} /> : <Square size={18} />}
                      </motion.button>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-2 px-2 border-l border-slate-100">
                <button 
                  type="button"
                  onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleToggleAll(); }}
                  title={expandedCC.length === costCenters.length ? "Ocultar Todos" : "Expandir Todos"}
                  className="p-1.5 text-[#64748B] hover:text-[#F59E0B] hover:bg-[#F59E0B]/5 rounded-lg transition-all"
                >
                  {expandedCC.length === costCenters.length ? <ChevronsDownUp size={18} /> : <ChevronsUpDown size={18} />}
                </button>
                <button 
                  onClick={() => {
                    if (window.confirm('Deseja ajustar automaticamente a sequência de todos os códigos? Isso irá renomear todos os itens seguindo a ordem numérica correta.')) {
                      // Apply natural sort to current cost centers BEFORE re-sequencing them
                      const orderedCCs = [...costCenters].sort((a, b) => 
                        a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' })
                      );
                      handleReorderCC(orderedCCs);
                    }
                  }}
                  title="Ajustar Sequência de Códigos"
                  className="p-1.5 text-[#64748B] hover:text-accent-primary hover:bg-accent-primary/5 rounded-lg transition-all"
                >
                  <ListOrdered size={18} />
                </button>
                {!selectedBase?.hideMetrics && (
                  <>
                    <button 
                      onClick={handleRedistributeCC}
                      title="Ajustar Percentuais"
                      className="p-1.5 text-[#64748B] hover:text-[#F59E0B] hover:bg-[#F59E0B]/5 rounded-lg transition-all"
                    >
                      <Scale size={18} />
                    </button>
                    <button 
                      onClick={handleRedistributeCCByWS}
                      title="Ajustar Percentuais por Etapa"
                      className="p-1.5 text-[#64748B] hover:text-[#F59E0B] hover:bg-[#F59E0B]/5 rounded-lg transition-all"
                    >
                      <BarChart3 size={18} />
                    </button>
                  </>
                )}
                <button 
                  onClick={() => setShowOnlyInconsistent(!showOnlyInconsistent)}
                  title={showOnlyInconsistent ? "Mostrar Todos" : "Filtrar Inconsistentes"}
                  className={cn(
                    "p-1.5 rounded-lg transition-all relative",
                    showOnlyInconsistent 
                      ? "bg-amber-100 text-amber-600 shadow-sm" 
                      : "text-[#64748B] hover:text-amber-600 hover:bg-amber-50"
                  )}
                >
                  <AlertCircle size={18} />
                  {inconsistentCCs.length > 0 && !showOnlyInconsistent && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-red-500 rounded-full border border-white animate-pulse" />
                  )}
                </button>
                {!selectedBase?.hideMetrics && baseType !== 'cc' && (
                  <button 
                    onClick={() => setShowGlobalDistributeModal(true)}
                    className="p-1.5 text-[#64748B] hover:text-[#F59E0B] hover:bg-[#F59E0B]/5 rounded-lg transition-all"
                    title="Distribuir Datas Globalmente"
                  >
                    <Calendar size={18} />
                  </button>
                )}
              </div>
              <div className="flex items-center p-1 bg-slate-50 border border-slate-200 rounded-2xl shadow-sm">
                {[
                  { id: 'list', label: 'Lista', icon: List },
                  { id: 'table', label: 'Tabela', icon: Table },
                  { id: 'grid', label: 'Grade', icon: LayoutGrid },
                  { id: 'kanban', label: 'Kanban', icon: Columns },
                  ...(baseType === 'schedule' ? [{ id: 'gantt', label: 'Gantt', icon: Clock }] : [])
                ].map((mode) => (
                  <button 
                    key={mode.id}
                    onClick={() => setDisplayMode(mode.id as any)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-xl transition-all font-black text-[10px] uppercase tracking-wider",
                      displayMode === mode.id 
                        ? "bg-white shadow-sm text-accent-primary border border-slate-100" 
                        : "text-slate-400 hover:text-slate-600 hover:bg-slate-100/50"
                    )}
                  >
                    <mode.icon size={14} />
                    <span className={cn(displayMode !== mode.id && "hidden")}>{mode.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {!selectedBase?.isDefault && (
                  <button 
                    onClick={() => {
                      const maxCode = costCenters.reduce((max, cc) => Math.max(max, parseInt(cc.code) || 0), 0);
                      const nextCode = (maxCode + 1).toString().padStart(2, '0');
                      const newCount = costCenters.length + 1;
                      const autoPct = Number((100 / newCount).toFixed(2));
                      
                      setIsAdding('cc');
                      setNewData({ code: nextCode, name: '', unit: '', percentage: autoPct });
                    }}
                    title="Adicionar Centro de Custo"
                    className="p-3 bg-[#F59E0B] text-white rounded-xl hover:bg-[#D97706] transition-all shadow-lg shadow-[#F59E0B]/20"
                  >
                    <Plus size={24} />
                  </button>
                )}

                {!selectedBase?.isDefault ? (
                  <button 
                    disabled={!isCCValid}
                    onClick={async () => {
                      if (selectedBase) {
                        if (!selectedBase.name?.trim() || !selectedBase.obraId) {
                          setValidationError('É necessário informar o NOME DA BASE e Selecionar uma obra para vincular a base');
                          return;
                        }
                        try {
                          // Re-sequence all CCs before saving the base to ensure data integrity
                          await handleReorderCC(costCenters);
                          
                          await planningService.updateBase(selectedBase.id, { 
                            name: selectedBase.name,
                            obraId: selectedBase.obraId,
                            createdAt: selectedBase.createdAt || new Date().toISOString() 
                          });

                          // Update Obra link if changed
                          if (selectedBase.obraId) {
                            // Clear old link if it exists and is different
                            const oldObra = obras.find(o => o.planningBaseId === selectedBase.id);
                            if (oldObra && oldObra.id !== selectedBase.obraId) {
                              await fetch(`/api/obras/${oldObra.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ ...oldObra, planningBaseId: null })
                              });
                            }

                            const obra = obras.find(o => o.id === selectedBase.obraId);
                            if (obra) {
                              await fetch(`/api/obras/${obra.id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ ...obra, planningBaseId: selectedBase.id })
                              });
                            }
                          }

                          setView('bases');
                        } catch (error) {
                          console.error('Error saving base:', error);
                          alert('Erro ao salvar base de dados.');
                        }
                      }
                    }}
                    title="Salvar Alterações"
                    className={cn(
                      "p-3 rounded-xl transition-all shadow-lg",
                      isCCValid 
                        ? "bg-[#10B981] text-white hover:bg-[#059669] shadow-[#10B981]/20" 
                        : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                    )}
                  >
                    <Save size={24} />
                  </button>
                ) : (
                  <div className="flex items-center gap-2 px-6 py-3 bg-blue-50 text-blue-600 rounded-xl text-sm font-bold border border-blue-100 shadow-sm">
                    <Database size={20} />
                    BASE NATIVA (LEITURA)
                  </div>
                )}
              </div>
            </div>

          {/* Removed warning banner as requested */}
          {/* Database Content */}
          <div className="space-y-6">
            {displayMode === 'table' ? (
              <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1000px]">
                  <thead className="bg-[#F8FAFC] border-b border-slate-100">
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <th className="py-4 pl-6 w-16 text-center">#</th>
                      <th className="py-4 w-28">CÓDIGO</th>
                      <th className="py-4 min-w-[300px]">NOME / ETAPAS / SERVIÇOS</th>
                      <th className="py-4 w-20 text-center">UNIDADE</th>
                      <th className="py-4 w-12 text-center">AÇÕES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCC.map((cc, ccIdx) => (
                      <CostCenterItem 
                        key={cc.code}
                        cc={cc}
                        baseId={selectedBase?.id || ''}
                        bdi={selectedBase?.bdi || 0}
                        index={ccIdx}
                        totalItems={filteredCC.length}
                        workStages={workStages}
                        expandedCC={expandedCC}
                        toggleCC={toggleCC}
                        isEditing={isEditing}
                        editData={editData}
                        handleSave={handleSave}
                        setIsEditing={setIsEditing}
                        handleEdit={handleEdit}
                        handleDelete={handleDelete}
                        handleReorderWS={handleReorderWS}
                        handleRedistributeWS={handleRedistributeWS}
                        isAdding={isAdding}
                        newData={newData}
                        setIsAdding={setIsAdding}
                        setNewData={setNewData}
                        onMove={(dir) => handleMoveCC(ccIdx, dir)}
                        onMoveWS={handleMoveWS}
                        isSearching={!!searchTerm}
                        displayMode={displayMode}
                        baseType={baseType}
                        handleCopyCC={handleCopyCC}
                        handleCopyWS={handleCopyWS}
                        projectTotalValue={projectTotalValue}
                        projectTotalDays={projectTotalDays}
                        isSelected={selectedCC.includes(cc.code)}
                        onSelect={toggleSelectCC}
                        selectedWS={selectedWS}
                        onSelectWS={toggleSelectWS}
                        hideMetrics={selectedBase?.hideMetrics}
                        view={view}
                        setView={setView}
                        isDefault={selectedBase?.isDefault}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            ) : displayMode === 'list' ? (
              <div className="space-y-2">
                {filteredCC.map((cc, ccIdx) => (
                  <CostCenterItem 
                    key={cc.code}
                    cc={cc}
                    baseId={selectedBase?.id || ''}
                    bdi={selectedBase?.bdi || 0}
                    index={ccIdx}
                    totalItems={filteredCC.length}
                    workStages={workStages}
                    expandedCC={expandedCC}
                    toggleCC={toggleCC}
                    isEditing={isEditing}
                    editData={editData}
                    handleSave={handleSave}
                    setIsEditing={setIsEditing}
                    handleEdit={handleEdit}
                    handleDelete={handleDelete}
                    handleReorderWS={handleReorderWS}
                    handleRedistributeWS={handleRedistributeWS}
                    isAdding={isAdding}
                    newData={newData}
                    setIsAdding={setIsAdding}
                    setNewData={setNewData}
                    onMove={(dir) => handleMoveCC(ccIdx, dir)}
                    onMoveWS={handleMoveWS}
                    isSearching={!!searchTerm}
                    displayMode={displayMode}
                    baseType={baseType}
                    handleCopyCC={handleCopyCC}
                    handleCopyWS={handleCopyWS}
                    projectTotalValue={projectTotalValue}
                    projectTotalDays={projectTotalDays}
                    isSelected={selectedCC.includes(cc.code)}
                    onSelect={toggleSelectCC}
                    selectedWS={selectedWS}
                    onSelectWS={toggleSelectWS}
                    hideMetrics={selectedBase?.hideMetrics}
                    view={view}
                    setView={setView}
                    isDefault={selectedBase?.isDefault}
                  />
                ))}
              </div>
            ) : displayMode === 'gantt' ? (
              <GanttScheduler 
                costCenters={costCenters}
                workStages={workStages}
                onSaveWorkStage={async (ws) => {
                  if (selectedBase) {
                    await planningService.saveWorkStage(selectedBase.id, ws, selectedBase.type);
                  }
                }}
                onSaveAllWorkStages={async (wss) => {
                  if (selectedBase) {
                    await planningService.updateAllWorkStages(selectedBase.id, wss);
                  }
                }}
                selectedBaseId={selectedBase?.id || ''}
              />
            ) : displayMode === 'kanban' ? (
              <div className="p-6 bg-slate-50/50 rounded-[32px] border border-slate-100">
                <DndContext 
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext 
                    items={filteredCC.map(cc => cc.code)}
                    strategy={rectSortingStrategy}
                  >
                    <div className="grid grid-cols-5 gap-4">
                      {Array.from({ length: Math.max(25, Math.ceil(filteredCC.length / 5) * 5) }).map((_, idx) => {
                        const cc = filteredCC[idx];
                        return (
                          <div 
                            key={idx + 1} 
                            className={cn(
                              "relative aspect-square transition-all",
                              !cc ? "bg-slate-50/30 border border-slate-100 border-dashed rounded-2xl flex flex-col items-center justify-center p-2 group" : "w-full h-full"
                            )}
                          >
                            {!cc && (
                              <span className="absolute top-2 left-3 text-[10px] font-black text-slate-200 group-hover:text-amber-300 transition-colors">
                                {(idx + 1).toString().padStart(2, '0')}
                              </span>
                            )}
                            {cc ? (
                              <SortableKanbanItem 
                                cc={cc}
                                baseId={selectedBase?.id || ''}
                                index={idx}
                                totalItems={filteredCC.length}
                                workStages={workStages}
                                expandedCC={expandedCC}
                                toggleCC={toggleCC}
                                isEditing={isEditing}
                                editData={editData}
                                handleSave={handleSave}
                                setIsEditing={setIsEditing}
                                handleEdit={handleEdit}
                                handleDelete={handleDelete}
                                handleReorderWS={handleReorderWS}
                                handleRedistributeWS={handleRedistributeWS}
                                isAdding={isAdding}
                                newData={newData}
                                setIsAdding={setIsAdding}
                                setNewData={setNewData}
                                onMove={(dir: any) => handleMoveCC(idx, dir)}
                                onMoveWS={handleMoveWS}
                                isSearching={!!searchTerm}
                                displayMode={displayMode}
                                baseType={baseType}
                                handleCopyCC={handleCopyCC}
                                handleCopyWS={handleCopyWS}
                                projectTotalValue={projectTotalValue}
                                projectTotalDays={projectTotalDays}
                                isSelected={selectedCC.includes(cc.code)}
                                onSelect={toggleSelectCC}
                                selectedWS={selectedWS}
                                onSelectWS={toggleSelectWS}
                                view={view}
                                setView={setView}
                                isDefault={selectedBase?.isDefault}
                              />
                            ) : (
                              <div className="flex flex-col items-center gap-2 opacity-20 group-hover:opacity-40 transition-opacity">
                                <Database size={24} className="text-slate-300" />
                                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Vazio</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </SortableContext>
                </DndContext>
              </div>
            ) : (
              <div className={cn(
                "grid gap-6",
                displayMode === 'grid' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : 
                "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
              )}>
                {filteredCC.map((cc, ccIdx) => (
                  <CostCenterItem 
                    key={cc.code}
                    cc={cc}
                    baseId={selectedBase?.id || ''}
                    bdi={selectedBase?.bdi || 0}
                    index={ccIdx}
                    totalItems={filteredCC.length}
                    workStages={workStages}
                    expandedCC={expandedCC}
                    toggleCC={toggleCC}
                    isEditing={isEditing}
                    editData={editData}
                    handleSave={handleSave}
                    setIsEditing={setIsEditing}
                    handleEdit={handleEdit}
                    handleDelete={handleDelete}
                    handleReorderWS={handleReorderWS}
                    handleRedistributeWS={handleRedistributeWS}
                    isAdding={isAdding}
                    newData={newData}
                    setIsAdding={setIsAdding}
                    setNewData={setNewData}
                    onMove={(dir) => handleMoveCC(ccIdx, dir)}
                    onMoveWS={handleMoveWS}
                    isSearching={!!searchTerm}
                    displayMode={displayMode}
                    baseType={baseType}
                    handleCopyCC={handleCopyCC}
                    handleCopyWS={handleCopyWS}
                    projectTotalValue={projectTotalValue}
                    projectTotalDays={projectTotalDays}
                    isSelected={selectedCC.includes(cc.code)}
                    onSelect={toggleSelectCC}
                    selectedWS={selectedWS}
                    onSelectWS={toggleSelectWS}
                    hideMetrics={selectedBase?.hideMetrics}
                    view={view}
                    setView={setView}
                    isDefault={selectedBase?.isDefault}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {(isAdding || isEditing) && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
                  isAdding ? handleAdd() : handleSave();
                }
              }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
                <h3 
                  className="font-black text-xl text-slate-800 uppercase tracking-tight"
                  title={isAdding === 'cc' ? (baseType === 'cc' ? 'Novo Centro de Custos' : 'Novo Item de Orçamento') : undefined}
                >
                  {isAdding === 'base' ? `Nova Base de ${baseType === 'cc' ? 'Centro de Custos' : 'Orçamentos'}` : 
                   isAdding === 'copy' ? `Copiar Base de ${baseType === 'cc' ? 'Centro de Custos' : 'Orçamentos'}` :
                   isAdding === 'cc' ? 'Novo' : 
                   isAdding === 'ws' ? 'Nova Etapa' :
                   isEditing?.type === 'base' ? 'Editar Base' :
                   isEditing?.type === 'cc' ? 'Editar' :
                   isEditing?.type === 'ws' ? 'Editar Serviço / Etapa' : ''}
                </h3>
                <button onClick={() => { setIsAdding(null); setIsEditing(null); }} className="p-2 hover:bg-slate-50 rounded-full transition-all text-slate-400"><X size={24} /></button>
              </div>

              <div className="p-6 space-y-4">
                {(isAdding === 'base' || isAdding === 'copy' || isEditing?.type === 'base') ? (
                  <>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Código</label>
                        <span className="text-[11px] font-black text-[#F59E0B] uppercase tracking-[0.1em]">Automático</span>
                      </div>
                      <input 
                        type="text" 
                        value={(isAdding ? newData.code : editData.code) || ''}
                        readOnly
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-400 cursor-not-allowed focus:outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">
                        {isAdding === 'copy' ? 'Nome da Cópia' : 'Nome da Base'}
                      </label>
                      <input 
                        type="text" 
                        value={(isAdding ? newData.name : editData.name) || ''}
                        onChange={(e) => isAdding ? setNewData({ ...newData, name: e.target.value }) : setEditData({ ...editData, name: e.target.value })}
                        placeholder="Ex: Base Padrão Evolution"
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Descrição</label>
                      <textarea 
                        value={(isAdding ? newData.description : editData.description) || ''}
                        onChange={(e) => isAdding ? setNewData({ ...newData, description: e.target.value }) : setEditData({ ...editData, description: e.target.value })}
                        placeholder="Descreva o propósito desta base..."
                        rows={3}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Obra Vinculada</label>
                      <select 
                        value={(isAdding ? newData.obraId : editData.obraId) || ''}
                        onChange={(e) => isAdding ? setNewData({ ...newData, obraId: e.target.value }) : setEditData({ ...editData, obraId: e.target.value })}
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                      >
                        <option value="">Selecione uma obra...</option>
                        {obras.map(obra => (
                          <option key={obra.id} value={obra.id}>{obra.nome}</option>
                        ))}
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Código</label>
                        <span className="text-[11px] font-black text-[#F59E0B] uppercase tracking-[0.1em]">Automático</span>
                      </div>
                      <input 
                        type="text" 
                        value={(isAdding ? newData.code : editData.code) || ''}
                        readOnly
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-400 cursor-not-allowed focus:outline-none"
                      />
                      <p className="text-[11px] text-slate-400 italic leading-tight">
                        O código é gerado sequencialmente e não pode ser alterado.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Descrição / Nome</label>
                      <input 
                        type="text" 
                        value={(isAdding ? newData.name : editData.name) || ''}
                        onChange={(e) => {
                          isAdding ? setNewData({ ...newData, name: e.target.value }) : setEditData({ ...editData, name: e.target.value });
                        }}
                        placeholder="Nome do item"
                        className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                      />
                    </div>

                    {(isAdding === 'ws' || isEditing?.type === 'ws' || isAdding === 'cc' || isEditing?.type === 'cc') && (baseType === 'budget' || baseType === 'cc') && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Unidade</label>
                          <input 
                            type="text" 
                            value={(isAdding ? newData.unit : editData.unit) || ''}
                            onChange={(e) => isAdding ? setNewData({ ...newData, unit: e.target.value }) : setEditData({ ...editData, unit: e.target.value })}
                            placeholder="Ex: m2, kg, un"
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                          />
                        </div>
                        {baseType === 'budget' && (
                          <>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Quantidade</label>
                              <input 
                                type="number" 
                                value={(isAdding ? newData.quantity : editData.quantity) || ''}
                                onChange={(e) => isAdding ? setNewData({ ...newData, quantity: Number(e.target.value) }) : setEditData({ ...editData, quantity: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">V. Unit Mão de Obra</label>
                              <input 
                                type="number" 
                                value={(isAdding ? newData.unitPriceLabor : editData.unitPriceLabor) || ''}
                                onChange={(e) => isAdding ? setNewData({ ...newData, unitPriceLabor: Number(e.target.value) }) : setEditData({ ...editData, unitPriceLabor: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">V. Unit Materiais</label>
                              <input 
                                type="number" 
                                value={(isAdding ? newData.unitPriceMaterials : editData.unitPriceMaterials) || ''}
                                onChange={(e) => isAdding ? setNewData({ ...newData, unitPriceMaterials: Number(e.target.value) }) : setEditData({ ...editData, unitPriceMaterials: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Desconto em %</label>
                              <input 
                                type="number" 
                                value={(isAdding ? newData.discountPercentage : editData.discountPercentage) || ''}
                                onChange={(e) => isAdding ? setNewData({ ...newData, discountPercentage: Number(e.target.value) }) : setEditData({ ...editData, discountPercentage: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Total sem BDI</label>
                              <input 
                                type="number" 
                                value={(isAdding ? newData.totalWithoutBDI : editData.totalWithoutBDI) || ''}
                                onChange={(e) => isAdding ? setNewData({ ...newData, totalWithoutBDI: Number(e.target.value) }) : setEditData({ ...editData, totalWithoutBDI: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">V. Unit c/ BDI MO</label>
                              <input 
                                type="number" 
                                value={(isAdding ? newData.unitPriceWithBDI_Labor : editData.unitPriceWithBDI_Labor) || ''}
                                onChange={(e) => isAdding ? setNewData({ ...newData, unitPriceWithBDI_Labor: Number(e.target.value) }) : setEditData({ ...editData, unitPriceWithBDI_Labor: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">V. Unit c/ BDI Mat</label>
                              <input 
                                type="number" 
                                value={(isAdding ? newData.unitPriceWithBDI_Materials : editData.unitPriceWithBDI_Materials) || ''}
                                onChange={(e) => isAdding ? setNewData({ ...newData, unitPriceWithBDI_Materials: Number(e.target.value) }) : setEditData({ ...editData, unitPriceWithBDI_Materials: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                              />
                            </div>
                            <div className="col-span-2 space-y-2">
                              <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em]">Valor Total com BDI</label>
                              <input 
                                type="number" 
                                value={(isAdding ? newData.totalWithBDI : editData.totalWithBDI) || ''}
                                onChange={(e) => isAdding ? setNewData({ ...newData, totalWithBDI: Number(e.target.value) }) : setEditData({ ...editData, totalWithBDI: Number(e.target.value) })}
                                className="w-full px-4 py-3 bg-amber-50 border border-amber-200 rounded-2xl text-sm font-bold text-amber-700 focus:outline-none focus:ring-4 focus:ring-[#F59E0B]/5 focus:border-[#F59E0B] transition-all"
                              />
                            </div>
                          </>
                        )}
                      </div>
                    )}
                    
                    {/* Removed fields as requested */}

                      {(isAdding === 'ws' || isEditing?.type === 'ws') && baseType !== 'cc' && baseType !== 'budget' && (isAdding ? newData.startDate : editData.startDate) && (
                        <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                            <span>Resumo do Período</span>
                            <Calendar size={14} />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <p className="text-[9px] font-bold text-slate-400 uppercase">Início</p>
                              <p className="text-sm font-black text-slate-700">
                                {new Date((isAdding ? newData.startDate : editData.startDate) + 'T12:00:00').toLocaleDateString('pt-BR')}
                              </p>
                            </div>
                          </div>
                          <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Duração Total</span>
                            <span className="text-xs font-black text-accent-primary uppercase">
                              {(isAdding ? newData.days : editData.days) || 0} Dias
                            </span>
                          </div>
                        </div>
                      )}
                      {!(isAdding === 'ws' || isEditing?.type === 'ws') && (
                        <p className="text-[11px] text-slate-400 italic leading-tight mt-2">
                          Você pode editar manualmente ou clicar em "Distribuir Igualmente".
                        </p>
                      )}
                    </>
                  )}

                  {validationError && (
                    <div className="mt-4 p-3 rounded-2xl bg-red-50 text-red-600 text-[11px] font-black flex items-center gap-2.5 border border-red-100">
                      <AlertCircle size={14} />
                      {validationError}
                    </div>
                  )}
                </div>

              <div className="p-6 bg-white border-t border-slate-100 flex items-center gap-4">
                <button 
                  onClick={() => { setIsAdding(null); setIsEditing(null); setValidationError(null); }}
                  className="flex-1 px-6 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl text-sm font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={isAdding ? handleAdd : handleSave}
                  title="Salvar Alterações"
                  className="flex-1 p-4 bg-[#F59E0B] text-white rounded-2xl hover:bg-[#D97706] transition-all shadow-lg shadow-[#F59E0B]/30 flex items-center justify-center"
                >
                  <Save size={24} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Distribute Modal */}
      <AnimatePresence>
        {showGlobalDistributeModal && (
          <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && globalDistributeStartDate && globalDistributeEndDate) {
                  handleGlobalDistributeDates();
                }
              }}
              className="bg-white rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden border border-slate-100"
            >
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center shadow-sm border border-amber-100">
                      <Calendar size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-display font-black text-slate-800 uppercase tracking-tight">Distribuir Datas</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Globalmente na Base</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowGlobalDistributeModal(false)}
                    className="p-2 hover:bg-slate-50 rounded-full transition-all text-slate-400"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl">
                    <p className="text-[11px] text-amber-700 font-medium leading-relaxed">
                      {selectedCC.length > 0 
                        ? `Esta ação irá distribuir as datas igualmente entre todas as etapas dos ${selectedCC.length} centros de custo selecionados.`
                        : "Esta ação irá distribuir as datas igualmente entre TODAS as etapas desta base."
                      }
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Data Início</label>
                      <div className="relative group">
                        <input 
                          id="global-distribute-start"
                          type="date"
                          value={globalDistributeStartDate}
                          onChange={(e) => setGlobalDistributeStartDate(e.target.value)}
                          onClick={(e) => {
                            if ('showPicker' in e.target) {
                              (e.target as any).showPicker();
                            }
                          }}
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-500/5 focus:border-amber-500 transition-all cursor-pointer"
                        />
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const input = document.getElementById('global-distribute-start') as HTMLInputElement;
                            if (input) {
                              if (input.showPicker) {
                                input.showPicker();
                              } else {
                                input.focus();
                                input.click();
                              }
                            }
                          }}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-500 transition-colors z-10 p-1"
                        >
                          <Calendar size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.1em] ml-1">Data Término</label>
                      <div className="relative group">
                        <input 
                          id="global-distribute-end"
                          type="date"
                          value={globalDistributeEndDate}
                          onChange={(e) => setGlobalDistributeEndDate(e.target.value)}
                          onClick={(e) => {
                            if ('showPicker' in e.target) {
                              (e.target as any).showPicker();
                            }
                          }}
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-amber-500/5 focus:border-amber-500 transition-all cursor-pointer"
                        />
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const input = document.getElementById('global-distribute-end') as HTMLInputElement;
                            if (input) {
                              if (input.showPicker) {
                                input.showPicker();
                              } else {
                                input.focus();
                                input.click();
                              }
                            }
                          }}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-500 transition-colors z-10 p-1"
                        >
                          <CalendarDays size={18} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {globalDistributeStartDate && globalDistributeEndDate && (
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Duração Total</span>
                      <span className="text-sm font-black text-amber-500">
                        {calculateDays(globalDistributeStartDate, globalDistributeEndDate)} Dias
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mt-10">
                  <button 
                    onClick={() => setShowGlobalDistributeModal(false)}
                    className="px-6 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleGlobalDistributeDates}
                    disabled={!globalDistributeStartDate || !globalDistributeEndDate}
                    title="Distribuir Datas"
                    className="px-6 py-4 bg-amber-500 text-white rounded-2xl hover:bg-amber-600 transition-all shadow-xl shadow-amber-500/20 disabled:opacity-50 disabled:shadow-none active:scale-95 flex items-center justify-center"
                  >
                    <RefreshCw size={24} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6 text-center">
                <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Trash2 size={32} />
                </div>
                <h3 className="text-xl font-display font-bold text-text-primary mb-2">Confirmar Exclusão</h3>
                <p className="text-sm text-text-muted">
                  Tem certeza que deseja excluir <strong>{deleteConfirm.name}</strong>? 
                  Esta ação não pode ser desfeita.
                </p>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center gap-3">
                <button 
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2.5 bg-white border border-slate-200 text-text-secondary rounded-xl text-sm font-bold hover:bg-slate-100 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDelete}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl text-sm font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-600/20"
                >
                  Excluir
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Restore Confirmation Modal */}
      <AnimatePresence>
        {restoreConfirm && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden"
            >
              <div className="p-6 text-center">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <RefreshCw size={32} />
                </div>
                <h3 className="text-xl font-display font-bold text-text-primary mb-2">Restaurar Centro de Custos Padrão</h3>
                <p className="text-sm text-text-muted">
                  Deseja restaurar o <strong>Centro de Custos Padrão</strong> para o estado original? 
                  Todas as alterações feitas nesta base serão perdidas.
                </p>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center gap-3">
                <button 
                  onClick={() => setRestoreConfirm(false)}
                  className="flex-1 px-4 py-2.5 bg-white border border-slate-200 text-text-secondary rounded-xl text-sm font-bold hover:bg-slate-100 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleRestoreBase}
                  className="flex-1 px-4 py-2.5 bg-accent-primary text-white rounded-xl text-sm font-bold hover:bg-accent-secondary transition-all shadow-lg shadow-accent-primary/20"
                >
                  Restaurar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Saving Notification Overlay */}
      <AnimatePresence>
        {savingBaseMessage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-6"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-3xl p-8 shadow-2xl max-w-sm w-full text-center space-y-6"
            >
              <div className="w-16 h-16 bg-accent-primary/10 text-accent-primary rounded-2xl flex items-center justify-center mx-auto animate-pulse">
                <Database size={32} />
              </div>
              <div className="space-y-2">
                <h4 className="text-lg font-bold text-slate-800">Criando Base de Dados</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {savingBaseMessage}
                </p>
              </div>
              <div className="flex justify-center">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-accent-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-2 h-2 bg-accent-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-2 h-2 bg-accent-primary rounded-full animate-bounce" />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
