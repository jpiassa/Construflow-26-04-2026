import React, { useState } from 'react';
import { Download, PlusCircle, Search, Boxes, Edit, Trash2, MapPin, Wrench, Save, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { DeleteConfirmModal } from '@/src/components/DeleteConfirmModal';

interface Equipamento {
  id: string;
  codigo: string;
  nome: string;
  marca: string;
  status: 'Disponível' | 'Em Uso' | 'Manutenção' | 'Baixado';
  obra: string;
  ultimaRev: string;
}

const EQUIPAMENTOS_MOCK: Equipamento[] = [
  { id: '1', codigo: 'EQ-001', nome: 'Betoneira 400L', marca: 'Menegotti', status: 'Em Uso', obra: 'Residencial Torre Âncora', ultimaRev: '2026-02-10' },
  { id: '2', codigo: 'EQ-002', nome: 'Vibrador de Imersão', marca: 'Bosch', status: 'Disponível', obra: 'Almoxarifado Central', ultimaRev: '2026-01-25' },
  { id: '3', codigo: 'EQ-003', nome: 'Andaime Fachadeiro (Kit)', marca: 'Urbe', status: 'Em Uso', obra: 'Ed. Sunrise', ultimaRev: '2026-03-05' },
];

export function EquipamentosView() {
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>(EQUIPAMENTOS_MOCK);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEquipamento, setEditingEquipamento] = useState<Equipamento | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const equipamentoData: Partial<Equipamento> = {
      codigo: formData.get('codigo') as string,
      nome: formData.get('nome') as string,
      marca: formData.get('marca') as string,
      status: formData.get('status') as any,
      obra: formData.get('obra') as string,
      ultimaRev: formData.get('ultimaRev') as string,
    };

    if (editingEquipamento) {
      setEquipamentos(prev => prev.map(eq => eq.id === editingEquipamento.id ? { ...eq, ...equipamentoData } : eq));
    } else {
      const newEquipamento: Equipamento = {
        ...equipamentoData as Equipamento,
        id: Math.random().toString(36).substr(2, 9),
      };
      setEquipamentos(prev => [newEquipamento, ...prev]);
    }
    
    setIsModalOpen(false);
    setEditingEquipamento(null);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setEquipamentos(prev => prev.filter(eq => eq.id !== itemToDelete));
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const filteredEquipamentos = equipamentos.filter(eq => 
    eq.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    eq.marca.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Configurações · Ativos</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Gestão de Equipamentos</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Controle de equipamentos de médio porte e revisões</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">
            <Download size={14} /> Exportar
          </button>
          <button 
            onClick={() => { setEditingEquipamento(null); setIsModalOpen(true); }}
            className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20"
          >
            <PlusCircle size={14} /> Novo Equipamento
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input 
            type="text" 
            className="form-input pl-9" 
            placeholder="Buscar por nome, código, marca..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todos os Status</option></select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredEquipamentos.map(eq => (
          <div key={eq.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-primary/40 hover:shadow-xl group">
            <div className="h-28 bg-slate-50 flex items-center justify-center text-slate-200 relative overflow-hidden">
              <Boxes size={48} className="relative z-10 group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] font-mono font-bold text-accent-primary tracking-wider">#{eq.codigo}</div>
                <div className={cn(
                  "text-[9px] font-bold px-2 py-0.5 rounded-full border",
                  eq.status === 'Em Uso' ? "bg-blue-50 text-blue-600 border-blue-100" : 
                  eq.status === 'Disponível' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                  eq.status === 'Manutenção' ? "bg-amber-50 text-amber-600 border-amber-100" :
                  "bg-red-50 text-red-600 border-red-100"
                )}>
                  {eq.status}
                </div>
              </div>
              <div className="text-sm font-bold text-text-primary mb-1 truncate group-hover:text-accent-primary transition-colors">{eq.nome}</div>
              <div className="text-[10px] text-text-muted mb-4 font-semibold">{eq.marca}</div>
              
              <div className="space-y-1.5 mb-6">
                <div className="flex items-center gap-2 text-[10px] text-text-secondary font-medium">
                  <MapPin size={12} className="text-accent-primary" /> {eq.obra}
                </div>
                <div className="text-[10px] text-text-muted font-bold flex items-center gap-2">
                  <Wrench size={12} className="text-accent-primary" />
                  Última rev: <span className="text-text-primary">{eq.ultimaRev}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => { setEditingEquipamento(eq); setIsModalOpen(true); }}
                  className="flex-1 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-text-secondary hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm"
                >
                  <Edit size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(eq.id)}
                  className="flex-1 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-text-secondary hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-all shadow-sm"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingEquipamento(null); }}
        title={editingEquipamento ? "Editar Equipamento" : "Novo Equipamento"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Código</label>
              <input 
                name="codigo" 
                defaultValue={editingEquipamento?.codigo} 
                className="form-input" 
                placeholder="Ex: EQ-001" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nome do Equipamento</label>
              <input 
                name="nome" 
                defaultValue={editingEquipamento?.nome} 
                className="form-input" 
                placeholder="Ex: Betoneira 400L" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Marca</label>
              <input 
                name="marca" 
                defaultValue={editingEquipamento?.marca} 
                className="form-input" 
                placeholder="Ex: Menegotti" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Status</label>
              <select 
                name="status" 
                defaultValue={editingEquipamento?.status || 'Disponível'} 
                className="form-input"
              >
                <option value="Disponível">Disponível</option>
                <option value="Em Uso">Em Uso</option>
                <option value="Manutenção">Manutenção</option>
                <option value="Baixado">Baixado</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Obra / Localização</label>
              <input 
                name="obra" 
                defaultValue={editingEquipamento?.obra} 
                className="form-input" 
                placeholder="Ex: Residencial Torre Âncora" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Última Revisão</label>
              <input 
                name="ultimaRev" 
                type="date"
                defaultValue={editingEquipamento?.ultimaRev} 
                className="form-input" 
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
              <Save size={16} /> {editingEquipamento ? "Salvar Alterações" : "Cadastrar Equipamento"}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Equipamento"
        message="Deseja realmente excluir este equipamento? Esta ação não poderá ser desfeita."
      />
    </div>
  );
}
