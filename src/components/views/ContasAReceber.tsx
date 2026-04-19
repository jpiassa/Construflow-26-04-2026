import React, { useState } from 'react';
import { PlusCircle, Search, DollarSign, CheckCircle, AlertTriangle, Calendar, X, Save } from 'lucide-react';
import { cn } from '@/src/lib/utils';

type StatusRecebimento = 'Pendente' | 'Recebido' | 'Em Atraso';

interface Recebimento {
  id: string;
  cliente: string;
  obra: string;
  descricao: string;
  valor: number;
  vencimento: string;
  status: StatusRecebimento;
}

const MOCK: Recebimento[] = [
  { id: '1',  cliente: 'Grupo Horizonte Incorporações', obra: 'Ed. Horizonte – Torre A',    descricao: 'Medição 06 – Estrutura',          valor: 312000.00, vencimento: '2026-04-08', status: 'Em Atraso' },
  { id: '2',  cliente: 'Prefeitura Municipal de Sorocaba', obra: 'UBS Jardim América',       descricao: 'Parcela 3/6 – Contrato 2024/081', valor:  98500.00, vencimento: '2026-04-12', status: 'Em Atraso' },
  { id: '3',  cliente: 'Construtora Delta Ltda',        obra: 'Galpão Industrial – Fase 1', descricao: 'Medição 04 – Cobertura',          valor: 187400.00, vencimento: '2026-04-20', status: 'Pendente'  },
  { id: '4',  cliente: 'Residencial Solar Park',        obra: 'Res. Solar – Bloco C',       descricao: 'Medição 05 – Alvenaria',          valor: 142000.00, vencimento: '2026-04-22', status: 'Pendente'  },
  { id: '5',  cliente: 'Grupo Horizonte Incorporações', obra: 'Ed. Horizonte – Torre B',    descricao: 'Adiantamento – Fundações',        valor: 250000.00, vencimento: '2026-04-25', status: 'Pendente'  },
  { id: '6',  cliente: 'Instituto Federal de SP',       obra: 'Pavilhão Educacional IFSP',  descricao: 'Parcela 2/4 – Contrato 2025/014', valor:  76300.00, vencimento: '2026-04-28', status: 'Pendente'  },
  { id: '7',  cliente: 'Shopping Viva Mais',            obra: 'Reforma Área de Lazer',      descricao: 'Medição 02 – Piso e Revestimento',valor:  54800.00, vencimento: '2026-05-02', status: 'Pendente'  },
  { id: '8',  cliente: 'Condomínio Premium Ville',      obra: 'Cond. Premium – Fase 2',     descricao: 'Medição 04 – Acabamento Geral',   valor: 315000.00, vencimento: '2026-05-05', status: 'Pendente'  },
  { id: '9',  cliente: 'Construtora Delta Ltda',        obra: 'Galpão Industrial – Fase 1', descricao: 'Medição 03 – Estrutura metálica', valor: 145000.00, vencimento: '2026-05-10', status: 'Pendente'  },
  { id: '10', cliente: 'Prefeitura Municipal de Sorocaba', obra: 'UBS Jardim América',       descricao: 'Parcela 4/6 – Contrato 2024/081', valor:  98500.00, vencimento: '2026-05-12', status: 'Pendente'  },
  { id: '11', cliente: 'Residencial Solar Park',        obra: 'Res. Solar – Bloco B',       descricao: 'Medição 04 – Cobertura e Laje',   valor: 128000.00, vencimento: '2026-03-20', status: 'Recebido'  },
  { id: '12', cliente: 'Grupo Horizonte Incorporações', obra: 'Ed. Horizonte – Torre A',    descricao: 'Medição 05 – Alvenaria',          valor: 298000.00, vencimento: '2026-03-15', status: 'Recebido'  },
  { id: '13', cliente: 'Shopping Viva Mais',            obra: 'Reforma Área de Lazer',      descricao: 'Medição 01 – Demolição e Prep.',  valor:  38500.00, vencimento: '2026-03-10', status: 'Recebido'  },
  { id: '14', cliente: 'Instituto Federal de SP',       obra: 'Pavilhão Educacional IFSP',  descricao: 'Parcela 1/4 – Contrato 2025/014', valor:  76300.00, vencimento: '2026-03-05', status: 'Recebido'  },
  { id: '15', cliente: 'Condomínio Premium Ville',      obra: 'Cond. Premium – Fase 2',     descricao: 'Medição 03 – Estrutura',          valor: 287000.00, vencimento: '2026-05-18', status: 'Pendente'  },
];

const fmt     = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtDate = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };

const STATUS_STYLE: Record<StatusRecebimento, string> = {
  Pendente:   'bg-yellow-50 text-yellow-700 border border-yellow-200',
  Recebido:   'bg-green-50  text-green-700  border border-green-200',
  'Em Atraso':'bg-red-50    text-red-700    border border-red-200',
};

const today   = new Date();
const in30    = new Date(today); in30.setDate(today.getDate() + 30);

const CLIENTES = ['Grupo Horizonte Incorporações', 'Prefeitura Municipal de Sorocaba', 'Construtora Delta Ltda', 'Residencial Solar Park', 'Shopping Viva Mais', 'Instituto Federal de SP', 'Condomínio Premium Ville'];
const OBRAS    = ['Ed. Horizonte – Torre A', 'Ed. Horizonte – Torre B', 'UBS Jardim América', 'Galpão Industrial – Fase 1', 'Res. Solar – Bloco C', 'Pavilhão Educacional IFSP', 'Reforma Área de Lazer', 'Cond. Premium – Fase 2'];
const FILTROS: (StatusRecebimento | 'Todos')[] = ['Todos', 'Pendente', 'Recebido', 'Em Atraso'];

export function ContasAReceberView() {
  const [recebimentos, setRecebimentos] = useState<Recebimento[]>(MOCK);
  const [search,       setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState<StatusRecebimento | 'Todos'>('Todos');
  const [showModal,    setShowModal]    = useState(false);
  const [form, setForm] = useState({ cliente: CLIENTES[0], obra: OBRAS[0], descricao: '', valor: '', vencimento: '' });

  const filtered = recebimentos.filter(r => {
    const q = search.toLowerCase();
    return (r.cliente.toLowerCase().includes(q) || r.obra.toLowerCase().includes(q) || r.descricao.toLowerCase().includes(q))
      && (filterStatus === 'Todos' || r.status === filterStatus);
  });

  const totalReceber = recebimentos.filter(r => r.status !== 'Recebido').reduce((s, r) => s + r.valor, 0);
  const totalRecebidos = recebimentos.filter(r => r.status === 'Recebido').reduce((s, r) => s + r.valor, 0);
  const totalAtraso  = recebimentos.filter(r => r.status === 'Em Atraso').reduce((s, r) => s + r.valor, 0);
  const totalProx30  = recebimentos.filter(r => {
    if (r.status === 'Recebido') return false;
    const d = new Date(r.vencimento);
    return d >= today && d <= in30;
  }).reduce((s, r) => s + r.valor, 0);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setRecebimentos(p => [{
      id: Math.random().toString(36).slice(2),
      cliente:    form.cliente,
      obra:       form.obra,
      descricao:  form.descricao,
      valor:      parseFloat(form.valor.replace(',', '.')),
      vencimento: form.vencimento,
      status:     'Pendente',
    }, ...p]);
    setForm({ cliente: CLIENTES[0], obra: OBRAS[0], descricao: '', valor: '', vencimento: '' });
    setShowModal(false);
  };

  const kpis = [
    { label: 'Total a Receber',          value: fmt(totalReceber),  icon: <DollarSign size={18} />,   color: 'text-blue-600',   bg: 'bg-blue-50'   },
    { label: 'Recebidos no Mês',         value: fmt(totalRecebidos),icon: <CheckCircle size={18} />,  color: 'text-green-600',  bg: 'bg-green-50'  },
    { label: 'Em Atraso',                value: fmt(totalAtraso),   icon: <AlertTriangle size={18} />,color: 'text-red-600',    bg: 'bg-red-50'    },
    { label: 'Previsão Próximos 30 dias',value: fmt(totalProx30),   icon: <Calendar size={18} />,     color: 'text-yellow-600', bg: 'bg-yellow-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Contas a Receber</h1>
          <p className="text-sm text-slate-500 mt-0.5">Controle de recebimentos e medições de obra</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
        >
          <PlusCircle size={16} /> Novo Recebimento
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

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar cliente, obra ou descrição..."
            className="form-input pl-9 w-80 text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {FILTROS.map(f => (
            <button key={f} onClick={() => setFilterStatus(f)}
              className={cn('px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border',
                filterStatus === f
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
                {['Cliente', 'Obra', 'Descrição', 'Valor', 'Vencimento', 'Status'].map(h => (
                  <th key={h} className="text-left px-5 py-3.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-400 text-sm">Nenhum recebimento encontrado.</td></tr>
              ) : filtered.map((r, i) => (
                <tr key={r.id} className={cn('border-b border-slate-50 hover:bg-slate-50 transition-colors', i % 2 !== 0 && 'bg-slate-50/30')}>
                  <td className="px-5 py-3.5 font-semibold text-slate-800 whitespace-nowrap max-w-[180px] truncate">{r.cliente}</td>
                  <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap max-w-[160px] truncate">{r.obra}</td>
                  <td className="px-5 py-3.5 text-slate-600 max-w-[200px] truncate">{r.descricao}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-800 whitespace-nowrap">{fmt(r.valor)}</td>
                  <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">{fmtDate(r.vencimento)}</td>
                  <td className="px-5 py-3.5">
                    <span className={cn('px-2.5 py-1 rounded-full text-[11px] font-bold', STATUS_STYLE[r.status])}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-400">
          <span>{filtered.length} registro{filtered.length !== 1 ? 's' : ''} exibido{filtered.length !== 1 ? 's' : ''}</span>
          <span>Total exibido: <strong className="text-slate-700">{fmt(filtered.reduce((s, r) => s + r.valor, 0))}</strong></span>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[500] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-800">Novo Recebimento</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Cliente</label>
                <select value={form.cliente} onChange={e => setForm(p => ({ ...p, cliente: e.target.value }))} className="form-input">
                  {CLIENTES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Obra</label>
                <select value={form.obra} onChange={e => setForm(p => ({ ...p, obra: e.target.value }))} className="form-input">
                  {OBRAS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Descrição</label>
                <input required value={form.descricao} onChange={e => setForm(p => ({ ...p, descricao: e.target.value }))}
                  className="form-input" placeholder="Ex: Medição 07 – Acabamento" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Valor (R$)</label>
                  <input required type="number" min="0" step="0.01" value={form.valor}
                    onChange={e => setForm(p => ({ ...p, valor: e.target.value }))} className="form-input" placeholder="0,00" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Vencimento</label>
                  <input required type="date" value={form.vencimento}
                    onChange={e => setForm(p => ({ ...p, vencimento: e.target.value }))} className="form-input" />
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
