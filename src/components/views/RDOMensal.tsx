import React from 'react';
import { 
  Printer, 
  Bell, 
  MessageCircle, 
  ChevronLeft, 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  Users, 
  Tractor, 
  Calendar,
  CheckCircle2,
  CloudRain,
  Zap,
  ShieldCheck,
  BarChart3,
  PieChart as PieChartIcon,
  Layout
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip 
} from 'recharts';
import { Page } from '@/src/types';
import { cn, formatNumber } from '@/src/lib/utils';

interface RDOMensalViewProps {
  setActivePage: (page: Page) => void;
}

const PROGRESS_DATA = [
  { name: 'Realizado', value: 4.9 },
  { name: 'Restante', value: 95.1 },
];

const ETAPAS_DATA = [
  { name: 'Mobilização', value: 80, color: '#3b82f6' },
  { name: 'Fundações', value: 8, color: '#10b981' },
  { name: 'Terraplenagem', value: 15, color: '#60a5fa' },
];

const ULTIMAS_ETAPAS = [
  { etapa: 'ESTRUTURA - BLOCO B', progresso: 75, data: '12/03/2026', color: '#1e3a8a' },
  { etapa: 'INSTALAÇÕES SUBTERRÂNEAS', progresso: 40, data: '15/05/2026', color: '#10b981' },
  { etapa: 'REVESTIMENTO EXTERNO', progresso: 12, data: '10/11/2026', color: '#94a3b8' },
  { etapa: 'PAISAGISMO INICIAL', progresso: 5, data: '20/12/2026', color: '#cbd5e1' },
];

export function RDOMensalView({ setActivePage }: RDOMensalViewProps) {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Toolbar */}
      <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <button 
          onClick={() => setActivePage('rdorelatorio')}
          className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors"
        >
          <ChevronLeft size={20} />
          <span className="font-medium">Voltar para Gerenciamento</span>
        </button>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 uppercase tracking-widest">
            <Layout size={14} />
            Modo Visualização: A4 Retrato
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <button className="flex-1 bg-[#1e3a8a] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-opacity-90 transition-all shadow-lg shadow-blue-900/20">
          <Printer size={24} />
          Imprimir Relatório
        </button>
        <button className="flex-1 bg-[#1e3a8a] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-opacity-90 transition-all shadow-lg shadow-blue-900/20">
          <Bell size={24} />
          Enviar via Notificação
        </button>
        <button className="flex-1 bg-[#2563eb] text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 hover:bg-opacity-90 transition-all shadow-lg shadow-blue-900/20">
          <MessageCircle size={24} />
          Enviar via WhatsApp
        </button>
      </div>

      {/* Main Report Container */}
      <div className="bg-white border border-slate-200 shadow-2xl rounded-sm overflow-hidden min-h-[1400px] flex flex-col">
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex justify-between items-start">
          <div className="flex gap-4">
            <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded flex items-center justify-center text-[10px] text-slate-400 font-bold text-center p-2">
              LOGOTIPO EMPRESA
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-800 leading-tight">EVOLUTION EMPREENDIMENTOS</h1>
              <p className="text-sm font-bold text-blue-600">OBRA: PIAZZA D'ITÁLIA</p>
              <p className="text-[10px] text-slate-400 uppercase">AV. DAS TORRES, 1500 - CENTRO - MARINGÁ-PR</p>
            </div>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-black text-slate-800 leading-tight">DESEMPENHO &</h2>
            <h2 className="text-2xl font-black text-slate-800 leading-tight">ANÁLISE DE IMPACTO</h2>
            <div className="mt-2 inline-block bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-full">
              JANEIRO 2026 - FINAL
            </div>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-5 divide-x divide-slate-100 border-b border-slate-100">
          <div className="p-6 text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Status Geral</p>
            <p className="text-2xl font-black text-blue-600">{formatNumber(4.9)}%</p>
          </div>
          <div className="p-6 text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">IDP (Prazo)</p>
            <p className="text-2xl font-black text-green-600">{formatNumber(1.02)}</p>
          </div>
          <div className="p-6 text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Desvio Crítico</p>
            <p className="text-2xl font-black text-green-600">+{formatNumber(1)}dia</p>
          </div>
          <div className="p-6 text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Efetivo Real</p>
            <p className="text-2xl font-black text-slate-800">{formatNumber(58)}/{formatNumber(60)}</p>
          </div>
          <div className="p-6 text-center">
            <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Meta do Ciclo</p>
            <p className="text-2xl font-black text-slate-800">{formatNumber(5.2)}%</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="p-8 grid grid-cols-3 gap-8 border-b border-slate-100">
          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase text-center">Progresso Total</h3>
            <div className="h-48 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PROGRESS_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={0}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    <Cell fill="#3b82f6" />
                    <Cell fill="#f1f5f9" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-slate-800 leading-none">{formatNumber(4.9)}<span className="text-lg">%</span></span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Geral</span>
              </div>
            </div>
            <div className="flex justify-center gap-4 text-[10px] font-bold uppercase">
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Programado</div>
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Realizado</div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase text-center">Etapas de Obra</h3>
            <div className="h-48 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ETAPAS_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {ETAPAS_DATA.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <PieChartIcon size={24} className="text-slate-300" />
                <span className="text-[8px] font-bold text-slate-400 uppercase mt-1">Status por<br/>camada</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[9px] font-bold uppercase">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-600"></div> Mobilização</div>
                <span>{formatNumber(80)}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-300"></div> Dias Totais</div>
                <span>{formatNumber(364)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-600"></div> Fundações</div>
                <span>{formatNumber(8)}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-400"></div> Decorridos</div>
                <span>{formatNumber(18)}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Terraplenagem</div>
                <span>{formatNumber(15)}%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"></div> Trabalhados</div>
                <span>{formatNumber(15)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase">Últimas Etapas Lançadas</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-[1fr_120px_60px] text-[8px] font-black text-slate-400 uppercase border-b border-slate-100 pb-1">
                <span>Etapa</span>
                <span>Progresso</span>
                <span className="text-right">Data Prev. Concl.</span>
              </div>
              {ULTIMAS_ETAPAS.map((item, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_120px_60px] items-center gap-2">
                  <span className="text-[9px] font-bold text-slate-700 leading-tight">{item.etapa}</span>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full" 
                      style={{ width: `${item.progresso}%`, backgroundColor: item.color }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black text-slate-800">{formatNumber(item.progresso)}%</span>
                    <span className="text-[8px] font-bold text-slate-400">{item.data}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Info Grid */}
        <div className="p-8 grid grid-cols-3 gap-8 border-b border-slate-100 bg-slate-50/30">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
              <Calendar size={14} className="text-blue-600" />
              Cronograma Detalhado
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">Início da Obra:</span>
                <span className="text-slate-800 font-black">02/01/2026</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">Término da Obra:</span>
                <span className="text-slate-800 font-black">31/12/2026</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">Tempo Decorrido:</span>
                <span className="text-blue-600 font-black">{formatNumber(18)} DIAS</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
              <Zap size={14} className="text-blue-600" />
              Etapas Críticas
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">Fundações e Infra:</span>
                <span className="text-green-600 font-black">{formatNumber(8)}%</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">Hidrossanitárias:</span>
                <span className="text-slate-400 font-black">NÃO INICIADO</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">IDP Projetado:</span>
                <span className="text-slate-800 font-black">{formatNumber(1.02)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
              <BarChart3 size={14} className="text-blue-600" />
              Produtividade
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">Frentes Ativas:</span>
                <span className="text-slate-800 font-black">{formatNumber(4)} EQUIPES</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">Taxa de Erro:</span>
                <span className="text-green-600 font-black">{formatNumber(0.2)}%</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-slate-400 font-bold">SPI (Geral):</span>
                <span className="text-slate-800 font-black">{formatNumber(1.01)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Workforce & Assets */}
        <div className="p-8 grid grid-cols-2 gap-8 border-b border-slate-100">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
              <Users size={14} className="text-blue-600" />
              Média do Efetivo Diário
            </div>
            <div className="grid grid-cols-3 gap-px bg-slate-100 border border-slate-100 rounded overflow-hidden">
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Engenheiro</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(1)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Mestre</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(1)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Pedreiros</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(12)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Serventes</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(22.5)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Operadores</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(4)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">ADM / SEG.</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(2)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase">
              <Tractor size={14} className="text-blue-600" />
              Ativos em Operação
            </div>
            <div className="grid grid-cols-3 gap-px bg-slate-100 border border-slate-100 rounded overflow-hidden">
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Escavadeiras</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(2)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Caminhões</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(3.5)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Pá Carregadeira</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(1)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Compactadores</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(2)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Geradores</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(1)}</p>
              </div>
              <div className="bg-white p-3 text-center">
                <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Betoneira</p>
                <p className="text-sm font-black text-slate-800">{formatNumber(1)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Planning & Mitigation */}
        <div className="p-8 space-y-4 border-b border-slate-100">
          <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest">Planejamento Preventivo e Mitigação</h3>
          <div className="grid grid-cols-[1fr_240px] gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[10px] font-black text-blue-600 uppercase">
                <CheckCircle2 size={14} />
                Ações Prioritárias
              </div>
              <div className="space-y-2">
                <div className="flex gap-4 p-3 bg-blue-50/50 rounded border-l-4 border-blue-600">
                  <span className="text-[10px] font-black text-blue-600">20/01/26</span>
                  <div>
                    <p className="text-[10px] font-black text-slate-800">Conclusão da rede de drenagem pluvial do canteiro</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Impacto: Prevenção de alagamentos em fevereiro</p>
                  </div>
                </div>
                <div className="flex gap-4 p-3 bg-green-50/50 rounded border-l-4 border-green-600">
                  <span className="text-[10px] font-black text-green-600">25/01/26</span>
                  <div>
                    <p className="text-[10px] font-black text-slate-800">Vistoria de entrega dos containers administrativos</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase mt-1">Ação Preventiva: Garantir conforto para a equipe expandida</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-red-50 rounded border border-red-100">
                <div className="flex items-center gap-2 text-[10px] font-black text-red-600 uppercase mb-2">
                  <AlertTriangle size={14} />
                  Atenção Crítica
                </div>
                <ul className="text-[9px] font-bold text-red-800 space-y-1">
                  <li>• Instabilidade no fornecimento de brita</li>
                  <li>• Alerta climático: Rajadas de vento</li>
                </ul>
              </div>
              <div className="p-4 bg-blue-50/30 rounded border border-blue-100 text-center">
                <p className="text-[8px] font-black text-blue-600 uppercase mb-1">Confiabilidade</p>
                <p className="text-3xl font-black text-slate-800">{formatNumber(94)}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Impact Analysis */}
        <div className="p-8 space-y-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest">
            <TrendingUp size={14} className="text-blue-600" />
            Análise de Impacto por Ocorrências
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 border border-orange-200 rounded-lg bg-orange-50/30">
              <h4 className="text-[10px] font-black text-slate-800 uppercase mb-3">Chuva Moderada 10/01</h4>
              <div className="flex gap-2 mb-3">
                <span className="bg-orange-100 text-orange-700 text-[8px] font-black px-2 py-0.5 rounded uppercase">Impacto: +{formatNumber(0.5)} dia</span>
                <span className="bg-orange-600 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase">Sev: Baixa</span>
              </div>
              <p className="text-[9px] font-bold text-slate-500 leading-relaxed">Lentidão na movimentação de terra devido ao solo úmido.</p>
            </div>
            <div className="p-4 border border-green-200 rounded-lg bg-green-50/30">
              <h4 className="text-[10px] font-black text-slate-800 uppercase mb-3">Mobilização Antecipada</h4>
              <div className="flex gap-2 mb-3">
                <span className="bg-green-100 text-green-700 text-[8px] font-black px-2 py-0.5 rounded uppercase">Impacto: -{formatNumber(1)} dia</span>
                <span className="bg-green-600 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase">Sev: Otimiz.</span>
              </div>
              <p className="text-[9px] font-bold text-slate-500 leading-relaxed">Equipe de cercamento finalizou tarefas antes do previsto.</p>
            </div>
            <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/30">
              <h4 className="text-[10px] font-black text-slate-800 uppercase mb-3">Estabilidade Operacional</h4>
              <div className="flex gap-2 mb-3">
                <span className="bg-slate-100 text-slate-700 text-[8px] font-black px-2 py-0.5 rounded uppercase">Impacto: Nulo</span>
                <span className="bg-slate-600 text-white text-[8px] font-black px-2 py-0.5 rounded uppercase">Sev: Nula</span>
              </div>
              <p className="text-[9px] font-bold text-slate-500 leading-relaxed">Mês inicial com estabilidade operacional e logística plena.</p>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="p-8 space-y-4 border-b border-slate-100">
          <div className="flex items-center gap-2 text-[10px] font-black text-slate-800 uppercase tracking-widest">
            <Clock size={14} className="text-blue-600" />
            Próximas Etapas (Fevereiro 2026)
          </div>
          <div className="border border-slate-100 rounded overflow-hidden">
            <div className="grid grid-cols-[1fr_150px_80px] bg-slate-50 p-3 text-[9px] font-black text-slate-400 uppercase border-b border-slate-100">
              <span>Atividade / Descrição</span>
              <span>Início Estimado</span>
              <span className="text-center">Mês Ref.</span>
            </div>
            <div className="divide-y divide-slate-100">
              <div className="grid grid-cols-[1fr_150px_80px] p-4 items-center">
                <div>
                  <p className="text-[10px] font-black text-slate-800">Execução de Estacas e Blocos (Fundação)</p>
                  <p className="text-[8px] font-bold text-slate-400 uppercase">Início da fase estrutural profunda</p>
                </div>
                <span className="text-[10px] font-bold text-slate-600">02 FEV 2026</span>
                <div className="flex justify-center">
                  <span className="bg-blue-100 text-blue-600 text-[8px] font-black px-2 py-0.5 rounded">FEV/26</span>
                </div>
              </div>
              <div className="grid grid-cols-[1fr_150px_80px] p-4 items-center">
                <div>
                  <p className="text-[10px] font-black text-slate-800">Instalação de Redes Hidráulicas Subterrâneas</p>
                  <p className="text-[8px] font-bold text-slate-400 uppercase">Infraestrutura básica de saneamento</p>
                </div>
                <span className="text-[10px] font-bold text-slate-600">10 FEV 2026</span>
                <div className="flex justify-center">
                  <span className="bg-blue-100 text-blue-600 text-[8px] font-black px-2 py-0.5 rounded">FEV/26</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto p-8 bg-slate-50/50 border-t border-slate-100 flex justify-between items-end">
          <div className="space-y-1">
            <p className="text-[8px] font-bold text-slate-400 uppercase">Responsabilidade Técnica</p>
            <p className="text-[11px] font-black text-slate-800">ENG. JULIANO PIASSA</p>
            <p className="text-[8px] font-bold text-slate-400 uppercase">CREA: 029384/PR-A • GERENTE DE PROJETOS</p>
          </div>
          <div className="flex gap-12 text-right">
            <div>
              <p className="text-[8px] font-bold text-slate-400 uppercase">Mês Referência</p>
              <p className="text-[10px] font-black text-slate-800 uppercase">Janeiro / 2026</p>
            </div>
            <div>
              <p className="text-[8px] font-bold text-slate-400 uppercase">Página</p>
              <p className="text-[10px] font-black text-slate-800 uppercase">01 / 01</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <p className="text-[7px] font-bold text-slate-400 uppercase">Powered by</p>
              <div className="flex items-center gap-1">
                <span className="text-[9px] font-black text-slate-800">CONSTRUFLOW ANALYTICS</span>
                <BarChart3 size={16} className="text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 py-4">
        <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-full text-xs font-bold border border-blue-100">
          <ShieldCheck size={16} />
          OTIMIZADO PARA IMPRESSÃO A4 PROFISSIONAL - RELATÓRIO TÉCNICO REFINADO
        </div>
        <p className="text-[10px] text-slate-400 font-medium">A4 Performance Report v2026.4 Sincronizado • Professional Edition</p>
      </div>
    </div>
  );
}
