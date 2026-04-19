import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  HardHat, 
  AlertTriangle, 
  CheckCircle2,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react';
import { cn, formatNumber, formatCurrency } from '@/src/lib/utils';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart as RePieChart,
  Pie,
  Cell
} from 'recharts';

const DATA_PROGRESSO = [
  { name: 'Jan', planejado: 10, executado: 8 },
  { name: 'Fev', planejado: 25, executado: 22 },
  { name: 'Mar', planejado: 45, executado: 40 },
  { name: 'Abr', planejado: 60, executado: 58 },
  { name: 'Mai', planejado: 80, executado: 75 },
  { name: 'Jun', planejado: 100, executado: 92 },
];

const DATA_FINANCEIRO = [
  { name: 'Semana 1', custo: 45000, orcado: 50000 },
  { name: 'Semana 2', custo: 52000, orcado: 50000 },
  { name: 'Semana 3', custo: 48000, orcado: 50000 },
  { name: 'Semana 4', custo: 61000, orcado: 50000 },
];

const DATA_EQUIPE = [
  { name: 'Próprios', value: 45 },
  { name: 'Terceiros', value: 32 },
  { name: 'Administrativo', value: 8 },
];

const COLORS = ['#2563EB', '#1e40af', '#1a2a3a'];

export function IndicadoresView() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Inteligência de Dados</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Indicadores de Performance</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Análise detalhada de KPIs, produtividade e saúde financeira</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">Filtros Avançados</button>
          <button className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20">Gerar Relatório</button>
        </div>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <KPICard 
          title="Produtividade Geral" 
          value={`${formatNumber(94.2)}%`} 
          trend={`+${formatNumber(2.4)}%`} 
          isPositive={true}
          icon={<Activity size={18} />}
        />
        <KPICard 
          title="H/H Trabalhadas" 
          value={formatNumber(12450)} 
          trend={`+${formatNumber(12)}%`} 
          isPositive={true}
          icon={<Users size={18} />}
        />
        <KPICard 
          title="Desvio Orçamentário" 
          value={formatCurrency(42000)} 
          trend={`-${formatNumber(5.2)}%`} 
          isPositive={false}
          icon={<TrendingDown size={18} />}
        />
        <KPICard 
          title="Segurança (Dias s/ Acidentes)" 
          value={formatNumber(142, 0)} 
          trend="Recorde" 
          isPositive={true}
          icon={<CheckCircle2 size={18} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Curva S - Progresso */}
        <div className="bg-white border border-slate-200 rounded-3xl p-7 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-display text-lg tracking-wider uppercase text-text-primary flex items-center gap-2">
              <TrendingUp size={18} className="text-accent-primary" />
              Curva S - Progresso Físico
            </h3>
            <div className="flex gap-4 text-[10px] uppercase tracking-widest text-text-muted font-bold">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-accent-primary" /> Planejado
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-accent-secondary" /> Executado
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DATA_PROGRESSO}>
                <defs>
                  <linearGradient id="colorPlanejado" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `${formatNumber(value)}%`}
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '10px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#1a2535', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="planejado" stroke="#2563EB" fillOpacity={1} fill="url(#colorPlanejado)" strokeWidth={3} />
                <Area type="monotone" dataKey="executado" stroke="#1e40af" fill="transparent" strokeWidth={3} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Custo vs Orçado */}
        <div className="bg-white border border-slate-200 rounded-3xl p-7 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-display text-lg tracking-wider uppercase text-text-primary flex items-center gap-2">
              <BarChart3 size={18} className="text-accent-primary" />
              Custo Semanal vs Orçado
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DATA_FINANCEIRO}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `R$ ${formatNumber(value/1000)}k`}
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '10px', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="custo" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={40} />
                <Bar dataKey="orcado" fill="#1a2535" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Distribuição de Equipe */}
        <div className="bg-white border border-slate-200 rounded-3xl p-7 shadow-sm">
          <h3 className="font-display text-sm tracking-wider uppercase text-text-primary mb-8 flex items-center gap-2">
            <PieChart size={16} className="text-accent-primary" />
            Composição da Equipe
          </h3>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={DATA_EQUIPE}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {DATA_EQUIPE.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-6">
            {DATA_EQUIPE.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between text-[11px] font-bold">
                <div className="flex items-center gap-2 text-text-secondary">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                  {item.name}
                </div>
                <div className="text-text-primary font-mono">{formatNumber(item.value)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Alertas e Riscos */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-7 shadow-sm">
          <h3 className="font-display text-sm tracking-wider uppercase text-text-primary mb-8 flex items-center gap-2">
            <AlertTriangle size={16} className="text-red-500" />
            Alertas de Risco e Desvios
          </h3>
          <div className="space-y-4">
            <RiskItem 
              title="Atraso na Entrega de Materiais" 
              desc="Obra Alphaville - Atraso de 5 dias no concreto estrutural" 
              severity="high"
              impact="Crítico no cronograma"
            />
            <RiskItem 
              title="Excesso de Horas Extras" 
              desc={`Equipe de Elétrica - ${formatNumber(25)}% acima do orçado no mês`} 
              severity="medium"
              impact="Impacto financeiro moderado"
            />
            <RiskItem 
              title="Manutenção Preventiva Pendente" 
              desc="Escavadeira CAT-320 - Vencimento em 2 dias" 
              severity="low"
              impact="Risco de parada operacional"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function KPICard({ title, value, trend, isPositive, icon }: { title: string, value: string, trend: string, isPositive: boolean, icon: React.ReactNode }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 relative overflow-hidden group hover:border-accent-primary/40 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="absolute top-0 right-0 p-4 text-slate-100 group-hover:text-accent-primary/10 transition-colors">
        {React.cloneElement(icon as React.ReactElement<any>, { size: 48 })}
      </div>
      <div className="text-[10px] text-text-muted uppercase tracking-wider mb-2 font-bold">{title}</div>
      <div className="text-3xl font-display text-text-primary mb-3 tracking-tight">{value}</div>
      <div className={cn(
        "text-[10px] font-bold flex items-center gap-1 px-2 py-1 rounded-full w-fit",
        isPositive ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-red-50 text-red-600 border border-red-100"
      )}>
        {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
        {trend} <span className="opacity-60 font-medium">vs mês ant.</span>
      </div>
    </div>
  );
}

function RiskItem({ title, desc, severity, impact }: { title: string, desc: string, severity: 'high' | 'medium' | 'low', impact: string }) {
  const colors = {
    high: "border-red-100 bg-red-50/50 text-red-600",
    medium: "border-amber-100 bg-amber-50/50 text-amber-600",
    low: "border-blue-100 bg-blue-50/50 text-blue-600"
  };

  return (
    <div className={cn("p-5 border rounded-2xl flex items-start gap-5 transition-all hover:shadow-md", colors[severity])}>
      <div className="flex-1">
        <div className="text-xs font-bold uppercase tracking-wider mb-1.5">{title}</div>
        <div className="text-[11px] font-medium opacity-80 mb-3">{desc}</div>
        <div className="text-[9px] font-bold uppercase tracking-widest opacity-60 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-current" /> Impacto: {impact}
        </div>
      </div>
      <div className="text-[9px] font-black uppercase tracking-tighter border border-current px-2 py-1 rounded-lg bg-white/50">
        {severity}
      </div>
    </div>
  );
}
