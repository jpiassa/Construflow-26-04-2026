import React, { useState } from 'react';
import { PlusCircle, Search, TrendingUp, TrendingDown, DollarSign, BarChart2, X, Save } from 'lucide-react';
import { cn } from '@/src/lib/utils';

type Tipo = 'Entrada' | 'Saída';

interface Lancamento {
  id: string;
  data: string;
  descricao: string;
  categoria: string;
  tipo: Tipo;
  valor: number;
}

const MOCK: Lancamento[] = [
  { id: '1',  data: '2026-04-01', descricao: 'Medição 05 – Res. Solar Fase 2',        categoria: 'Recebimento de Obra', tipo: 'Entrada', valor: 187500.00 },
  { id: '2',  data: '2026-04-02', descricao: 'Folha de Pagamento – Abr/2026',         categoria: 'Pessoal',             tipo: 'Saída',   valor:  94200.00 },
  { id: '3',  data: '2026-04-03', descricao: 'NF Votorantim – Cimento CP-II',         categoria: 'Material',            tipo: 'Saída',   valor:  18750.00 },
  { id: '4',  data: '2026-04-05', descricao: 'Adiantamento Cliente – Ed. Horizonte',  categoria: 'Recebimento de Obra', tipo: 'Entrada', valor: 250000.00 },
  { id: '5',  data: '2026-04-07', descricao: 'NF Gerdau – Aço CA-50',                 categoria: 'Material',            tipo: 'Saída',   valor:  32400.00 },
  { id: '6',  data: '2026-04-08', descricao: 'Aluguel de Andaimes',                   categoria: 'Equipamentos',        tipo: 'Saída',   valor:   8900.00 },
  { id: '7',  data: '2026-04-10', descricao: 'Medição 02 – Galpão Industrial',        categoria: 'Recebimento de Obra', tipo: 'Entrada', valor: 142000.00 },
  { id: '8',  data: '2026-04-11', descricao: 'ISS Obras – Abr/2026',                  categoria: 'Impostos',            tipo: 'Saída',   valor:   6240.00 },
  { id: '9',  data: '2026-04-12', descricao: 'Subempreitada Hidráulica',              categoria: 'Serviços',            tipo: 'Saída',   valor:  28000.00 },
  { id: '10', data: '2026-04-14', descricao: 'NF Concretex – Concreto usinado',       categoria: 'Material',            tipo: 'Saída',   valor:  41600.00 },
  { id: '11', data: '2026-04-15', descricao: 'Recebimento Parcela – Obra Prefeitura', categoria: 'Recebimento de Obra', tipo: 'Entrada', valor:  98000.00 },
  { id: '12', data: '2026-04-16', descricao: 'FGTS e Encargos – Abr/2026',            categoria: 'Pessoal',             tipo: 'Saída',   valor:  22800.00 },
  { id: '13', data: '2026-04-17', descricao: 'Combustível frota de obras',            categoria: 'Operacional',         tipo: 'Saída',   valor:   4320.00 },
  { id: '14', data: '2026-04-18', descricao: 'Medição 04 – Condomínio Premium',       categoria: 'Recebimento de Obra', tipo: 'Entrada', valor: 315000.00 },
  { id: '15', data: '2026-04-19', descricao: 'Manutenção Retroescavadeira',           categoria: 'Equipamentos',        tipo: 'Saída',   valor:   7600.00 },
];

const CHART_DATA = [
  { mes: 'Nov', entradas: 420000, saidas: 310000 },
  { mes: 'Dez', entradas: 380000, saidas: 295000 },
  { mes: 'Jan', entradas: 510000, saidas: 370000 },
  { mes: 'Fev', entradas: 460000, saidas: 340000 },
  { mes: 'Mar', entradas: 490000, saidas: 355000 },
  { mes: 'Abr', entradas: 992500, saidas: 264810 },
];

const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };

const CATEGORIAS = ['Material', 'Pessoal', 'Serviços', 'Equipamentos', 'Impostos', 'Operacional', 'Recebimento de Obra', 'Outros'];

export function FluxoCaixaView() {
  const [lancamentos, setLancamentos] = useState<Lancamento[]>(MOCK);
  const [search, setSearch] = useState('');
  const [filterTipo, setFilterTipo] = useState<Tipo | 'Todos'>('Todos');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ data: '', descricao: '', categoria: 'Material', tipo: 'Entrada' as Tipo, valor: '' });

  const filtered = lancamentos.filter(l => {
    const matchSearch = l.descricao.toLowerCase().includes(search.toLowerCase()) ||
                        l.categoria.toLowerCase().includes(search.toLowerCase());
    const matchTipo = filterTipo === 'Todos' || l.tipo === filterTipo;
    return matchSearch && matchTipo;
  });

  const entradas = lancamentos.filter(l => l.tipo === 'Entrada').reduce((s, l) => s + l.valor, 0);
  const saidas   = lancamentos.filter(l => l.tipo === 'Saída').reduce((s, l)   => s + l.valor, 0);
  const saldo    = entradas - saidas;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setLancamentos(p => [{
      id: Math.random().toString(36).slice(2),
      data: form.data,
      descricao: form.descricao,
      categoria: form.categoria,
      tipo: form.tipo,
      valor: parseFloat(form.valor.replace(',', '.')),
    }, ...p]);
    setForm({ data: '', descricao: '', categoria: 'Material', tipo: 'Entrada', valor: '' });
    setShowModal(false);
  };

  // SVG chart dimensions
  const W = 560, H = 180, PAD = 40, BAR_W = 28, GAP = 16;
  const maxVal = Math.max(...CHART_DATA.flatMap(d => [d.entradas, d.saidas]));
  const chartH = H - PAD;

  const kpis = [
    { label: 'Saldo Atual',       value: fmt(saldo),    icon: <DollarSign size={18} />,  color: saldo >= 0 ? 'text-blue-600'  : 'text-red-600',  bg: saldo >= 0 ? 'bg-blue-50'  : 'bg-red-50'  },
    { label: 'Total Entradas',    value: fmt(entradas), icon: <TrendingUp size={18} />,  color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Saídas',      value: fmt(saidas),   icon: <TrendingDown size={18} />,color: 'text-red-600',   bg: 'bg-red-50'   },
    { label: 'Resultado do Mês',  value: fmt(entradas - saidas), icon: <BarChart2 size={18} />, color: (entradas - saidas) >= 0 ? 'text-green-600' : 'text-red-600', bg: (entradas - saidas) >= 0 ? 'bg-green-50' : 'bg-red-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Fluxo de Caixa</h1>
          <p className="text-sm text-slate-500 mt-0.5">Controle de entradas e saídas financeiras</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
        >
          <PlusCircle size={16} /> Novo Lançamento
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <div key={k.label} className="kpi-card">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-tight">{k.label}</span>
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', k.bg, k.color)}>{k.icon}</div>
            </div>
            <div className={cn('text-xl font-bold', k.color)}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* SVG Bar Chart */}
      <div className="dash-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-700">Entradas vs Saídas — Últimos 6 Meses</h2>
            <p className="text-xs text-slate-400 mt-0.5">Valores em R$ mil</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-500 inline-block" /> Entradas</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-red-400 inline-block" /> Saídas</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full" style={{ minWidth: 320 }}>
            {/* Y grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map(pct => {
              const y = PAD + chartH * (1 - pct);
              return (
                <g key={pct}>
                  <line x1={PAD} y1={y} x2={W - 10} y2={y} stroke="#f1f5f9" strokeWidth={1} />
                  <text x={PAD - 6} y={y + 4} textAnchor="end" fontSize={9} fill="#94a3b8">
                    {Math.round(maxVal * pct / 1000)}k
                  </text>
                </g>
              );
            })}
            {/* Bars */}
            {CHART_DATA.map((d, i) => {
              const groupW = BAR_W * 2 + GAP;
              const x = PAD + i * (groupW + 20) + 10;
              const hE = (d.entradas / maxVal) * chartH;
              const hS = (d.saidas   / maxVal) * chartH;
              return (
                <g key={d.mes}>
                  {/* Entrada bar */}
                  <rect x={x} y={PAD + chartH - hE} width={BAR_W} height={hE} rx={4} fill="#3b82f6" opacity={0.85} />
                  {/* Saída bar */}
                  <rect x={x + BAR_W + 4} y={PAD + chartH - hS} width={BAR_W} height={hS} rx={4} fill="#f87171" opacity={0.85} />
                  {/* Month label */}
                  <text x={x + BAR_W + 2} y={PAD + chartH + 14} textAnchor="middle" fontSize={10} fill="#64748b" fontWeight={600}>
                    {d.mes}
                  </text>
                </g>
              );
            })}
            {/* Baseline */}
            <line x1={PAD} y1={PAD + chartH} x2={W - 10} y2={PAD + chartH} stroke="#e2e8f0" strokeWidth={1.5} />
          </svg>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar descrição ou categoria..."
            className="form-input pl-9 w-72 text-sm"
          />
        </div>
        <div className="flex gap-2">
          {(['Todos', 'Entrada', 'Saída'] as const).map(f => (
            <button key={f} onClick={() => setFilterTipo(f)}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border',
                filterTipo === f
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600'
              )}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="dash-card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-slate-400 text-sm">Nenhum lançamento encontrado.</td></tr>
              ) : filtered.map((l, i) => (
                <tr key={l.id} className={cn('border-b border-slate-50 hover:bg-slate-50 transition-colors', i % 2 !== 0 && 'bg-slate-50/30')}>
                  <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">{fmtDate(l.data)}</td>
                  <td className="px-5 py-3.5 text-slate-700 font-medium max-w-[220px] truncate">{l.descricao}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">{l.categoria}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn('px-2.5 py-1 rounded-full text-[11px] font-bold border',
                      l.tipo === 'Entrada'
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    )}>
                      {l.tipo === 'Entrada' ? '▲' : '▼'} {l.tipo}
                    </span>
                  </td>
                  <td className={cn('px-5 py-3.5 font-bold whitespace-nowrap', l.tipo === 'Entrada' ? 'text-green-700' : 'text-red-700')}>
                    {l.tipo === 'Saída' ? '− ' : '+ '}{fmt(l.valor)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400">
          <span>{filtered.length} lançamento{filtered.length !== 1 ? 's' : ''}</span>
          <span>
            Saldo exibido:{' '}
            <strong className={cn(
              filtered.reduce((s, l) => l.tipo === 'Entrada' ? s + l.valor : s - l.valor, 0) >= 0
                ? 'text-green-700' : 'text-red-700'
            )}>
              {fmt(filtered.reduce((s, l) => l.tipo === 'Entrada' ? s + l.valor : s - l.valor, 0))}
            </strong>
          </span>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[500] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-800">Novo Lançamento</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Data</label>
                  <input required type="date" value={form.data} onChange={e => setForm(p => ({ ...p, data: e.target.value }))} className="form-input" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Tipo</label>
                  <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value as Tipo }))} className="form-input">
                    <option value="Entrada">Entrada</option>
                    <option value="Saída">Saída</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Descrição</label>
                <input required value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))} className="form-input" placeholder="Descreva o lançamento" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Categoria</label>
                  <select value={form.categoria} onChange={e => setForm(p => ({ ...p, categoria: e.target.value }))} className="form-input">
                    {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Valor (R$)</label>
                  <input required type="number" min="0" step="0.01" value={form.valor} onChange={e => setForm(p => ({ ...p, valor: e.target.value }))} className="form-input" placeholder="0,00" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel flex-1">Cancelar</button>
                <button type="submit" className="btn-save flex-1 justify-center"><Save size={14} /> Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
