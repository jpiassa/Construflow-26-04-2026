import React, { useState, useEffect } from 'react';
import { Download, PlusCircle, Search, Boxes, Edit, Trash2, ArrowUpRight, ArrowDownLeft, Save, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { DeleteConfirmModal } from '@/src/components/DeleteConfirmModal';
import { NumberInput } from '@/src/components/common/NumberInput';

interface ItemEstoque {
  id: string;
  item: string;
  categoria: string;
  qtd: number;
  min: number;
  un: string;
  status: 'Ok' | 'Crítico' | 'Alerta';
}

const ESTOQUE_MOCK: ItemEstoque[] = [
  { id: '1', item: 'Cimento CP-II', categoria: 'Insumos', qtd: 142, min: 50, un: 'Sacos', status: 'Ok' },
  { id: '2', item: 'Aço CA-50 10mm', categoria: 'Ferragens', qtd: 850, min: 1000, un: 'Kg', status: 'Crítico' },
  { id: '3', item: 'Tubo PVC 100mm', categoria: 'Hidráulica', qtd: 45, min: 20, un: 'Barras', status: 'Ok' },
];

export function AlmoxarifadoView() {
  const [estoque, setEstoque] = useState<ItemEstoque[]>(ESTOQUE_MOCK);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ItemEstoque | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [formValues, setFormValues] = useState({
    item: '',
    categoria: 'Insumos',
    qtd: 0,
    min: 0,
    un: ''
  });

  useEffect(() => {
    if (editingItem) {
      setFormValues({
        item: editingItem.item,
        categoria: editingItem.categoria,
        qtd: editingItem.qtd,
        min: editingItem.min,
        un: editingItem.un
      });
    } else {
      setFormValues({
        item: '',
        categoria: 'Insumos',
        qtd: 0,
        min: 0,
        un: ''
      });
    }
  }, [editingItem, isModalOpen]);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const itemData: Partial<ItemEstoque> = {
      ...formValues
    };

    // Calculate status
    const status = itemData.qtd! <= itemData.min! ? 'Crítico' : 
                  itemData.qtd! <= itemData.min! * 1.2 ? 'Alerta' : 'Ok';
    
    itemData.status = status;

    if (editingItem) {
      setEstoque(prev => prev.map(i => i.id === editingItem.id ? { ...i, ...itemData } : i));
    } else {
      const newItem: ItemEstoque = {
        ...itemData as ItemEstoque,
        id: Math.random().toString(36).substr(2, 9),
      };
      setEstoque(prev => [newItem, ...prev]);
    }
    
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setEstoque(prev => prev.filter(i => i.id !== itemToDelete));
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const filteredEstoque = estoque.filter(i => 
    i.item.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Engenharia · Almoxarifado</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Controle de Estoque</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Gestão de materiais, insumos e ferramentas de consumo</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
            className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20"
          >
            <PlusCircle size={14} /> Novo Item
          </button>
          <button className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">
            <ArrowUpRight size={14} /> Saída
          </button>
          <button className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-all">
            <ArrowDownLeft size={14} /> Entrada
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Itens em Estoque" value={estoque.length.toString()} color="accent" />
        <StatCard label="Valor Total Est." value="R$ 142K" color="green" />
        <StatCard label="Abaixo do Mínimo" value={estoque.filter(i => i.status === 'Crítico').length.toString()} color="red" />
        <StatCard label="Movimentações (Mês)" value="156" color="yellow" />
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input 
            type="text" 
            className="form-input pl-9" 
            placeholder="Buscar item, categoria..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todas as Categorias</option></select>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50 text-text-muted uppercase tracking-wider font-bold border-b border-slate-200">
              <th className="px-6 py-4">Item</th>
              <th className="px-6 py-4">Categoria</th>
              <th className="px-6 py-4">Quantidade</th>
              <th className="px-6 py-4">Mínimo</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredEstoque.map(item => (
              <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-6 py-4 font-bold text-text-primary group-hover:text-accent-primary transition-colors">{item.item}</td>
                <td className="px-6 py-4 text-text-muted font-medium">{item.categoria}</td>
                <td className="px-6 py-4 font-mono font-bold text-text-secondary">{item.qtd} {item.un}</td>
                <td className="px-6 py-4 font-mono text-text-muted">{item.min} {item.un}</td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "px-2.5 py-0.5 rounded-full font-bold text-[9px] border",
                    item.status === 'Ok' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : 
                    item.status === 'Alerta' ? "bg-amber-50 text-amber-600 border-amber-100" :
                    "bg-red-50 text-red-600 border-red-100"
                  )}>
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => { setEditingItem(item); setIsModalOpen(true); }}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-text-secondary hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm"
                    >
                      <Edit size={14} />
                    </button>
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-text-secondary hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-all shadow-sm"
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
        onClose={() => { setIsModalOpen(false); setEditingItem(null); }}
        title={editingItem ? "Editar Item" : "Novo Item no Estoque"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nome do Item</label>
              <input 
                name="item" 
                value={formValues.item}
                onChange={(e) => setFormValues({ ...formValues, item: e.target.value })}
                className="form-input" 
                placeholder="Ex: Cimento CP-II" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Categoria</label>
              <select 
                name="categoria" 
                value={formValues.categoria}
                onChange={(e) => setFormValues({ ...formValues, categoria: e.target.value })}
                className="form-input"
              >
                <option value="Insumos">Insumos</option>
                <option value="Ferragens">Ferragens</option>
                <option value="Hidráulica">Hidráulica</option>
                <option value="Elétrica">Elétrica</option>
                <option value="Acabamento">Acabamento</option>
                <option value="Outros">Outros</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Quantidade Atual</label>
              <NumberInput 
                value={formValues.qtd}
                onChange={(val) => setFormValues({ ...formValues, qtd: val })}
                className="form-input" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Estoque Mínimo</label>
              <NumberInput 
                value={formValues.min}
                onChange={(val) => setFormValues({ ...formValues, min: val })}
                className="form-input" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Unidade de Medida</label>
              <input 
                name="un" 
                value={formValues.un}
                onChange={(e) => setFormValues({ ...formValues, un: e.target.value })}
                className="form-input" 
                placeholder="Ex: Sacos, Kg, Un, Barras" 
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
              <Save size={16} /> {editingItem ? "Salvar Alterações" : "Adicionar ao Estoque"}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Item do Estoque"
        message="Deseja realmente excluir este item do estoque? Esta ação não poderá ser desfeita."
      />
    </div>
  );
}

function StatCard({ label, value, color }: { label: string, value: string, color: string }) {
  const colorMap: Record<string, string> = {
    accent: "text-accent-primary bg-accent-primary/5 border-accent-primary/10",
    green: "text-emerald-600 bg-emerald-50 border-emerald-100",
    red: "text-red-600 bg-red-50 border-red-100",
    yellow: "text-amber-600 bg-amber-50 border-amber-100"
  };
  return (
    <div className={cn("bg-white border rounded-2xl p-4 shadow-sm transition-all hover:shadow-md", colorMap[color])}>
      <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1 font-bold">{label}</div>
      <div className="font-display text-2xl leading-none tracking-tight">{value}</div>
    </div>
  );
}
