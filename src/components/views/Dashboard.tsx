import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  HardHat, 
  Users, 
  BarChart3, 
  FileText, 
  Building2, 
  Wallet, 
  ShieldAlert, 
  Bell, 
  Clock, 
  AlertTriangle,
  PlusCircle,
  Boxes,
  Wrench,
  ChevronRight,
  MapPin,
  Calendar,
  Activity,
  ExternalLink,
  Map as MapIcon,
  LayoutGrid,
  CheckCircle2,
  X,
  ChevronDown,
  Check,
  Search,
  Filter
} from 'lucide-react';
import { cn, formatNumber, formatCurrency } from '@/src/lib/utils';
import { Obra } from '@/src/types';
import { WeatherWidget } from '@/src/components/common/WeatherWidget';
import { useClickOutside } from '@/src/hooks/useClickOutside';

function QuickActionButton({ icon, label, color, onClick }: { icon: React.ReactNode, label: string, color: string, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      title={label}
      className="flex flex-col items-center justify-center gap-2 p-4 bg-white border border-slate-200 rounded-2xl transition-all duration-300 hover:border-accent-primary hover:shadow-md group active:scale-95"
    >
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-110", color)}>
        {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary group-hover:text-accent-primary">{label}</span>
    </button>
  );
}

const OBRAS_MOCK: Obra[] = [
  { 
    id: '1', 
    codigo: '001', 
    nome: 'Residencial Torre Âncora', 
    cidade: 'Maringá', 
    estado: 'PR',
    logradouro: 'Av. Tiradentes',
    numero: '1200',
    bairro: 'Centro',
    cep: '87013-000',
    status: 'Em Execução', 
    progresso: 84, 
    responsavel: 'Carlos Lima', 
    area: '12.500',
    etapa: 'Acabamento',
    dias: 420,
    situacao: 'EM DIA',
    dataInicio: '2024-01-15',
    previsaoEncerramento: '2025-12-20',
    empresasVinculadas: ['1', '2', '3'],
    funcionariosVinculados: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    responsaveisExecucao: [{ nome: 'Eng. Carlos Lima', cpf: '000.000.000-00', crea: '12345-D/PR', vinculo: 'CLT' }],
    foto: 'https://picsum.photos/seed/ancora/1200/400',
    createdAt: '' 
  },
  { 
    id: '2', 
    codigo: '002', 
    nome: 'Centro Comercial Novo Mundo', 
    cidade: 'Sarandi', 
    estado: 'PR',
    logradouro: 'Rua das Flores',
    numero: '450',
    bairro: 'Jardim Independência',
    cep: '87111-000',
    status: 'Em Execução', 
    progresso: 61, 
    responsavel: 'Ana Souza', 
    area: '8.200',
    etapa: 'Estrutura',
    dias: 180,
    situacao: 'EM DIA',
    dataInicio: '2024-06-10',
    previsaoEncerramento: '2026-03-15',
    empresasVinculadas: ['1', '2'],
    funcionariosVinculados: ['1', '2', '3', '4', '5'],
    responsaveisExecucao: [{ nome: 'Enga. Ana Souza', cpf: '111.111.111-11', crea: '54321-D/PR', vinculo: 'CLT' }],
    foto: 'https://picsum.photos/seed/mundo/1200/400',
    createdAt: '' 
  },
  { 
    id: '3', 
    codigo: '003', 
    nome: 'Galpão Industrial BL-7', 
    cidade: 'Paiçandu', 
    estado: 'PR',
    logradouro: 'Rodovia PR-317',
    numero: 'KM 12',
    bairro: 'Distrito Industrial',
    cep: '87160-000',
    status: 'Paralisada', 
    progresso: 47, 
    responsavel: 'Ricardo Melo', 
    area: '25.000',
    etapa: 'Fundação',
    dias: 95,
    situacao: 'EM ATRASO',
    dataInicio: '2024-09-01',
    previsaoEncerramento: '2025-08-30',
    empresasVinculadas: ['1'],
    funcionariosVinculados: ['1', '2'],
    responsaveisExecucao: [{ nome: 'Eng. Ricardo Melo', cpf: '222.222.222-22', crea: '98765-D/PR', vinculo: 'Terceirizado' }],
    foto: 'https://picsum.photos/seed/galpao/1200/400',
    createdAt: '' 
  },
  { 
    id: '4', 
    codigo: '004', 
    nome: 'Ed. Corporativo Sunrise', 
    cidade: 'Maringá', 
    estado: 'PR',
    logradouro: 'Av. Brasil',
    numero: '2500',
    bairro: 'Zona 01',
    cep: '87013-000',
    status: 'Em Execução', 
    progresso: 72, 
    responsavel: 'Patrícia Rocha', 
    area: '15.800',
    etapa: 'Alvenaria',
    dias: 310,
    situacao: 'EM DIA',
    dataInicio: '2024-03-20',
    previsaoEncerramento: '2026-01-10',
    empresasVinculadas: ['1', '2', '3', '4'],
    funcionariosVinculados: ['1', '2', '3', '4', '5', '6', '7', '8'],
    responsaveisExecucao: [{ nome: 'Enga. Patrícia Rocha', cpf: '333.333.333-33', crea: '67890-D/PR', vinculo: 'CLT' }],
    foto: 'https://picsum.photos/seed/sunrise/1200/400',
    createdAt: '' 
  },
];

export function DashboardView({ setActivePage, selectedObraId, setSelectedObraId }: { setActivePage: (page: any) => void, selectedObraId: string | null, setSelectedObraId: (id: string | null) => void }) {
  const [selectedObra, setSelectedObra] = useState<Obra>(
    (selectedObraId ? OBRAS_MOCK.find(o => o.id === selectedObraId) : null) || OBRAS_MOCK[0]
  );
  const [showObraSelector, setShowObraSelector] = useState(false);
  const [obraSearch, setObraSearch] = useState('');
  const obraSelectorRef = useRef<HTMLDivElement>(null);

  useClickOutside(obraSelectorRef as React.RefObject<HTMLElement>, () => {
    setShowObraSelector(false);
    setObraSearch('');
  });

  const filteredObras = OBRAS_MOCK.filter(o => 
    o.nome.toLowerCase().includes(obraSearch.toLowerCase()) ||
    o.cidade.toLowerCase().includes(obraSearch.toLowerCase()) ||
    o.codigo?.toLowerCase().includes(obraSearch.toLowerCase())
  );

  const handleObraChange = (id: string) => {
    const obra = OBRAS_MOCK.find(o => o.id === id);
    if (obra) {
      setSelectedObra(obra);
      setSelectedObraId(id);
      setShowObraSelector(false);
      setObraSearch('');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <div 
        className={cn(
          "bg-white border border-slate-200 rounded-2xl p-8 relative shadow-sm transition-all duration-300",
          showObraSelector ? "z-[60]" : "z-10"
        )}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-black mb-1.5 flex items-center gap-2">
              <Activity size={14} />
              <span>Painel de BI · Gestão Estratégica</span>
            </div>
            <h1 className="font-display text-[42px] tracking-[3px] text-text-primary leading-[1] mb-2">Painel de Controle</h1>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
                <Clock size={12} className="text-accent-primary" />
                Sincronizado agora
              </span>
              <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                <Activity size={12} />
                Sistema Operacional
              </span>
            </div>
          </div>

          <div className="hidden md:block flex-1 max-w-4xl mx-auto">
            <WeatherWidget city={selectedObra.cidade} variant="header" />
          </div>
          
          <div className="flex flex-col gap-2 min-w-[320px] relative" ref={obraSelectorRef}>
            <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-1.5 ml-1">
              <MapPin size={12} className="text-accent-primary" /> Pesquisar & Selecionar Obra
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={16} className={cn("transition-colors", obraSearch ? "text-accent-primary" : "text-slate-400")} />
              </div>
              <input 
                type="text"
                placeholder={showObraSelector ? "Digite o nome da obra..." : selectedObra.nome}
                value={obraSearch}
                onChange={(e) => {
                  setObraSearch(e.target.value);
                  setShowObraSelector(true);
                }}
                onFocus={() => setShowObraSelector(true)}
                className="w-full pl-11 pr-10 h-12 bg-slate-50 border border-slate-200 rounded-xl font-bold text-xs hover:border-accent-primary focus:border-accent-primary focus:ring-4 focus:ring-accent-primary/5 focus:bg-white transition-all outline-none shadow-sm"
              />
              <div className="absolute inset-y-0 right-0 pr-4 flex items-center cursor-pointer" onClick={() => setShowObraSelector(!showObraSelector)}>
                <ChevronDown size={16} className={cn("text-slate-400 transition-transform duration-300", showObraSelector && "rotate-180")} />
              </div>
            </div>

            <AnimatePresence>
              {showObraSelector && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full left-0 right-0 mt-3 bg-white border border-slate-200 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] z-[100] overflow-hidden"
                >
                  <div className="p-2 max-h-[380px] overflow-y-auto scrollbar-thin">
                    <div className="px-3 py-2 border-b border-slate-50 mb-1">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                        {filteredObras.length} {filteredObras.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
                      </span>
                    </div>
                    {filteredObras.length > 0 ? (
                      filteredObras.map(obra => (
                        <button
                          key={obra.id}
                          onClick={() => handleObraChange(obra.id)}
                          className={cn(
                            "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all text-left mb-1 group",
                            selectedObra.id === obra.id 
                              ? "bg-accent-primary text-white shadow-lg shadow-accent-primary/20" 
                              : "text-slate-600 hover:bg-slate-50 hover:text-accent-primary"
                          )}
                        >
                          <div className="flex flex-col">
                            <span className={cn(
                              "text-[11px] font-black uppercase tracking-widest",
                              selectedObra.id === obra.id ? "text-white" : "text-slate-800"
                            )}>
                              {obra.nome}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5 opacity-70">
                              <span className="text-[9px] font-bold">{obra.cidade}/{obra.estado}</span>
                              <span className="text-[8px] font-mono px-1.5 py-0.5 bg-black/10 rounded uppercase">{obra.status}</span>
                            </div>
                          </div>
                          {selectedObra.id === obra.id ? <CheckCircle2 size={16} /> : <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />}
                        </button>
                      ))
                    ) : (
                      <div className="p-10 text-center">
                        <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mx-auto mb-4">
                          <Search size={28} />
                        </div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[2px]">Nenhuma obra corresponde à sua busca</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-[300px] bg-gradient-to-l from-accent-primary/5 to-transparent pointer-events-none rounded-r-2xl" />
      </div>

      {/* Obra Summary Section */}
      <motion.div 
        key={selectedObra.id}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white border border-slate-200 rounded-[32px] shadow-sm overflow-hidden"
      >
        {/* Banner & Cover Photo */}
        <div className="h-48 relative overflow-hidden bg-slate-100">
          {selectedObra.foto ? (
            <img src={selectedObra.foto} alt={selectedObra.nome} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300">
              <HardHat size={64} strokeWidth={1} />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <div className="absolute bottom-6 left-8 right-8">
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full bg-accent-primary text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-accent-primary/20">
                CNO: {selectedObra.codigo || selectedObra.cno || '---'}
              </span>
              <span className={cn(
                "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border backdrop-blur-md",
                selectedObra.status === 'Em Execução' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : 
                selectedObra.status === 'Paralisada' ? "bg-red-500/20 text-red-400 border-red-500/30" :
                "bg-white/10 text-white border-white/20"
              )}>
                {selectedObra.status}
              </span>
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight leading-none">{selectedObra.nome}</h2>
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Address & Map */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Address Section */}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <MapPin size={12} className="text-accent-primary" /> Endereço Detalhado
                </label>
                <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 space-y-2">
                  <p className="text-sm font-bold text-slate-700">{selectedObra.logradouro}, {selectedObra.numero}</p>
                  <p className="text-xs text-slate-500 font-medium">{selectedObra.bairro} - {selectedObra.cidade}/{selectedObra.estado}</p>
                  <p className="text-xs text-slate-400 font-mono">CEP: {selectedObra.cep || '---'}</p>
                </div>
                
                {/* Map Placeholder */}
                <div className="aspect-video rounded-3xl bg-slate-100 border border-slate-200 overflow-hidden relative group cursor-pointer">
                  <img 
                    src={`https://picsum.photos/seed/${selectedObra.id}/600/400?blur=2`} 
                    className="w-full h-full object-cover opacity-50 grayscale group-hover:grayscale-0 transition-all duration-500" 
                    alt="Mapa"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 group-hover:text-accent-primary transition-colors">
                    <MapIcon size={32} strokeWidth={1.5} className="mb-2" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Visualizar no Mapa</span>
                  </div>
                </div>
              </div>

              {/* Technical Responsibility & Schedule */}
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                    <HardHat size={12} className="text-accent-primary" /> Responsabilidade Técnica
                  </label>
                  <div className="flex items-start gap-4 p-5 rounded-3xl bg-white border border-slate-100 shadow-sm">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                      <Users size={24} />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-800 uppercase tracking-tight">
                        {selectedObra.responsaveisExecucao?.[0]?.nome || selectedObra.responsavel}
                      </p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Responsável Técnico</p>
                      {selectedObra.responsaveisExecucao?.[0]?.crea && (
                        <p className="text-[10px] font-mono text-blue-600 mt-1">CREA: {selectedObra.responsaveisExecucao[0].crea}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                    <Calendar size={12} className="text-accent-primary" /> Cronograma
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Clock size={10} /> Início</div>
                      <div className="text-xs font-bold text-slate-700">{selectedObra.dataInicio ? new Date(selectedObra.dataInicio).toLocaleDateString('pt-BR') : '---'}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Calendar size={10} /> Previsão</div>
                      <div className="text-xs font-bold text-slate-700">{selectedObra.previsaoEncerramento ? new Date(selectedObra.previsaoEncerramento).toLocaleDateString('pt-BR') : '---'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Statistics */}
            <div className="space-y-6">
              <div className="p-6 rounded-[24px] bg-slate-900 text-white relative overflow-hidden shadow-lg">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Avanço Físico</label>
                    <span className="text-2xl font-black text-accent-primary">{formatNumber(selectedObra.progresso)}%</span>
                  </div>
                  <div className="h-3 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${selectedObra.progresso}%` }}
                      transition={{ duration: 1.5, ease: "circOut" }}
                      className="h-full bg-gradient-to-r from-accent-primary to-[#c07010] rounded-full"
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full shadow-lg",
                        selectedObra.situacao === 'EM ATRASO' ? "bg-red-500 animate-pulse" : "bg-emerald-500"
                      )} />
                      <span className="text-[10px] font-black uppercase tracking-widest">{selectedObra.situacao || 'EM DIA'}</span>
                    </div>
                    <div className="text-[10px] font-bold text-white/40">{selectedObra.dias || 0} dias decorridos</div>
                  </div>
                </div>
                <Activity size={100} className="absolute -right-6 -bottom-6 text-white/5 rotate-12" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center">
                  <Users size={18} className="text-blue-500 mb-2" />
                  <div className="text-base font-black text-slate-800">{formatNumber((selectedObra.funcionariosVinculados || []).length)}</div>
                  <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Equipe</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center">
                  <LayoutGrid size={18} className="text-emerald-500 mb-2" />
                  <div className="text-base font-black text-slate-800">{formatNumber(selectedObra.area)}</div>
                  <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Área (m²)</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center">
                  <Building2 size={18} className="text-purple-500 mb-2" />
                  <div className="text-base font-black text-slate-800">{formatNumber((selectedObra.empresasVinculadas || []).length)}</div>
                  <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Empresas</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center text-center">
                  <ShieldAlert size={18} className="text-orange-500 mb-2" />
                  <div className="text-base font-black text-slate-800">{formatNumber(0)}</div>
                  <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Segurança</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        <QuickActionButton onClick={() => setActivePage('rdo')} icon={<PlusCircle size={18} />} label="Novo RDO" color="bg-accent-primary" />
        <QuickActionButton onClick={() => setActivePage('colaboradores')} icon={<Users size={18} />} label="Novo Colab." color="bg-blue-500" />
        <QuickActionButton onClick={() => setActivePage('obras')} icon={<Building2 size={18} />} label="Nova Obra" color="bg-indigo-500" />
        <QuickActionButton onClick={() => setActivePage('almoxarifado')} icon={<Boxes size={18} />} label="Entrada Est." color="bg-emerald-500" />
        <QuickActionButton onClick={() => setActivePage('maquinas')} icon={<Wrench size={18} />} label="Manutenção" color="bg-orange-500" />
        <QuickActionButton onClick={() => setActivePage('rdorelatorio')} icon={<FileText size={18} />} label="Relatórios" color="bg-slate-700" />
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={<HardHat size={16} />} value={formatNumber(7, 0)} label="Obras Ativas" trend={`+${formatNumber(2, 0)} este mês`} trendUp />
        <KPICard icon={<Users size={16} />} value={formatNumber(134, 0)} label="Colaboradores" trend={`+${formatNumber(8, 0)} esta semana`} trendUp />
        <KPICard icon={<BarChart3 size={16} />} value={`${formatNumber(68)}%`} label="Avanço Médio" trend={`-${formatNumber(2)}% vs planejado`} />
        <KPICard icon={<FileText size={16} />} value={formatNumber(23, 0)} label="RDOs Pendentes" trend="Requer atenção" warning />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Obras em Andamento */}
        <div className="dash-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[12.5px] font-bold text-text-primary flex items-center gap-2">
              <Building2 size={12} className="text-accent-primary" /> Obras em Andamento
            </h3>
            <button className="text-[10.5px] text-accent-primary hover:underline flex items-center gap-1">
              Ver todas
            </button>
          </div>
          <div className="space-y-3">
            {OBRAS_MOCK.map(obra => (
              <div key={obra.id} className="flex items-center gap-3">
                <div className="w-[3px] h-9 rounded-full shrink-0" style={{ backgroundColor: obra.status === 'Paralisada' ? '#e05050' : '#e8a020' }} />
                <div className="flex-1 min-width-0">
                  <div className="text-xs font-bold text-text-primary truncate">{obra.nome}</div>
                  <div className="text-[10px] text-text-muted mt-0.5">{obra.cidade} · {obra.responsavel}</div>
                </div>
                <div className="flex flex-col items-end gap-1 min-w-[120px]">
                  <div className="font-mono text-xs font-bold text-text-secondary">{formatNumber(obra.progresso)}%</div>
                  <div className="obra-bar-wrap">
                    <div className="obra-bar" style={{ width: `${obra.progresso}%`, backgroundColor: obra.status === 'Paralisada' ? '#e05050' : '#e8a020' }} />
                  </div>
                  <div className={cn(
                    "text-[9px] font-bold tracking-[0.5px] px-2 py-0.5 rounded-full",
                    obra.status === 'Paralisada' ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500"
                  )}>
                    {obra.status === 'Paralisada' ? 'Atrasada' : 'No prazo'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Financeiro Resumo */}
        <div className="dash-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[12.5px] font-bold text-text-primary flex items-center gap-2">
              <Wallet size={12} className="text-accent-primary" /> Financeiro
            </h3>
            <div className="text-[10px] font-bold tracking-[0.5px] px-2.5 py-1 rounded-full bg-green-500/10 text-green-500">Saudável</div>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative w-[110px] h-[110px] shrink-0">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="48" fill="none" stroke="#1e2d3d" strokeWidth="14"/>
                <circle cx="60" cy="60" r="48" fill="none" stroke="#e8a020" strokeWidth="14" strokeDasharray="301 424" strokeDashoffset="106" strokeLinecap="round"/>
                <circle cx="60" cy="60" r="48" fill="none" stroke="#2a3f58" strokeWidth="14" strokeDasharray="123 424" strokeDashoffset="-195" strokeLinecap="round"/>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="font-display text-lg font-bold text-accent-primary">{formatNumber(71)}%</div>
                <div className="text-[8px] text-text-muted">executado</div>
              </div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <FinanceItem label="Executado" value={formatCurrency(4200000)} color="#e8a020" />
              <FinanceItem label="Orçado" value={formatCurrency(5900000)} color="#2a3f58" />
              <FinanceItem label="A Receber" value={formatCurrency(1100000)} color="#4adb8a" />
              <FinanceItem label="A Pagar" value={formatCurrency(680000)} color="#e05050" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* SESMT */}
        <div className="dash-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[12.5px] font-bold text-text-primary flex items-center gap-2">
              <ShieldAlert size={12} className="text-accent-primary" /> SESMT · Segurança
            </h3>
            <div className="text-[10px] font-bold tracking-[0.5px] px-2.5 py-1 rounded-full bg-accent-primary/10 text-accent-primary">1 alerta</div>
          </div>
            <div className="grid grid-cols-4 gap-2 mb-4">
              <SESMTCircle label="EPIs em dia" value={`${formatNumber(98)}%`} pct={98} color="#4adb8a" />
              <SESMTCircle label="DDS semana" value={`${formatNumber(100)}%`} pct={100} color="#4adb8a" />
              <SESMTCircle label="PGR atual." value={`${formatNumber(72)}%`} pct={72} color="#ffa03c" />
              <SESMTCircle label="CATs abertas" value={formatNumber(0)} pct={0} color="#e05050" />
            </div>
          <div className="bg-accent-primary/10 border border-accent-primary/20 rounded-lg p-3 flex items-center gap-2.5 text-[11px] text-accent-secondary">
            <AlertTriangle size={14} />
            EPIs vencem em 5 dias · Obra Centro Comercial
          </div>
        </div>

        {/* Alertas */}
        <div className="dash-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[12.5px] font-bold text-text-primary flex items-center gap-2">
              <Bell size={12} className="text-accent-primary" /> Alertas e Pendências
            </h3>
            <div className="text-[10px] font-bold tracking-[0.5px] px-2.5 py-1 rounded-full bg-red-500/10 text-red-500">6 itens</div>
          </div>
          <div className="space-y-2">
            <AlertItem title="RDO em atraso · Galpão BL-7" desc="3 dias sem registro · Eng. Ricardo Melo" tag="Urgente" color="red" />
            <AlertItem title="Estoque crítico · Cimento CP-II" desc="18 sacos restantes · mínimo: 50" tag="Estoque" color="orange" />
            <AlertItem title="Fatura pendente · Aço Sul" desc="R$ 48.200,00 · vence em 3 dias" tag="Financeiro" color="yellow" />
          </div>
        </div>

        {/* Equipe */}
        <div className="dash-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[12.5px] font-bold text-text-primary flex items-center gap-2">
              <Users size={12} className="text-accent-primary" /> Equipe em Campo
            </h3>
            <div className="text-[10px] font-bold tracking-[0.5px] px-2.5 py-1 rounded-full bg-green-500/10 text-green-500">134 ativos</div>
          </div>
          <div className="space-y-3">
            <TeamBar label="Pedreiros" value={42} pct={80} />
            <TeamBar label="Serventes" value={31} pct={60} />
            <TeamBar label="Armadores" value={18} pct={35} />
            <TeamBar label="Eletricistas" value={14} pct={27} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function KPICard({ icon, value, label, trend, trendUp, warning }: { icon: React.ReactNode, value: string, label: string, trend: string, trendUp?: boolean, warning?: boolean }) {
  return (
    <div className={cn("kpi-card", warning && "border-red-200 bg-red-50/30")}>
      <div className={cn(
        "w-10 h-10 rounded-lg flex items-center justify-center mb-3.5 shadow-sm",
        warning ? "bg-red-100 text-red-600" : "bg-accent-primary/10 text-accent-primary"
      )}>
        {icon}
      </div>
      <div className="font-display text-[32px] text-text-primary leading-none tracking-tight">{value}</div>
      <div className="text-[11px] text-text-muted uppercase tracking-[1px] mt-1 font-semibold">{label}</div>
      <div className={cn("text-[11px] mt-2 flex items-center gap-1 font-bold", trendUp ? "text-emerald-600" : warning ? "text-red-600" : "text-text-muted")}>
        {trend}
      </div>
    </div>
  );
}

function FinanceItem({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="flex items-center gap-3 p-2 rounded-xl border border-slate-50 bg-slate-50/30">
      <div className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: color }} />
      <div>
        <div className="text-[9px] text-text-muted uppercase font-bold tracking-wider">{label}</div>
        <div className="text-xs font-bold font-mono text-text-primary">{value}</div>
      </div>
    </div>
  );
}

function SESMTCircle({ label, value, pct, color }: { label: string, value: string, pct: number, color: string }) {
  const circumference = 151;
  const offset = circumference - (circumference * pct / 100);
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="sesmt-circle">
        <svg viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="24" fill="none" stroke="#f1f5f9" strokeWidth="6"/>
          <circle cx="30" cy="30" r="24" fill="none" stroke={color} strokeWidth="6" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-1000" />
        </svg>
        <span style={{ color }} className="font-bold">{value}</span>
      </div>
      <div className="text-[9px] text-text-muted text-center font-bold uppercase tracking-tighter leading-tight">{label}</div>
    </div>
  );
}

function AlertItem({ title, desc, tag, color }: { title: string, desc: string, tag: string, color: 'red' | 'orange' | 'yellow' }) {
  const colorMap = {
    red: "bg-red-50 border-red-100 text-red-600",
    orange: "bg-orange-50 border-orange-100 text-orange-600",
    yellow: "bg-yellow-50 border-yellow-100 text-yellow-600"
  };
  return (
    <div className={cn("flex items-center gap-3 p-3 rounded-xl border transition-all hover:shadow-sm", colorMap[color])}>
      <div className="w-8 h-8 rounded-lg bg-white/50 flex items-center justify-center shrink-0 shadow-sm"><Clock size={14} /></div>
      <div className="flex-1 min-width-0">
        <div className="text-[11.5px] font-bold text-text-primary truncate">{title}</div>
        <div className="text-[10px] text-text-muted mt-0.5 truncate">{desc}</div>
      </div>
      <div className="text-[9px] font-black uppercase tracking-[0.6px] px-2 py-0.5 rounded-md bg-white/80 border border-current/10">{tag}</div>
    </div>
  );
}

function TeamBar({ label, value, pct }: { label: string, value: number, pct: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-[11px] font-bold text-text-secondary w-[86px] shrink-0">{label}</div>
      <div className="flex-1 h-[8px] bg-slate-100 rounded-full overflow-hidden shadow-inner">
        <div className="h-full bg-gradient-to-r from-accent-primary to-[#c07010] rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
      </div>
      <div className="text-xs font-bold font-mono text-accent-primary w-7 text-right">{formatNumber(value)}</div>
    </div>
  );
}
