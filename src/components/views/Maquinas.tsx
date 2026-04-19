import React, { useState, useEffect } from 'react';
import { Download, PlusCircle, Search, Tractor, Edit, Trash2, Calendar, MapPin, Save, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { NumberInput } from '@/src/components/common/NumberInput';

interface Maquina {
  id: string;
  codigo: string;
  nome: string;
  marca: string;
  status: 'Disponível' | 'Em Uso' | 'Manutenção' | 'Baixado';
  obra: string;
  horimetro: number;
  proxManut: string;
}

const MAQUINAS_MOCK: Maquina[] = [
  { id: '1', codigo: 'MQ-001', nome: 'Escavadeira Hidráulica 20t', marca: 'Caterpillar', status: 'Em Uso', obra: 'Residencial Torre Âncora', horimetro: 1245, proxManut: '2026-04-15' },
  { id: '2', codigo: 'MQ-002', nome: 'Retroescavadeira 4x4', marca: 'JCB', status: 'Manutenção', obra: 'Oficina Central', horimetro: 890, proxManut: '2026-03-30' },
  { id: '3', codigo: 'MQ-003', nome: 'Rolo Compactador', marca: 'Dynapac', status: 'Disponível', obra: 'Pátio Evolution', horimetro: 450, proxManut: '2026-05-10' },
];

export function MaquinasView() {
  const [maquinas, setMaquinas] = useState<Maquina[]>(MAQUINAS_MOCK);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaquina, setEditingMaquina] = useState<Maquina | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [formValues, setFormValues] = useState({
    codigo: '',
    nome: '',
    marca: '',
    status: 'Disponível' as Maquina['status'],
    obra: '',
    horimetro: 0,
    proxManut: ''
  });

  useEffect(() => {
    if (editingMaquina) {
      setFormValues({
        codigo: editingMaquina.codigo,
        nome: editingMaquina.nome,
        marca: editingMaquina.marca,
        status: editingMaquina.status,
        obra: editingMaquina.obra,
        horimetro: editingMaquina.horimetro,
        proxManut: editingMaquina.proxManut
      });
    } else {
      setFormValues({
        codigo: '',
        nome: '',
        marca: '',
        status: 'Disponível',
        obra: '',
        horimetro: 0,
        proxManut: ''
      });
    }
  }, [editingMaquina, isModalOpen]);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const maquinaData: Partial<Maquina> = {
      ...formValues
    };

    if (editingMaquina) {
      setMaquinas(prev => prev.map(m => m.id === editingMaquina.id ? { ...m, ...maquinaData } : m));
    } else {
      const newMaquina: Maquina = {
        ...maquinaData as Maquina,
        id: Math.random().toString(36).substr(2, 9),
      };
      setMaquinas(prev => [newMaquina, ...prev]);
    }
    
    setIsModalOpen(false);
    setEditingMaquina(null);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setMaquinas(prev => prev.filter(m => m.id !== itemToDelete));
      setItemToDelete(null);
      setIsDeleteModalOpen(false);
    }
  };

  const filteredMaquinas = maquinas.filter(m => 
    m.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.marca.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Configurações · Ativos</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Gestão de Máquinas</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Controle de frota pesada, horímetros e manutenções</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">
            <Download size={14} /> Exportar
          </button>
          <button 
            onClick={() => { setEditingMaquina(null); setIsModalOpen(true); }}
            className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20"
          >
            <PlusCircle size={14} /> Nova Máquina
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
        <select className="form-input w-[180px] font-bold text-xs"><option>Todas as Obras</option></select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMaquinas.map(maq => (
          <div key={maq.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-primary/40 hover:shadow-xl group">
            <div className="h-32 bg-slate-50 flex items-center justify-center text-slate-200 relative overflow-hidden">
              <Tractor size={48} className="relative z-10 group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[10px] font-mono font-bold text-accent-primary tracking-wider">#{maq.codigo}</div>
                <div className={cn(
                  "text-[9px] font-bold px-2 py-0.5 rounded-full border",
                  maq.status === 'Em Uso' ? "bg-blue-50 text-blue-600 border-blue-100" : 
                  maq.status === 'Manutenção' ? "bg-red-50 text-red-600 border-red-100" : 
                  maq.status === 'Disponível' ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                  "bg-slate-50 text-slate-600 border-slate-100"
                )}>
                  {maq.status}
                </div>
              </div>
              <div className="text-sm font-bold text-text-primary mb-1 truncate group-hover:text-accent-primary transition-colors">{maq.nome}</div>
              <div className="text-[10px] text-text-muted mb-4 font-semibold">{maq.marca}</div>
              
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-[10px] text-text-secondary font-medium">
                  <MapPin size={12} className="text-accent-primary" /> {maq.obra}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-text-secondary font-medium">
                  <Calendar size={12} className="text-accent-primary" /> Manut. em {maq.proxManut}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-text-secondary font-medium">
                  <div className="w-4 h-4 rounded-md bg-accent-primary/10 flex items-center justify-center text-[7px] font-bold text-accent-primary border border-accent-primary/10">H</div>
                  Horímetro: <span className="font-bold text-text-primary">{maq.horimetro}h</span>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => { setEditingMaquina(maq); setIsModalOpen(true); }}
                  className="flex-1 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-text-secondary hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm"
                >
                  <Edit size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(maq.id)}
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
        onClose={() => { setIsModalOpen(false); setEditingMaquina(null); }}
        title={editingMaquina ? "Editar Máquina" : "Nova Máquina"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Código</label>
              <input 
                name="codigo" 
                value={formValues.codigo}
                onChange={(e) => setFormValues({ ...formValues, codigo: e.target.value })}
                className="form-input" 
                placeholder="Ex: MQ-001" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nome da Máquina</label>
              <input 
                name="nome" 
                value={formValues.nome}
                onChange={(e) => setFormValues({ ...formValues, nome: e.target.value })}
                className="form-input" 
                placeholder="Ex: Escavadeira Hidráulica" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Marca</label>
              <input 
                name="marca" 
                value={formValues.marca}
                onChange={(e) => setFormValues({ ...formValues, marca: e.target.value })}
                className="form-input" 
                placeholder="Ex: Caterpillar" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Status</label>
              <select 
                name="status" 
                value={formValues.status}
                onChange={(e) => setFormValues({ ...formValues, status: e.target.value as any })}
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
                value={formValues.obra}
                onChange={(e) => setFormValues({ ...formValues, obra: e.target.value })}
                className="form-input" 
                placeholder="Ex: Residencial Torre Âncora" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Horímetro Atual (h)</label>
              <NumberInput 
                value={formValues.horimetro}
                onChange={(val) => setFormValues({ ...formValues, horimetro: val })}
                className="form-input" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Próxima Manutenção</label>
              <input 
                name="proxManut" 
                type="date"
                value={formValues.proxManut}
                onChange={(e) => setFormValues({ ...formValues, proxManut: e.target.value })}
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
              <Save size={16} /> {editingMaquina ? "Salvar Alterações" : "Cadastrar Máquina"}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Máquina"
        message="Deseja realmente excluir esta máquina? Todos os dados vinculados serão removidos permanentemente."
      />
    </div>
  );
}
