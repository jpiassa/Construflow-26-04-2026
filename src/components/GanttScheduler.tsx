import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  format, 
  addDays, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  isWithinInterval,
  addMonths,
  subMonths,
  differenceInDays,
  parseISO,
  isBefore,
  isAfter,
  startOfDay,
  eachMonthOfInterval,
  isSameMonth
} from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  ChevronLeft, 
  ChevronRight, 
  Search, 
  Filter, 
  LayoutGrid, 
  List, 
  Maximize2, 
  Minimize2,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Save,
  Plus,
  Trash2,
  Edit2,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Settings2,
  BarChart3,
  ArrowRight,
  ChevronRightSquare,
  ChevronDownSquare,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { CostCenterData, WorkStageData } from '@/src/constants/initialPlanningData';

interface GanttSchedulerProps {
  costCenters: CostCenterData[];
  workStages: WorkStageData[];
  onSaveWorkStage: (ws: WorkStageData) => Promise<void>;
  onSaveAllWorkStages: (wss: WorkStageData[]) => Promise<void>;
  selectedBaseId: string;
}

export function GanttScheduler({ 
  costCenters, 
  workStages, 
  onSaveWorkStage, 
  onSaveAllWorkStages,
  selectedBaseId 
}: GanttSchedulerProps) {
  const [selectedCCCode, setSelectedCCCode] = useState<string | null>(null);
  const [viewDate, setViewDate] = useState(new Date());
  const [collapsedMonths, setCollapsedMonths] = useState<string[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [dragStart, setDragStart] = useState<{ wsCode: string; date: Date } | null>(null);
  const [dragEnd, setDragEnd] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Get current CC and its stages
  const currentCC = useMemo(() => 
    costCenters.find(cc => cc.code === selectedCCCode) || costCenters[0]
  , [costCenters, selectedCCCode]);

  useEffect(() => {
    if (!selectedCCCode && costCenters.length > 0) {
      setSelectedCCCode(costCenters[0].code);
    }
  }, [costCenters, selectedCCCode]);

  const ccWorkStages = useMemo(() => 
    workStages.filter(ws => ws.costCenterCode === currentCC?.code)
      .sort((a, b) => a.code.localeCompare(b.code))
  , [workStages, currentCC]);

  const filteredWS = useMemo(() => 
    ccWorkStages.filter(ws => ws.name.toLowerCase().includes(searchTerm.toLowerCase()))
  , [ccWorkStages, searchTerm]);

  // Calendar range (show 6 months around viewDate)
  const calendarInterval = useMemo(() => {
    const start = startOfMonth(subMonths(viewDate, 1));
    const end = endOfMonth(addMonths(viewDate, 4));
    return { start, end };
  }, [viewDate]);

  const months = useMemo(() => 
    eachMonthOfInterval(calendarInterval)
  , [calendarInterval]);

  const getDaysInMonth = (month: Date) => 
    eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });

  const toggleMonth = (monthStr: string) => {
    setCollapsedMonths(prev => 
      prev.includes(monthStr) ? prev.filter(m => m !== monthStr) : [...prev, monthStr]
    );
  };

  const getStageColor = (percentage: number) => {
    if (percentage <= 20) return 'bg-yellow-400';
    if (percentage <= 40) return 'bg-green-500';
    if (percentage <= 60) return 'bg-blue-500';
    if (percentage <= 80) return 'bg-orange-500';
    return 'bg-red-600';
  };

  const getStageColorLight = (percentage: number) => {
    if (percentage <= 20) return 'bg-yellow-100 text-yellow-700';
    if (percentage <= 40) return 'bg-green-100 text-green-700';
    if (percentage <= 60) return 'bg-blue-100 text-blue-700';
    if (percentage <= 80) return 'bg-orange-100 text-orange-700';
    return 'bg-red-100 text-red-700';
  };

  const handleMouseDown = (wsCode: string, date: Date) => {
    setDragStart({ wsCode, date });
    setDragEnd(date);
  };

  const handleMouseEnter = (date: Date) => {
    if (dragStart) {
      setDragEnd(date);
    }
  };

  const handleMouseUp = async () => {
    if (dragStart && dragEnd) {
      const start = isBefore(dragStart.date, dragEnd) ? dragStart.date : dragEnd;
      const end = isAfter(dragStart.date, dragEnd) ? dragStart.date : dragEnd;
      
      const ws = ccWorkStages.find(w => w.code === dragStart.wsCode);
      if (ws) {
        const updatedWS = {
          ...ws,
          startDate: format(start, 'yyyy-MM-dd'),
          endDate: format(end, 'yyyy-MM-dd'),
          days: differenceInDays(end, start) + 1
        };
        await onSaveWorkStage(updatedWS);
      }
    }
    setDragStart(null);
    setDragEnd(null);
  };

  const isDateSelected = (wsCode: string, date: Date) => {
    const ws = ccWorkStages.find(w => w.code === wsCode);
    if (!ws?.startDate || !ws?.endDate) return false;
    
    const start = parseISO(ws.startDate);
    const end = parseISO(ws.endDate);
    return isWithinInterval(startOfDay(date), { start: startOfDay(start), end: startOfDay(end) });
  };

  const isDateInDragRange = (wsCode: string, date: Date) => {
    if (!dragStart || !dragEnd || dragStart.wsCode !== wsCode) return false;
    const start = isBefore(dragStart.date, dragEnd) ? dragStart.date : dragEnd;
    const end = isAfter(dragStart.date, dragEnd) ? dragStart.date : dragEnd;
    return isWithinInterval(startOfDay(date), { start: startOfDay(start), end: startOfDay(end) });
  };

  return (
    <div className="flex h-[calc(100vh-180px)] bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 320 : 0, opacity: isSidebarOpen ? 1 : 0 }}
        className="border-r border-slate-100 bg-slate-50/50 flex flex-col overflow-hidden"
      >
        <div className="p-6 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-bold text-text-primary">Centros de Custos</h3>
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-all"
            >
              <PanelLeftClose size={20} />
            </button>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text"
              placeholder="Buscar etapa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-accent-primary/20 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {costCenters.map(cc => (
            <button
              key={cc.code}
              onClick={() => setSelectedCCCode(cc.code)}
              className={cn(
                "w-full p-4 rounded-2xl text-left transition-all border group",
                selectedCCCode === cc.code 
                  ? "bg-white border-accent-primary shadow-md ring-4 ring-accent-primary/5" 
                  : "bg-transparent border-transparent hover:bg-white hover:border-slate-200"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono text-text-muted">{cc.code}</span>
                {selectedCCCode === cc.code && <div className="w-2 h-2 rounded-full bg-accent-primary animate-pulse" />}
              </div>
              <h4 className={cn(
                "font-bold text-sm transition-colors",
                selectedCCCode === cc.code ? "text-accent-primary" : "text-text-primary"
              )}>{cc.name}</h4>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-12 h-1 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent-primary" 
                      style={{ width: `${cc.percentage}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-text-muted">{cc.percentage}%</span>
                </div>
                <ChevronRight size={14} className={cn(
                  "transition-transform",
                  selectedCCCode === cc.code ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0"
                )} />
              </div>
            </button>
          ))}
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-white relative">
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="absolute left-4 top-6 z-30 p-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-accent-primary shadow-sm transition-all"
          >
            <PanelLeftOpen size={20} />
          </button>
        )}

        {/* Header */}
        <header className="p-6 border-b border-slate-100 flex items-center justify-between bg-white z-20">
          <div className={cn("transition-all", !isSidebarOpen && "pl-12")}>
            <h2 className="text-xl font-display font-bold text-text-primary flex items-center gap-3">
              <BarChart3 className="text-accent-primary" size={24} />
              {currentCC?.name}
            </h2>
            <p className="text-xs text-text-muted mt-1">Configuração do cronograma físico e períodos de execução.</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center bg-slate-50 p-1 rounded-xl border border-slate-200">
              <button 
                onClick={() => setViewDate(subMonths(viewDate, 1))}
                className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-500 transition-all"
              >
                <ChevronLeft size={18} />
              </button>
              <div className="px-4 text-sm font-bold text-text-primary min-w-[140px] text-center">
                {format(viewDate, 'MMMM yyyy', { locale: ptBR })}
              </div>
              <button 
                onClick={() => setViewDate(addMonths(viewDate, 1))}
                className="p-2 hover:bg-white hover:shadow-sm rounded-lg text-slate-500 transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <button 
              onClick={() => setViewDate(new Date())}
              className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              Hoje
            </button>

            <button 
              className="flex items-center gap-2 px-6 py-2.5 bg-accent-primary text-white rounded-xl text-sm font-bold hover:bg-accent-primary/90 transition-all shadow-lg shadow-accent-primary/20"
            >
              <Save size={18} />
              Salvar Cronograma
            </button>
          </div>
        </header>

        {/* Grid Container */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Summary Section (Static) */}
          <div className="bg-slate-50/50 border-b border-slate-100 p-4">
            <div className="flex items-center gap-8">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">Duração Total</span>
                <span className="text-lg font-bold text-text-primary">
                  {differenceInDays(
                    ccWorkStages.reduce((latest, ws) => {
                      if (!ws.endDate) return latest;
                      const d = parseISO(ws.endDate);
                      return isAfter(d, latest) ? d : latest;
                    }, new Date(0)),
                    ccWorkStages.reduce((earliest, ws) => {
                      if (!ws.startDate) return earliest;
                      const d = parseISO(ws.startDate);
                      return isBefore(d, earliest) ? d : earliest;
                    }, new Date(8640000000000000))
                  ) + 1 || 0} dias
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">Progresso</span>
                <div className="flex items-center gap-3 mt-1">
                  <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500" 
                      style={{ width: `${currentCC?.percentage || 0}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-green-600">{currentCC?.percentage || 0}%</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-text-muted uppercase tracking-widest">Etapas</span>
                <span className="text-lg font-bold text-text-primary">{ccWorkStages.length}</span>
              </div>
            </div>
          </div>

          {/* Interactive Grid */}
          <div className="flex-1 overflow-auto custom-scrollbar" onMouseUp={handleMouseUp}>
            <div className="inline-block min-w-full">
              {/* Grid Header */}
              <div className="sticky top-0 z-10 flex border-b border-slate-100 bg-white">
                <div className="w-[300px] shrink-0 p-4 font-black text-[10px] text-text-muted uppercase tracking-widest border-r border-slate-100 bg-white">
                  Etapas da Obra
                </div>
                {months.map(month => {
                  const monthStr = format(month, 'yyyy-MM');
                  const isCollapsed = collapsedMonths.includes(monthStr);
                  const days = getDaysInMonth(month);

                  return (
                    <div 
                      key={monthStr} 
                      className={cn(
                        "shrink-0 border-r border-slate-100 transition-all duration-300",
                        isCollapsed ? "w-12" : ""
                      )}
                    >
                      <button 
                        onClick={() => toggleMonth(monthStr)}
                        className="w-full h-8 flex items-center justify-between px-3 bg-slate-50 border-b border-slate-100 hover:bg-slate-100 transition-colors"
                      >
                        <span className={cn(
                          "text-[10px] font-black text-slate-500 uppercase tracking-widest truncate",
                          isCollapsed && "hidden"
                        )}>
                          {format(month, 'MMMM', { locale: ptBR })}
                        </span>
                        {isCollapsed ? <ChevronRightSquare size={14} className="text-accent-primary" /> : <ChevronDownSquare size={14} className="text-slate-400" />}
                      </button>
                      {!isCollapsed && (
                        <div className="flex">
                          {days.map(day => (
                            <div 
                              key={day.toISOString()} 
                              className={cn(
                                "w-8 h-8 flex items-center justify-center text-[9px] font-bold border-r border-slate-50 shrink-0",
                                [0, 6].includes(day.getDay()) ? "bg-slate-50/50 text-slate-400" : "text-slate-500"
                              )}
                            >
                              {format(day, 'd')}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Grid Body */}
              <div className="flex flex-col">
                {filteredWS.map((ws, wsIdx) => {
                  const isSubItem = !!ws.parentCode;
                  return (
                    <div key={ws.code} className="flex border-b border-slate-50 group/row hover:bg-slate-50/30 transition-colors">
                      {/* WS Info */}
                      <div className="w-[300px] shrink-0 p-4 border-r border-slate-100 flex items-center gap-3 bg-white sticky left-0 z-[5]">
                        <div className={cn(
                          "flex flex-col min-w-0",
                          isSubItem && "pl-6"
                        )}>
                          <span className="text-[9px] font-mono text-text-muted leading-none mb-1">{ws.code}</span>
                          <h5 className={cn(
                            "text-xs truncate",
                            !isSubItem ? "font-black uppercase tracking-tight" : "font-medium text-slate-600"
                          )}>{ws.name}</h5>
                          <div className="flex items-center gap-2 mt-1">
                            <span className={cn(
                              "px-1.5 py-0.5 rounded text-[8px] font-bold uppercase",
                              getStageColorLight(ws.percentage || 0)
                            )}>
                              {ws.percentage}%
                            </span>
                            {ws.startDate && (
                              <span className="text-[9px] text-slate-400 font-medium">
                                {format(parseISO(ws.startDate), 'dd/MM')} - {format(parseISO(ws.endDate!), 'dd/MM')}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Timeline Cells */}
                      {months.map(month => {
                        const monthStr = format(month, 'yyyy-MM');
                        const isCollapsed = collapsedMonths.includes(monthStr);
                        const days = getDaysInMonth(month);

                        if (isCollapsed) {
                          // Check if any day in this month is selected
                          const hasSelection = days.some(d => isDateSelected(ws.code, d));
                          return (
                            <div 
                              key={monthStr} 
                              className="w-12 shrink-0 border-r border-slate-100 flex items-center justify-center bg-slate-50/20"
                            >
                              {hasSelection && (
                                <div className={cn("w-2 h-6 rounded-full", getStageColor(ws.percentage || 0))} />
                              )}
                            </div>
                          );
                        }

                        return (
                          <div key={monthStr} className="flex shrink-0">
                            {days.map(day => {
                              const isSelected = isDateSelected(ws.code, day);
                              const isInDrag = isDateInDragRange(ws.code, day);
                              const isWeekend = [0, 6].includes(day.getDay());

                              return (
                                <div 
                                  key={day.toISOString()}
                                  onMouseDown={() => handleMouseDown(ws.code, day)}
                                  onMouseEnter={() => handleMouseEnter(day)}
                                  className={cn(
                                    "w-8 h-14 border-r border-slate-50 shrink-0 relative cursor-pointer transition-colors",
                                    isWeekend ? "bg-slate-50/30" : "bg-white",
                                    "hover:bg-accent-primary/5"
                                  )}
                                >
                                  {isSameDay(day, new Date()) && (
                                    <div className="absolute inset-y-0 left-1/2 w-px bg-red-400/30 z-0" />
                                  )}
                                  {(isSelected || isInDrag) && (
                                    <motion.div 
                                      layoutId={`bar-${ws.code}`}
                                      className={cn(
                                        "absolute inset-y-2 inset-x-0 z-10 shadow-sm",
                                        getStageColor(ws.percentage || 0),
                                        isInDrag && "opacity-50 scale-y-90",
                                        // Rounded corners for start/end
                                        (isSelected && ws.startDate && isSameDay(day, parseISO(ws.startDate))) && "rounded-l-md ml-1",
                                        (isSelected && ws.endDate && isSameDay(day, parseISO(ws.endDate))) && "rounded-r-md mr-1"
                                      )}
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Gantt Chart Preview (Bottom) */}
        <div className="h-48 border-t border-slate-100 bg-slate-50/30 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-black text-text-muted uppercase tracking-widest flex items-center gap-2">
              <BarChart3 size={14} />
              Gantt de Execução
            </h3>
            <div className="flex items-center gap-4">
              {['yellow', 'green', 'blue', 'orange', 'red'].map((color, i) => (
                <div key={color} className="flex items-center gap-1.5">
                  <div className={cn("w-2 h-2 rounded-full", getStageColor((i + 1) * 20))} />
                  <span className="text-[9px] font-bold text-slate-400 uppercase">{(i + 1) * 20}%</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="relative h-24 bg-white rounded-2xl border border-slate-100 p-4 overflow-hidden">
            {ccWorkStages.filter(ws => ws.startDate && ws.endDate).map((ws, i) => {
              const start = parseISO(ws.startDate!);
              const end = parseISO(ws.endDate!);
              const totalDays = differenceInDays(calendarInterval.end, calendarInterval.start);
              const left = (differenceInDays(start, calendarInterval.start) / totalDays) * 100;
              const width = ((differenceInDays(end, start) + 1) / totalDays) * 100;

              return (
                <div 
                  key={ws.code}
                  className={cn(
                    "absolute h-2 rounded-full transition-all hover:h-3 hover:z-10 cursor-help",
                    getStageColor(ws.percentage || 0)
                  )}
                  style={{ 
                    left: `${left}%`, 
                    width: `${width}%`,
                    top: `${(i * 12) % 60 + 10}px`
                  }}
                  title={`${ws.name}: ${ws.startDate} - ${ws.endDate}`}
                />
              );
            })}
            {/* Today Line */}
            <div 
              className="absolute top-0 bottom-0 w-px bg-red-400 z-20"
              style={{ 
                left: `${(differenceInDays(new Date(), calendarInterval.start) / differenceInDays(calendarInterval.end, calendarInterval.start)) * 100}%` 
              }}
            >
              <div className="absolute top-0 -translate-x-1/2 bg-red-400 text-white text-[8px] font-bold px-1 rounded">Hoje</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
