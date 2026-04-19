import React, { useState } from 'react';
import { PlusCircle, Search, DollarSign, AlertTriangle, Clock, CheckCircle, X, Save } from 'lucide-react';
import { cn } from '@/src/lib/utils';

type StatusConta = 'Pendente' | 'Vencida' | 'Paga';

interface Conta {
  id: string;
  fornecedor: string;
  descricao: string;
  valor: number;
  vencimento: string;
  status: StatusConta;
}

const MOCK: Conta[] = [
  { id: '1',  fornecedor: 'Votorantim Cimentos',        descricao: 'NF 4521 – Cimento CP-II (500 sc)',       valor: 18750.00, vencimento: '2026-04-10', status: 'Vencida'  },
  { id: '2',  fornecedor: 'Gerdau Aços',                descricao: 'NF 8834 – Aço CA-50 10mm (2t)',          valor: 32400.00, vencimento: '2026-04-18', status: 'Vencida'  },
  { id: '3',  fornecedor: 'Tigre Tubos e Conexões',     descricao: 'NF 2210 – Tubos PVC hidráulico',         valor:  6980.00, vencimento: '2026-04-22', status: 'Pendente' },
  { id: '4',  fornecedor: 'Brasilit Saint-Gobain',      descricao: 'NF 3301 – Telhas fibrocimento',          valor: 14200.00, vencimento: '2026-04-25', status: 'Pendente' },
  { id: '5',  fornecedor: 'Leroy Merlin',               descricao: 'NF 9910 – EPI e ferramentas diversas',   valor:  4350.00, vencimento: '2026-04-26', status: 'Pendente' },
  { id: '6',  fornecedor: 'Siemens Energy',             descricao: 'NF 1102 – Quadro elétrico QGBT',        valor: 28900.00, vencimento: '2026-04-30', status: 'Pendente' },
  { id: '7',  fornecedor: 'WEG Equipamentos',           descricao: 'NF 6643 – Motor elétrico 15cv',         valor:  9600.00, vencimento: '2026-05-03', status: 'Pendente' },
  { id: '8',  fornecedor: 'Construtora Parceira Ltda',  descricao: 'Medição 03 – Subempreitada alvenaria',   valor: 52000.00, vencimento: '2026-05-05', status: 'Pendente' },
  { id: '9',  fornecedor: 'Prefeitura Municipal',       descricao: 'ISS Obra Res. Solar – Abr/2026',         valor:  3120.00, vencimento: '2026-03-31', status: 'Paga'     },
  { id: '10', fornecedor: 'Votorantim Cimentos',        descricao: 'NF 4190 – Cimento CP-II (300 sc)',       valor: 11250.00, vencimento: '2026-03-20', status: 'Paga'     },
  { id: '11', fornecedor: 'Sodimac Brasil',             descricao: 'NF 7751 – Argamassa e rejunte',         valor:  2890.00, vencimento: '2026-03-15', status: 'Paga'     },
  { id: '12', fornecedor: 'Concretex',                  descricao: 'NF 5522 – Concreto usinado fck 30',     valor: 41600.00, vencimento: '2026-05-10', status: 'Pendente' },
];

const fmt = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

const STATUS_STYLE: Record<StatusConta, string> = {
  Pendente: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  Vencida:  'bg-red-50   text-red-700   border border-red-200',
  Paga:     'bg-green-50 text-green-700 border border-green-200',
};

const today = new Date();
const in7 = new Date(today);
in7.setDate(today.getDate() + 7);

export function ContasAPagarView() {
  const [contas, setContas] = useState<Conta[]>(MOCK);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<StatusConta | 'Todas'>('Todas');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ fornecedor: '', descricao: '', valor: '', vencimento: '' });

  const filtered = contas.filter(c => {
    const matchSearch = c.fornecedor.toLowerCase().includes(search.toLowerCase()) ||
                        c.descricao.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'Todas' || c.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalPagar  = contas.filter(c => c.status !== 'Paga').reduce((s, c) => s + c.valor, 0);
  const totalVencidas = contas.filter(c => c.status === 'Vencida').reduce((s, c) => s + c.valor, 0);
  const totalA7 = contas.filter(c => {
    if (c.status === 'Paga') return false;
    const d = new Date(c.vencimento);
    return d >= today && d <= in7;
  }).reduce((s, c) => s + c.valor, 0);
  const totalPagas = contas.filter(c => c.status === 'Paga').reduce((s, c) => s + c.valor, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const nova: Conta = {
      id: Math.random().toString(36).slice(2),
      fornecedor: form.fornecedor,
      descricao:  form.descricao,
      valor:      parseFloat(form.valor.replace(',', '.')),
      vencimento: form.vencimento,
      status:     'Pendente',
    };
    setContas(p => [nova, ...p]);
    setForm({ fornecedor: '', descricao: '', valor: '', vencimento: '' });
    setShowModal(false);
  };

  const kpis = [
    { label: 'Total a Pagar',       value: fmt(totalPagar),   icon: <DollarSign size={18} />,    color: 'text-blue-600',   bg: 'bg-blue-50'   },
    { label: 'Vencidas',            value: fmt(totalVencidas), icon: <AlertTriangle size={18} />, color: 'text-red-600',    bg: 'bg-red-50'    },
    { label: 'A Vencer em 7 dias',  value: fmt(totalA7),       icon: <Clock size={18} />,         color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'Pagas no Mês',        value: fmt(totalPagas),    icon: <CheckCircle size={18} />,   color: 'text-green-600',  bg: 'bg-green-50'  },
  ];

  const FILTERS: (StatusConta | 'Todas')[] = ['Todas', 'Pendente', 'Vencida', 'Paga'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Contas a Pagar</h1>
          <p className="text-sm text-slate-500 mt-0.5">Gestão de obrigações financeiras da obra</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
        >
          <PlusCircle size={16} /> Nova Conta
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(k => (
          <div key={k.label} className="kpi-card">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{k.label}</span>
              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', k.bg, k.color)}>
                {k.icon}
              </div>
            </div>
            <div className={cn('text-xl font-bold', k.color)}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar fornecedor ou descrição..."
            className="form-input pl-9 w-72 text-sm"
          />
        </div>
        <div className="flex gap-2">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border',
                filterStatus === f
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300 hover:text-blue-600'
              )}
            >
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
                {['Fornecedor', 'Descrição', 'Valor', 'Vencimento', 'Status'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-400 text-sm">
                    Nenhuma conta encontrada.
                  </td>
                </tr>
              ) : filtered.map((c, i) => (
                <tr
                  key={c.id}
                  className={cn('border-b border-slate-50 hover:bg-slate-50 transition-colors', i % 2 === 0 ? '' : 'bg-slate-50/30')}
                >
                  <td className="px-5 py-3.5 font-semibold text-slate-800 whitespace-nowrap">{c.fornecedor}</td>
                  <td className="px-5 py-3.5 text-slate-600 max-w-[220px] truncate">{c.descricao}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-800 whitespace-nowrap">{fmt(c.valor)}</td>
                  <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">{fmtDate(c.vencimento)}</td>
                  <td className="px-5 py-3.5">
                    <span className={cn('px-2.5 py-1 rounded-full text-[11px] font-bold', STATUS_STYLE[c.status])}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400">
          <span>{filtered.length} conta{filtered.length !== 1 ? 's' : ''} exibida{filtered.length !== 1 ? 's' : ''}</span>
          <span>Total exibido: <strong className="text-slate-700">{fmt(filtered.reduce((s, c) => s + c.valor, 0))}</strong></span>
        </div>
      </div>

      {/* Modal Nova Conta */}
      {showModal && (
        <div className="fixed inset-0 z-[500] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-800">Nova Conta a Pagar</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Fornecedor</label>
                <input required value={form.fornecedor} onChange={e => setForm(p => ({ ...p, fornecedor: e.target.value }))}
                  className="form-input" placeholder="Nome do fornecedor" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Descrição</label>
                <input required value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))}
                  className="form-input" placeholder="NF / descrição do serviço" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Valor (R$)</label>
                  <input required type="number" min="0" step="0.01" value={form.valor}
                    onChange={e => setForm(p => ({ ...p, valor: e.target.value }))}
                    className="form-input" placeholder="0,00" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Vencimento</label>
                  <input required type="date" value={form.vencimento}
                    onChange={e => setForm(p => ({ ...p, vencimento: e.target.value }))}
                    className="form-input" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel flex-1">Cancelar</button>
                <button type="submit" className="btn-save flex-1 justify-center">
                  <Save size={14} /> Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
