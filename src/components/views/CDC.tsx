import React, { useState } from 'react';
import { Download, PlusCircle, Search, Landmark, Edit, Trash2, PieChart, Save, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { DeleteConfirmModal } from '@/src/components/DeleteConfirmModal';

interface CDCItem {
  id: string;
  codigo: string;
  nome: string;
  tipo: 'Sintético' | 'Analítico';
  saldo: string;
  orcado: string;
}

const CDC_MOCK: CDCItem[] = [
  { id: '1', codigo: '100', nome: 'Custos Diretos', tipo: 'Sintético', saldo: 'R$ 4.2M', orcado: 'R$ 5.5M' },
  { id: '2', codigo: '100.01', nome: 'Mão de Obra Própria', tipo: 'Analítico', saldo: 'R$ 850K', orcado: 'R$ 1.2M' },
  { id: '3', codigo: '100.02', nome: 'Materiais de Construção', tipo: 'Analítico', saldo: 'R$ 2.1M', orcado: 'R$ 2.8M' },
  { id: '4', codigo: '200', nome: 'Custos Indiretos', tipo: 'Sintético', saldo: 'R$ 480K', orcado: 'R$ 600K' },
];

export function CDCView() {
  const [cdcs, setCdcs] = useState<CDCItem[]>(CDC_MOCK);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCdc, setEditingCdc] = useState<CDCItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const cdcData: Partial<CDCItem> = {
      codigo: formData.get('codigo') as string,
      nome: formData.get('nome') as string,
      tipo: formData.get('tipo') as any,
      saldo: formData.get('saldo') as string,
      orcado: formData.get('orcado') as string,
    };

    if (editingCdc) {
      setCdcs(prev => prev.map(c => c.id === editingCdc.id ? { ...c, ...cdcData } : c));
    } else {
      // Auto-generate code if it's a new entry
      const nextCode = (Math.max(0, ...cdcs.map(c => parseInt(c.codigo) || 0)) + 100).toString();
      const newCdc: CDCItem = {
        ...cdcData as CDCItem,
        codigo: nextCode,
        id: Math.random().toString(36).substr(2, 9),
      };
      setCdcs(prev => [...prev, newCdc].sort((a, b) => a.codigo.localeCompare(b.codigo)));
    }
    
    setIsModalOpen(false);
    setEditingCdc(null);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setCdcs(prev => prev.filter(c => c.id !== itemToDelete));
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const filteredCdcs = cdcs.filter(c => 
    c.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Administrativo · Financeiro</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Centro de Custos</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Estrutura analítica de custos e controle orçamentário</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">
            <Download size={14} /> Exportar
          </button>
          <button 
            onClick={() => { setEditingCdc(null); setIsModalOpen(true); }}
            className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20"
          >
            <PlusCircle size={14} /> Novo CDC
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard label="Total Orçado" value="R$ 6.1M" color="accent" icon={<Landmark size={16} />} />
        <StatCard label="Total Executado" value="R$ 4.6M" color="green" icon={<PieChart size={16} />} />
        <StatCard label="Saldo Restante" value="R$ 1.5M" color="yellow" icon={<PieChart size={16} />} />
        <StatCard label="Desvio Médio" value="4.2%" color="red" icon={<PieChart size={16} />} />
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input 
            type="text" 
            className="form-input pl-9" 
            placeholder="Buscar por código, nome..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todos os Tipos</option></select>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-text-muted uppercase tracking-wider font-bold border-b border-slate-200">
              <th className="px-6 py-5">Código</th>
              <th className="px-6 py-5">Nome</th>
              <th className="px-6 py-5">Tipo</th>
              <th className="px-6 py-5">Executado</th>
              <th className="px-6 py-5">Orçado</th>
              <th className="px-6 py-5 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredCdcs.map(cdc => (
              <tr key={cdc.id} className={cn(
                "hover:bg-slate-50/50 transition-colors group",
                cdc.tipo === 'Sintético' ? "bg-slate-50/20 font-bold" : ""
              )}>
                <td className="px-6 py-4 font-mono text-accent-primary font-bold">{cdc.codigo}</td>
                <td className="px-6 py-4 text-text-primary font-medium">{cdc.nome}</td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[9px] font-bold border uppercase tracking-wider",
                    cdc.tipo === 'Sintético' ? "bg-blue-50 text-blue-600 border-blue-100" : "bg-slate-50 text-text-muted border-slate-100"
                  )}>
                    {cdc.tipo}
                  </span>
                </td>
                <td className="px-6 py-4 font-mono text-text-secondary font-bold">{cdc.saldo}</td>
                <td className="px-6 py-4 font-mono text-text-muted font-medium">{cdc.orcado}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => { setEditingCdc(cdc); setIsModalOpen(true); }}
                      className="p-2 rounded-xl bg-slate-50 text-text-secondary hover:text-blue-600 hover:bg-blue-50 border border-slate-100 transition-all"
                    >
                      <Edit size={14} />
                    </button>
                    <button 
                      onClick={() => handleDelete(cdc.id)}
                      className="p-2 rounded-xl bg-slate-50 text-text-secondary hover:text-red-600 hover:bg-red-50 border border-slate-100 transition-all"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingCdc(null); }}
        title={editingCdc ? "Editar Centro de Custo" : "Novo Centro de Custo"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Código</label>
                <span className="text-[8px] font-black text-accent-primary uppercase tracking-widest">Automático</span>
              </div>
              <input 
                name="codigo" 
                value={editingCdc ? editingCdc.codigo : (Math.max(0, ...cdcs.map(c => parseInt(c.codigo) || 0)) + 100).toString()} 
                readOnly
                className="form-input bg-slate-50 cursor-not-allowed text-text-muted" 
                placeholder="Gerado automaticamente" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nome do Centro de Custo</label>
              <input 
                name="nome" 
                defaultValue={editingCdc?.nome} 
                className="form-input" 
                placeholder="Ex: Mão de Obra Própria" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Tipo</label>
              <select 
                name="tipo" 
                defaultValue={editingCdc?.tipo || 'Analítico'} 
                className="form-input"
              >
                <option value="Analítico">Analítico</option>
                <option value="Sintético">Sintético</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Valor Executado</label>
              <input 
                name="saldo" 
                defaultValue={editingCdc?.saldo} 
                className="form-input" 
                placeholder="Ex: R$ 850K" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Valor Orçado</label>
              <input 
                name="orcado" 
                defaultValue={editingCdc?.orcado} 
                className="form-input" 
                placeholder="Ex: R$ 1.2M" 
                required 
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="btn-cancel px-6 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-save px-8 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider shadow-lg shadow-accent-primary/20 flex items-center gap-2"
            >
              <Save size={16} /> {editingCdc ? "Salvar Alterações" : "Cadastrar CDC"}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Centro de Custo"
        message="Deseja realmente excluir este Centro de Custo? Esta ação não poderá ser desfeita."
      />
    </div>
  );
}

function StatCard({ label, value, color, icon }: { label: string, value: string, color: string, icon: React.ReactNode }) {
  const colorMap: Record<string, string> = {
    accent: "text-accent-primary bg-accent-primary/5 border-accent-primary/10",
    green: "text-emerald-600 bg-emerald-50 border-emerald-100",
    red: "text-red-600 bg-red-50 border-red-100",
    yellow: "text-amber-600 bg-amber-50 border-amber-100"
  };
  return (
    <div className={cn("border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all", colorMap[color])}>
      <div className="flex items-center justify-between mb-2">
        <div className="text-[10px] uppercase tracking-wider font-bold opacity-80">{label}</div>
        <div className="opacity-40">{icon}</div>
      </div>
      <div className="font-display text-2xl leading-none tracking-tight">{value}</div>
    </div>
  );
}
