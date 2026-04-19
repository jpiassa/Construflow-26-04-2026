import React, { useState, useMemo } from 'react';
import { 
  Download, 
  FileText, 
  Search, 
  Calendar, 
  Filter, 
  ChevronRight, 
  HardHat, 
  Users, 
  Activity, 
  LayoutGrid, 
  List, 
  MoreVertical, 
  ArrowUpDown, 
  FileSpreadsheet, 
  FileJson,
  Eye,
  X,
  Printer,
  Upload,
  TrendingUp,
  CheckCircle2,
  Clock,
  BarChart3,
  AlertTriangle,
  Cloud,
  CloudRain,
  Wrench,
  Image as ImageIcon
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { Page } from '@/src/types';

interface ReportItem {
  id: string;
  codigo: string;
  obra: string;
  data: string;
  responsavel: string;
  status: 'Finalizado' | 'Em Revisão' | 'Em Aberto';
  efetivo: number;
  clima: string;
  atividades: string;
  fotos: string[];
  progresso: number;
  tipo?: 'Diário' | 'Mensal';
}

const REPORTS_MOCK: ReportItem[] = [
  { 
    id: 'mensal-01', 
    codigo: 'RDO-M-2026-001',
    obra: "PIAZZA D'ITÁLIA", 
    data: '2026-01-31', 
    responsavel: 'Eng. Juliano Piassa', 
    status: 'Finalizado', 
    efetivo: 58, 
    clima: 'Variável',
    atividades: 'Relatório Mensal de Desempenho e Análise de Impacto - Janeiro 2026.',
    fotos: [
      'https://picsum.photos/seed/obra_piazza_mensal/800/600',
    ],
    progresso: 100,
    tipo: 'Mensal'
  },
  { 
    id: '0', 
    codigo: 'RDO-2026-001',
    obra: "PIAZZA D'ITÁLIA", 
    data: '2026-01-23', 
    responsavel: 'Juliano Piassa', 
    status: 'Finalizado', 
    efetivo: 15, 
    clima: 'Ensolarado',
    atividades: 'Elevação da alvenaria no Bloco A. Limpeza geral do canteiro para o final de semana.',
    fotos: [
      'https://picsum.photos/seed/obra_piazza1/800/600',
      'https://picsum.photos/seed/obra_piazza2/800/600',
      'https://picsum.photos/seed/obra_piazza3/800/600',
      'https://picsum.photos/seed/obra_piazza4/800/600'
    ],
    progresso: 20,
    tipo: 'Diário'
  },
  { 
    id: 'mensal-02', 
    codigo: 'RDO-M-2026-002',
    obra: 'Residencial Torre Âncora', 
    data: '2026-02-28', 
    responsavel: 'Eng. Juliano Piassa', 
    status: 'Finalizado', 
    efetivo: 42, 
    clima: 'Variável',
    atividades: 'Relatório Mensal de Desempenho - Fevereiro 2026.',
    fotos: ['https://picsum.photos/seed/obra_ancora_mensal/800/600'],
    progresso: 100,
    tipo: 'Mensal'
  },
  { 
    id: '1', 
    codigo: 'RDO-2026-084',
    obra: 'Residencial Torre Âncora', 
    data: '2026-03-27', 
    responsavel: 'Eng. Juliano Piassa', 
    status: 'Finalizado', 
    efetivo: 45, 
    clima: 'Ensolarado',
    atividades: 'Alvenaria do 5º pavimento, instalações elétricas e hidráulicas.',
    fotos: ['https://picsum.photos/seed/obra1/400/300', 'https://picsum.photos/seed/obra2/400/300'],
    progresso: 65,
    tipo: 'Diário'
  },
  { 
    id: '2', 
    codigo: 'RDO-2026-083',
    obra: 'Ed. Sunrise', 
    data: '2026-03-27', 
    responsavel: 'Mestre Carlos', 
    status: 'Em Revisão', 
    efetivo: 32, 
    clima: 'Nublado',
    atividades: 'Reboco interno e externo, pintura de fachada.',
    fotos: ['https://picsum.photos/seed/obra3/400/300'],
    progresso: 42,
    tipo: 'Diário'
  },
  { 
    id: '3', 
    codigo: 'RDO-2026-082',
    obra: 'Residencial Torre Âncora', 
    data: '2026-03-26', 
    responsavel: 'Eng. Juliano Piassa', 
    status: 'Finalizado', 
    efetivo: 48, 
    clima: 'Chuvoso',
    atividades: 'Concretagem de laje do 6º pavimento.',
    fotos: ['https://picsum.photos/seed/obra4/400/300', 'https://picsum.photos/seed/obra5/400/300'],
    progresso: 62,
    tipo: 'Diário'
  },
  { 
    id: '4', 
    codigo: 'RDO-2026-081',
    obra: 'Centro Comercial Novo Mundo', 
    data: '2026-03-25', 
    responsavel: 'Ana Souza', 
    status: 'Finalizado', 
    efetivo: 28, 
    clima: 'Sol',
    atividades: 'Escavação e fundações profundas.',
    fotos: ['https://picsum.photos/seed/obra6/400/300'],
    progresso: 15,
    tipo: 'Diário'
  },
];

type ViewMode = 'large' | 'medium' | 'small' | 'list' | 'details';

export function RDORelatorioView({ setActivePage }: { setActivePage: (page: Page) => void }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [filterDate, setFilterDate] = useState('');
  const [filterObra, setFilterObra] = useState('');
  const [reportPeriod, setReportPeriod] = useState<'dia' | 'mes' | 'ano' | 'personalizado'>('dia');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [notification, setNotification] = useState<{ title: string, message: string } | null>(null);

  const handleReportClick = (report: ReportItem) => {
    if (report.tipo === 'Mensal') {
      setActivePage('rdo-mensal');
    } else {
      setSelectedReport(report);
    }
  };

  const filteredReports = useMemo(() => {
    let result = [...REPORTS_MOCK].filter(r => 
      (r.obra.toLowerCase().includes(searchTerm.toLowerCase()) || 
       r.responsavel.toLowerCase().includes(searchTerm.toLowerCase()) ||
       r.codigo.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filterDate === '' || r.data === filterDate) &&
      (filterObra === '' || r.obra === filterObra)
    );

    result.sort((a, b) => {
      const dateA = new Date(a.data).getTime();
      const dateB = new Date(b.data).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    return result;
  }, [searchTerm, sortOrder, filterDate, filterObra]);

  const handleExportExcel = () => {
    setNotification({
      title: 'Exportação Iniciada',
      message: 'O Banco de Dados está sendo exportado para Excel (.xlsx). O download começará em breve.'
    });
  };

  const handleImportExcel = () => {
    setNotification({
      title: 'Importação de Dados',
      message: 'A funcionalidade de importação de Banco de Dados via Excel está sendo preparada.'
    });
  };

  const handleGeneratePDF = () => {
    let periodInfo = '';
    if (reportPeriod === 'dia') periodInfo = `do dia ${filterDate || 'selecionado'}`;
    else if (reportPeriod === 'mes') periodInfo = 'do mês atual';
    else if (reportPeriod === 'ano') periodInfo = 'do ano de 2026';
    else periodInfo = `de ${customStartDate} até ${customEndDate}`;
    
    const obraInfo = filterObra ? `para a obra "${filterObra}"` : "para todas as obras";
    
    setNotification({
      title: 'Gerando PDF',
      message: `Gerando Relatório Consolidado (${reportPeriod.toUpperCase()}) em PDF ${periodInfo} ${obraInfo}...`
    });
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Engenharia · Relatórios</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Gerenciamento de Relatórios</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Consolidado de atividades, efetivo e ocorrências</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleImportExcel} className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">
            <Upload size={14} /> Importar DB
          </button>
          <button onClick={handleExportExcel} className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">
            <FileSpreadsheet size={14} /> Exportar DB
          </button>
          <button onClick={handleGeneratePDF} className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20">
            <Download size={14} /> Gerar PDF
          </button>
        </div>
      </div>

      {/* Statistics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Clock size={20} />} 
          label="Últimos Lançamentos" 
          value="14" 
          subValue="Nas últimas 48h"
          trend="+4"
          color="blue"
        />
        <StatCard 
          icon={<CheckCircle2 size={20} />} 
          label="Etapas Concluídas" 
          value="18" 
          subValue="De 52 totais"
          trend="34%"
          color="emerald"
        />
        <StatCard 
          icon={<TrendingUp size={20} />} 
          label="Progresso Geral" 
          value="72%" 
          subValue="Avanço físico total"
          trend="+3.8%"
          color="accent"
        />
        <StatCard 
          icon={<BarChart3 size={20} />} 
          label="Etapas a Concluir" 
          value="34" 
          subValue="Pendentes no cronograma"
          trend="66%"
          color="amber"
        />
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between gap-6 flex-wrap pb-4 border-b border-slate-50">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-4">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Período:</div>
              <div className="flex items-center bg-slate-50 rounded-xl p-1 border border-slate-100">
                {(['dia', 'mes', 'ano', 'personalizado'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setReportPeriod(p)}
                    className={cn(
                      "px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                      reportPeriod === p ? "bg-white text-accent-primary shadow-sm" : "text-text-muted hover:text-text-secondary"
                    )}
                  >
                    {p === 'personalizado' ? 'Personalizado' : p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Obra:</div>
              <select 
                className="form-input w-[220px] font-bold text-[10px] uppercase tracking-wider h-10 bg-slate-50 border-slate-100 rounded-xl"
                value={filterObra}
                onChange={(e) => setFilterObra(e.target.value)}
              >
                <option value="">Todas as Obras</option>
                <option value="PIAZZA D'ITÁLIA">PIAZZA D'ITÁLIA</option>
                <option value="Residencial Torre Âncora">Torre Âncora</option>
                <option value="Ed. Sunrise">Ed. Sunrise</option>
                <option value="Centro Comercial Novo Mundo">Novo Mundo</option>
              </select>
            </div>
          </div>

          {reportPeriod === 'personalizado' && (
            <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-300">
              <input 
                type="date" 
                className="form-input w-[150px] text-[10px]" 
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
              />
              <span className="text-slate-300 text-xs">até</span>
              <input 
                type="date" 
                className="form-input w-[150px] text-[10px]" 
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 flex-1 min-w-[300px]">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input 
                type="text" 
                className="form-input pl-9" 
                placeholder="Buscar por responsável, código..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <input 
              type="date" 
              className="form-input w-[160px]" 
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 border-l border-slate-100 pl-4">
            <button 
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="p-2.5 rounded-xl bg-slate-50 text-text-secondary hover:text-accent-primary border border-slate-100 transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider"
            >
              <ArrowUpDown size={14} /> {sortOrder === 'asc' ? 'Crescente' : 'Decrescente'}
            </button>
            
            <div className="flex items-center bg-slate-50 rounded-xl p-1 border border-slate-100">
              <ViewModeButton active={viewMode === 'large'} onClick={() => setViewMode('large')} icon={<LayoutGrid size={14} />} label="G" />
              <ViewModeButton active={viewMode === 'medium'} onClick={() => setViewMode('medium')} icon={<LayoutGrid size={14} />} label="M" />
              <ViewModeButton active={viewMode === 'small'} onClick={() => setViewMode('small')} icon={<LayoutGrid size={14} />} label="P" />
              <ViewModeButton active={viewMode === 'list'} onClick={() => setViewMode('list')} icon={<List size={14} />} label="Lista" />
              <ViewModeButton active={viewMode === 'details'} onClick={() => setViewMode('details')} icon={<MoreVertical size={14} />} label="Det." />
            </div>
          </div>
        </div>
      </div>

      {/* Reports Grid/List */}
      <div className={cn(
        "grid gap-5",
        viewMode === 'large' ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" :
        viewMode === 'medium' ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-4" :
        viewMode === 'small' ? "grid-cols-3 md:grid-cols-4 lg:grid-cols-6" :
        "grid-cols-1"
      )}>
        {filteredReports.map(report => (
          <div key={report.id}>
            <ReportCard 
              report={report} 
              mode={viewMode} 
              onClick={() => handleReportClick(report)}
            />
          </div>
        ))}
      </div>

      {/* Report Preview Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-[#f8fafc] w-full max-w-[1000px] my-8 rounded-xl shadow-2xl flex flex-col animate-in zoom-in-95 duration-300">
            {/* Top Toolbar */}
            <div className="bg-[#1e3a8a] p-4 flex items-center justify-between text-white rounded-t-xl">
              <div className="flex gap-4">
                <button onClick={() => window.print()} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm font-bold transition-all">
                  <Printer size={16} /> Imprimir Relatório
                </button>
                <button 
                  onClick={() => setNotification({ title: 'Notificação Enviada', message: 'O relatório foi enviado com sucesso para os responsáveis.' })}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                >
                  <Upload size={16} /> Enviar via Notificação
                </button>
                <button 
                  onClick={() => setNotification({ title: 'WhatsApp', message: 'O link do relatório foi copiado e está pronto para ser enviado via WhatsApp.' })}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm font-bold transition-all"
                >
                  <FileText size={16} /> Enviar via WhatsApp
                </button>
              </div>
              <div className="text-xs font-medium opacity-80 uppercase tracking-widest">Modo Visualização: A4 Retrato</div>
              <button onClick={() => setSelectedReport(null)} className="p-2 hover:bg-white/10 rounded-lg transition-all">
                <X size={20} />
              </button>
            </div>

            {/* Report Content (A4 Style) */}
            <div className="p-10 bg-white shadow-inner flex flex-col gap-8">
              {/* Status Bar */}
              <div className="bg-[#0f172a] text-white p-3 rounded-lg flex items-center justify-between text-[10px] font-bold uppercase tracking-widest">
                <div className="flex gap-6">
                  <div className="flex items-center gap-2"><HardHat size={14} className="text-accent-primary" /> MARINGÁ, PR</div>
                  <div className="flex items-center gap-2"><Calendar size={14} className="text-accent-primary" /> 23/01/2026</div>
                  <div className="flex items-center gap-2">MANHÃ: 27°C</div>
                  <div className="flex items-center gap-2">TARDE: 21°C</div>
                  <div className="flex items-center gap-2">NOITE: 19°C</div>
                </div>
                <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded border border-emerald-500/30">OPERAÇÃO NORMAL</div>
              </div>

              {/* Header Section */}
              <div className="flex items-center justify-between border-b-2 border-slate-100 pb-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-center">
                    <div className="w-12 h-12 bg-[#1e3a8a] rounded-lg flex items-center justify-center text-white">
                      <LayoutGrid size={24} />
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-text-muted uppercase tracking-[2px] mb-1">EVOLUTION EMPREENDIMENTOS IMOBILIÁRIOS E ENGENHARIA</div>
                    <h1 className="text-4xl font-display font-black text-[#1e3a8a] tracking-tighter uppercase">PIAZZA D'ITÁLIA</h1>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-[10px] font-bold uppercase tracking-widest text-text-muted">
                  <div>RELATÓRIO:</div><div className="text-text-primary">DIÁRIO DE OBRA</div>
                  <div>MÊS/ANO:</div><div className="text-text-primary">JAN/2026</div>
                  <div>FOLHA:</div><div className="text-text-primary">22</div>
                </div>
              </div>

              {/* Project Info Grid */}
              <div className="grid grid-cols-5 gap-6">
                <div className="col-span-2">
                  <div className="text-[8px] font-bold text-text-muted uppercase tracking-widest mb-1">NOME DA OBRA</div>
                  <div className="text-lg font-black text-text-primary uppercase tracking-tight">PIAZZA D'ITÁLIA</div>
                  <div className="text-[8px] text-text-muted mt-1 uppercase">ENDEREÇO DO CANTEIRO: Av. das Torres, 1500 - Centro - Maringá-PR</div>
                </div>
                <div>
                  <div className="text-[8px] font-bold text-text-muted uppercase tracking-widest mb-1">DATA DE REFERÊNCIA</div>
                  <div className="text-sm font-black text-text-primary uppercase">23/01/2026 - SEXTA-FEIRA</div>
                </div>
                <div className="flex gap-4">
                  <div>
                    <div className="text-[8px] font-bold text-text-muted uppercase tracking-widest mb-1">DIAS TRABALHADOS</div>
                    <div className="text-xl font-black text-text-primary">18</div>
                  </div>
                  <div>
                    <div className="text-[8px] font-bold text-text-muted uppercase tracking-widest mb-1">DIAS DECORRIDOS</div>
                    <div className="text-xl font-black text-text-primary">22</div>
                  </div>
                </div>
                <div>
                  <div className="text-[8px] font-bold text-text-muted uppercase tracking-widest mb-1">TÉRMINO PREVISTO</div>
                  <div className="text-xl font-black text-text-primary">342 <span className="text-xs text-text-muted">dias</span></div>
                </div>
              </div>

              {/* Main Content Columns */}
              <div className="grid grid-cols-3 gap-8">
                {/* Left Column */}
                <div className="col-span-2 space-y-8">
                  {/* Etapas da Obra */}
                  <div className="space-y-4">
                    <div className="bg-slate-50 px-4 py-2 border-l-4 border-[#1e3a8a] flex items-center gap-2">
                      <List size={14} className="text-[#1e3a8a]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">ETAPAS DA OBRA</span>
                    </div>
                    <div className="space-y-6 pl-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[8px] font-bold text-text-muted uppercase mb-1">ETAPA</div>
                          <div className="text-sm font-black text-text-primary">10 - Alvenaria</div>
                        </div>
                        <div className="w-12 h-12 relative flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-100" />
                            <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray="125.6" strokeDashoffset={125.6 * (1 - 0.2)} className="text-emerald-500" />
                          </svg>
                          <span className="absolute text-[8px] font-black">20%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pl-8 border-l border-slate-200">
                        <div>
                          <div className="text-[8px] font-bold text-text-muted uppercase mb-1">SUBETAPA</div>
                          <div className="text-sm font-black text-text-primary">10.2 - Segunda Fiada</div>
                        </div>
                        <div className="w-12 h-12 relative flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-100" />
                            <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="4" fill="transparent" strokeDasharray="125.6" strokeDashoffset={125.6 * (1 - 0.25)} className="text-emerald-500" />
                          </svg>
                          <span className="absolute text-[8px] font-black">25%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Atividades Realizadas */}
                  <div className="space-y-4">
                    <div className="bg-slate-50 px-4 py-2 border-l-4 border-[#1e3a8a] flex items-center gap-2">
                      <Activity size={14} className="text-[#1e3a8a]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">ATIVIDADES REALIZADAS</span>
                    </div>
                    <div className="bg-white border border-slate-100 p-6 rounded-xl shadow-sm italic text-sm text-text-secondary leading-relaxed">
                      {selectedReport.atividades}
                    </div>
                  </div>

                  {/* Ocorrências */}
                  <div className="space-y-4">
                    <div className="bg-slate-50 px-4 py-2 border-l-4 border-[#1e3a8a] flex items-center gap-2">
                      <AlertTriangle size={14} className="text-[#1e3a8a]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">OCORRÊNCIAS / OBSERVAÇÕES</span>
                    </div>
                    <div className="bg-white border border-slate-100 p-6 rounded-xl shadow-sm italic text-sm text-text-secondary leading-relaxed">
                      Chuvas leves isoladas no final da tarde, sem interrupção dos serviços.
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                  {/* Dados Climáticos */}
                  <div className="space-y-4">
                    <div className="bg-slate-50 px-4 py-2 border-l-4 border-[#1e3a8a] flex items-center gap-2">
                      <Cloud size={14} className="text-[#1e3a8a]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">DADOS CLIMÁTICOS - MARINGÁ-PR</span>
                    </div>
                    <div className="bg-[#3b82f6] rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                      <div className="relative z-10">
                        <div className="text-lg font-black uppercase tracking-widest mb-1">Maringá</div>
                        <div className="text-[8px] font-bold opacity-80 uppercase mb-4">SEX., 23 DE JANEIRO 17:15</div>
                        <div className="flex items-center gap-4 mb-6">
                          <div className="text-5xl font-black">21°</div>
                          <div className="text-[10px] font-bold leading-tight">
                            Chuvas leves<br/>27° / 19°<br/>Sensação térmica de 22°
                          </div>
                          <CloudRain size={40} className="ml-auto opacity-40" />
                        </div>
                        <div className="grid grid-cols-5 gap-2 text-center text-[8px] font-black uppercase">
                          <div>13:00<br/><TrendingUp size={12} className="mx-auto my-1"/><br/>27°</div>
                          <div>14:00<br/><TrendingUp size={12} className="mx-auto my-1"/><br/>27°</div>
                          <div>15:00<br/><TrendingUp size={12} className="mx-auto my-1"/><br/>26°</div>
                          <div>16:00<br/><Cloud size={12} className="mx-auto my-1"/><br/>24°</div>
                          <div>17:00<br/><CloudRain size={12} className="mx-auto my-1"/><br/>21°</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status Climático Obra */}
                  <div className="space-y-4">
                    <div className="bg-slate-50 px-4 py-2 border-l-4 border-[#1e3a8a] flex items-center gap-2">
                      <TrendingUp size={14} className="text-[#1e3a8a]" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">STATUS CLIMÁTICO OBRA</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="text-center">
                        <div className="aspect-square rounded-xl overflow-hidden mb-2 border border-slate-200">
                          <img src="https://picsum.photos/seed/morning/200" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="text-[8px] font-black uppercase">MANHÃ</div>
                        <div className="text-[7px] text-text-muted uppercase">Ensolarado (27°C)</div>
                      </div>
                      <div className="text-center">
                        <div className="aspect-square rounded-xl overflow-hidden mb-2 border border-slate-200">
                          <img src="https://picsum.photos/seed/afternoon/200" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="text-[8px] font-black uppercase">TARDE</div>
                        <div className="text-[7px] text-text-muted uppercase">Chuva Leve (21°C)</div>
                      </div>
                      <div className="text-center">
                        <div className="aspect-square rounded-xl overflow-hidden mb-2 border border-slate-200">
                          <img src="https://picsum.photos/seed/night/200" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="text-[8px] font-black uppercase">NOITE</div>
                        <div className="text-[7px] text-text-muted uppercase">Nublado (19°C)</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Middle Section: Efetivo and Machinery */}
              <div className="grid grid-cols-2 gap-8">
                {/* Efetivo */}
                <div className="space-y-4">
                  <div className="bg-slate-50 px-4 py-2 border-l-4 border-[#1e3a8a] flex items-center gap-2">
                    <Users size={14} className="text-[#1e3a8a]" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">EFETIVO</span>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      <div className="text-center p-2 bg-white rounded-lg border border-slate-100">
                        <div className="text-[7px] font-bold text-text-muted uppercase mb-1">EMPRESAS</div>
                        <div className="text-lg font-black text-text-primary">03</div>
                      </div>
                      <div className="text-center p-2 bg-white rounded-lg border border-slate-100">
                        <div className="text-[7px] font-bold text-text-muted uppercase mb-1">FUNCIONÁRIOS</div>
                        <div className="text-lg font-black text-text-primary">15</div>
                      </div>
                      <div className="text-center p-2 bg-white rounded-lg border border-slate-100">
                        <div className="text-[7px] font-bold text-text-muted uppercase mb-1">DIRETOS</div>
                        <div className="text-lg font-black text-text-primary">06</div>
                      </div>
                      <div className="text-center p-2 bg-white rounded-lg border border-slate-100">
                        <div className="text-[7px] font-bold text-text-muted uppercase mb-1">INDIRETOS</div>
                        <div className="text-lg font-black text-text-primary">09</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-x-4 gap-y-2 text-[8px] font-bold uppercase text-text-secondary">
                      <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#1e3a8a]" /> 01-Engenheiro</div>
                      <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#1e3a8a]" /> 05-Pedreiros</div>
                      <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#1e3a8a]" /> 01-Mestre de Obras</div>
                      <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#1e3a8a]" /> 03-Serventes</div>
                      <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#1e3a8a]" /> 01-Estagiário</div>
                      <div className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#1e3a8a]" /> 04-Eletricistas (Terc.)</div>
                    </div>
                  </div>
                </div>

                {/* Machinery */}
                <div className="space-y-4">
                  <div className="bg-slate-50 px-4 py-2 border-l-4 border-[#1e3a8a] flex items-center gap-2">
                    <Wrench size={14} className="text-[#1e3a8a]" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">MÁQUINAS E EQUIPAMENTOS</span>
                  </div>
                  <div className="overflow-hidden rounded-xl border border-slate-100 shadow-sm">
                    <table className="w-full text-left text-[8px] font-bold uppercase">
                      <thead className="bg-slate-50 text-text-muted border-b border-slate-100">
                        <tr>
                          <th className="px-4 py-2">CÓD/ID</th>
                          <th className="px-4 py-2">EQUIPAMENTO</th>
                          <th className="px-4 py-2">QTD</th>
                          <th className="px-4 py-2">STATUS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        <tr>
                          <td className="px-4 py-3">EQP-012</td>
                          <td className="px-4 py-3">Retroescavadeira</td>
                          <td className="px-4 py-3">01</td>
                          <td className="px-4 py-3"><span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100">LOCADO</span></td>
                        </tr>
                        <tr>
                          <td className="px-4 py-3">EQP-005</td>
                          <td className="px-4 py-3">Betoneira 400L</td>
                          <td className="px-4 py-3">02</td>
                          <td className="px-4 py-3"><span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded border border-emerald-100">PRÓPRIO</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Photo Gallery */}
              <div className="space-y-4">
                <div className="bg-slate-50 px-4 py-2 border-l-4 border-[#1e3a8a] flex items-center gap-2">
                  <ImageIcon size={14} className="text-[#1e3a8a]" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-text-primary">REGISTRO FOTOGRÁFICO</span>
                </div>
                <div className="grid grid-cols-4 gap-4">
                  {[
                    { title: 'ELEVAÇÃO ALVENARIA BLOCO A', url: selectedReport.fotos[0] },
                    { title: 'LIMPEZA DO CANTEIRO', url: selectedReport.fotos[1] },
                    { title: 'ORGANIZAÇÃO GERAL', url: selectedReport.fotos[2] },
                    { title: 'FINALIZAÇÃO DA JORNADA', url: selectedReport.fotos[3] },
                  ].map((photo, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="aspect-square rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                        <img src={photo.url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="text-[7px] font-black text-center uppercase text-text-muted tracking-widest">{photo.title}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer Section */}
              <div className="pt-10 border-t-2 border-slate-100 flex items-start gap-10">
                <div className="flex flex-col items-center bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div className="text-[8px] font-bold text-text-muted uppercase">JAN</div>
                  <div className="text-3xl font-black text-[#1e3a8a]">23</div>
                  <div className="text-[8px] font-bold text-text-muted">2026</div>
                </div>
                <div className="flex-1">
                  <p className="text-[10px] text-text-secondary leading-relaxed font-medium italic mb-8">
                    O presente Diário de Obras registra fielmente as atividades executadas na obra acima identificada, incluindo condições climáticas reais, equipe envolvida e registros fotográficos, servindo como documento técnico para fins de fiscalização, auditoria e comprovação legal conforme as normas vigentes do CREA.
                  </p>
                  <div className="flex justify-between items-end">
                    <div>
                      <div className="text-[8px] font-bold text-text-muted uppercase mb-1">RESPONSÁVEL TÉCNICO</div>
                      <div className="text-sm font-black text-text-primary uppercase">{selectedReport.responsavel}</div>
                      <div className="text-[8px] text-text-muted uppercase mb-4">Engenheiro Civil - CREA: PR-159219/D</div>
                      <div className="flex items-center gap-2 text-emerald-600 text-[8px] font-bold uppercase">
                        <CheckCircle2 size={12} /> Assinado Digitalmente em 23/01/2026 - 17:35
                      </div>
                    </div>
                    <div className="text-right text-[7px] font-bold text-text-muted uppercase tracking-widest space-y-1">
                      <div>EVOLUTION EMPREENDIMENTOS IMOBILIÁRIOS E ENGENHARIA LTDA</div>
                      <div>CNPJ: 52.366.733/0001-48</div>
                      <div>Rua Pion. Helena Felipe Abrão, 140 - Parque Hortência II - Maringá-PR</div>
                      <div className="flex items-center justify-end gap-4 text-text-secondary">
                        <span>(44) 98403-2482</span>
                        <span>evengenharia@gmail.com</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3 rounded-b-xl">
              <button onClick={() => setSelectedReport(null)} className="px-8 h-12 rounded-xl border border-slate-200 font-bold text-[11px] uppercase tracking-widest text-text-secondary hover:bg-slate-50 transition-all">
                Fechar Visualização
              </button>
              <button onClick={() => window.print()} className="px-10 h-12 rounded-xl bg-[#1e3a8a] text-white font-bold text-[11px] uppercase tracking-widest shadow-xl shadow-blue-900/20 flex items-center gap-3 hover:scale-105 transition-all">
                <Printer size={16} /> Imprimir Relatório
              </button>
            </div>
          </div>
        </div>
      )}

      <Modal 
        isOpen={!!notification} 
        onClose={() => setNotification(null)} 
        title={notification?.title || ''}
      >
        <div className="space-y-6">
          <p className="text-sm text-text-secondary leading-relaxed">
            {notification?.message}
          </p>
          <button 
            onClick={() => setNotification(null)}
            className="w-full h-12 rounded-xl bg-accent-primary text-white font-bold text-[10px] uppercase tracking-wider shadow-lg shadow-accent-primary/20 hover:bg-accent-primary/90 transition-all"
          >
            Entendido
          </button>
        </div>
      </Modal>
    </div>
  );
}

function ViewModeButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
        active ? "bg-white text-accent-primary shadow-sm" : "text-text-muted hover:text-text-secondary"
      )}
    >
      {icon} {label}
    </button>
  );
}

function ReportCard({ report, mode, onClick }: { report: ReportItem, mode: ViewMode, onClick: () => void }) {
  if (mode === 'list' || mode === 'details') {
    return (
      <div onClick={onClick} className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center gap-6 hover:border-accent-primary/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-text-secondary group-hover:bg-accent-primary/10 group-hover:text-accent-primary transition-all duration-500 border border-slate-100">
          <FileText size={28} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="text-base font-bold text-text-primary truncate group-hover:text-accent-primary transition-colors">{report.obra}</h4>
            <span className="text-[9px] font-mono font-bold text-text-muted">{report.codigo}</span>
            <span className={cn(
              "text-[9px] font-bold px-3 py-1 rounded-full border uppercase tracking-wider",
              report.tipo === 'Mensal' ? "bg-blue-50 text-blue-600 border-blue-100" :
              report.status === 'Finalizado' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"
            )}>
              {report.tipo === 'Mensal' ? 'MENSAL' : report.status}
            </span>
          </div>
          <div className="flex items-center gap-5 text-[11px] text-text-muted font-medium">
            <div className="flex items-center gap-2"><Calendar size={12} className="text-accent-primary" /> {new Date(report.data).toLocaleDateString('pt-BR')}</div>
            <div className="flex items-center gap-2"><HardHat size={12} className="text-accent-primary" /> {report.responsavel}</div>
            <div className="flex items-center gap-2"><Users size={12} className="text-accent-primary" /> {report.efetivo} pessoas</div>
          </div>
        </div>

        {mode === 'details' && (
          <div className="hidden lg:block px-6 border-l border-slate-100 max-w-[300px]">
            <p className="text-[10px] text-text-muted italic line-clamp-2">"{report.atividades}"</p>
          </div>
        )}

        <div className="p-3 rounded-2xl bg-slate-50 text-text-secondary group-hover:text-accent-primary group-hover:bg-accent-primary/10 transition-all border border-slate-100">
          <Eye size={20} />
        </div>
      </div>
    );
  }

  // Grid Modes (Large, Medium, Small)
  const cardSizeClasses = {
    large: "p-6",
    medium: "p-4",
    small: "p-3"
  };

  const iconSize = mode === 'large' ? 24 : mode === 'medium' ? 20 : 16;

  return (
    <div onClick={onClick} className="bg-white border border-slate-200 rounded-[32px] overflow-hidden hover:border-accent-primary/40 hover:shadow-xl hover:-translate-y-2 transition-all duration-300 cursor-pointer group shadow-sm">
      <div className={cn("relative overflow-hidden", mode === 'small' ? "aspect-square" : "aspect-video")}>
        <img src={report.fotos[0]} alt={report.obra} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <div className="text-[9px] font-bold text-white/80 uppercase tracking-widest mb-1">{new Date(report.data).toLocaleDateString('pt-BR')}</div>
          <div className={cn("font-bold text-white truncate", mode === 'small' ? "text-xs" : "text-sm")}>{report.obra}</div>
        </div>
      </div>
      <div className={cardSizeClasses[mode as 'large' | 'medium' | 'small']}>
        {mode !== 'small' && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-[10px] font-bold text-text-muted uppercase tracking-wider">
              <Users size={12} className="text-accent-primary" /> {report.efetivo}
            </div>
            <span className={cn(
              "text-[8px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider",
              report.tipo === 'Mensal' ? "bg-blue-50 text-blue-600 border-blue-100" :
              report.status === 'Finalizado' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"
            )}>
              {report.tipo === 'Mensal' ? 'MENSAL' : report.status}
            </span>
          </div>
        )}
        <div className="text-[10px] text-text-muted font-medium truncate mb-4">Resp: {report.responsavel}</div>
        <button className="w-full py-2 rounded-xl bg-slate-50 text-text-secondary group-hover:bg-accent-primary group-hover:text-white font-bold text-[9px] uppercase tracking-widest transition-all flex items-center justify-center gap-2">
          <Eye size={iconSize} /> {mode !== 'small' && "Visualizar"}
        </button>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, trend, color }: { icon: React.ReactNode, label: string, value: string, subValue: string, trend: string, color: string }) {
  const colorClasses: Record<string, string> = {
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    emerald: "text-emerald-600 bg-emerald-50 border-emerald-100",
    accent: "text-accent-primary bg-accent-primary/5 border-accent-primary/10",
    amber: "text-amber-600 bg-amber-50 border-amber-100"
  };

  return (
    <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm hover:shadow-md transition-all group">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform group-hover:scale-110", colorClasses[color])}>
          {icon}
        </div>
        <div className={cn("text-[10px] font-bold px-2 py-0.5 rounded-lg border", colorClasses[color])}>
          {trend}
        </div>
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-widest text-text-muted font-bold mb-1">{label}</div>
        <div className="text-3xl font-display text-text-primary tracking-tight mb-1">{value}</div>
        <div className="text-[10px] text-text-muted font-medium">{subValue}</div>
      </div>
    </div>
  );
}
