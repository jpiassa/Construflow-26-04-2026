import React, { useState } from 'react';
import { Download, PlusCircle, Search, UserCheck, HardHat, Edit, Trash2, Save, X, Phone, CreditCard, Calendar } from 'lucide-react';
import { Colaborador } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { DeleteConfirmModal } from '@/src/components/DeleteConfirmModal';
import { maskCPF, maskPhone, maskDate } from '@/src/lib/masks';

const COLABORADORES_MOCK: Colaborador[] = [
  { id: '1', codigo: '001', nome: 'Carlos Lima', cargo: 'Engenheiro Civil', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: '', cpf: '123.456.789-00', telefone: '(44) 9 9999-9999', dataNascimento: '15/05/1985' },
  { id: '2', codigo: '002', nome: 'Ana Souza', cargo: 'Engenheira Civil', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: '', cpf: '234.567.890-11', telefone: '(44) 9 8888-8888', dataNascimento: '22/08/1990' },
];

export function ColaboradoresView() {
  const [colaboradores, setColaboradores] = useState<Colaborador[]>(COLABORADORES_MOCK);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingColab, setEditingColab] = useState<Colaborador | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const colabData: Partial<Colaborador> = {
      nome: formData.get('nome') as string,
      cargo: formData.get('cargo') as string,
      empresa: formData.get('empresa') as string,
      status: formData.get('status') as any,
      codigo: formData.get('codigo') as string,
      cpf: formData.get('cpf') as string,
      telefone: formData.get('telefone') as string,
      dataNascimento: formData.get('dataNascimento') as string,
    };

    if (editingColab) {
      setColaboradores(prev => prev.map(c => c.id === editingColab.id ? { ...c, ...colabData } : c));
    } else {
      const newColab: Colaborador = {
        ...colabData as Colaborador,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
      };
      setColaboradores(prev => [newColab, ...prev]);
    }
    
    setIsModalOpen(false);
    setEditingColab(null);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setColaboradores(prev => prev.filter(c => c.id !== itemToDelete));
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const filteredColaboradores = colaboradores.filter(c => 
    c.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.cargo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.empresa.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Configurações · RH</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Cadastro de Colaboradores</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Gestão completa de colaboradores e equipes</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">
            <Download size={14} /> Exportar
          </button>
          <button 
            onClick={() => { setEditingColab(null); setIsModalOpen(true); }}
            className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20"
          >
            <PlusCircle size={14} /> Novo Colaborador
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input 
            type="text" 
            className="form-input pl-9" 
            placeholder="Buscar por nome, cargo, empresa..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todos os Cargos</option></select>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todos os Status</option></select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredColaboradores.map(colab => (
          <div key={colab.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-primary/40 hover:shadow-xl group">
            <div className="pt-8 pb-6 flex justify-center bg-slate-50 relative overflow-hidden">
              <div className="w-24 h-24 rounded-full border-4 border-white bg-white flex items-center justify-center text-accent-primary text-2xl font-bold shadow-md relative z-10 group-hover:scale-110 transition-transform duration-500">
                {colab.nome.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            <div className="p-5 text-center">
              <div className="text-[10px] font-mono font-bold text-accent-primary mb-1 tracking-wider">#{colab.codigo}</div>
              <div className="text-sm font-bold text-text-primary mb-1 truncate group-hover:text-accent-primary transition-colors">{colab.nome}</div>
              <div className="text-[10.5px] text-text-muted mb-3 font-semibold">{colab.cargo}</div>
              
              <div className="space-y-1.5 mb-5">
                <div className="text-[10px] text-text-secondary flex items-center justify-center gap-1.5 font-medium">
                  <HardHat size={12} className="text-accent-primary" /> {colab.empresa}
                </div>
                <div className="text-[10px] text-text-secondary flex items-center justify-center gap-1.5 font-medium">
                  <Phone size={12} className="text-accent-primary" /> {colab.telefone}
                </div>
              </div>
              
              <div className="flex items-center justify-center mb-6">
                <div className={cn(
                  "text-[9px] font-bold px-3 py-0.5 rounded-full border",
                  colab.status === 'Ativo' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"
                )}>
                  {colab.status}
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => { setEditingColab(colab); setIsModalOpen(true); }}
                  className="flex-1 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-text-secondary hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm"
                >
                  <Edit size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(colab.id)}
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
        onClose={() => { setIsModalOpen(false); setEditingColab(null); }}
        title={editingColab ? "Editar Colaborador" : "Novo Colaborador"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nome Completo</label>
              <input name="nome" defaultValue={editingColab?.nome} className="form-input" placeholder="Ex: Carlos Lima" required />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Código/Matrícula</label>
              <input name="codigo" defaultValue={editingColab?.codigo} className="form-input" placeholder="Ex: 001" required />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-1.5">
                <CreditCard size={12} className="text-accent-primary" /> CPF
              </label>
              <input 
                name="cpf" 
                value={editingColab?.cpf} 
                onChange={(e) => {
                  const val = maskCPF(e.target.value);
                  if (editingColab) setEditingColab({ ...editingColab, cpf: val });
                }}
                className="form-input" 
                placeholder="000.000.000-00" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-1.5">
                <Phone size={12} className="text-accent-primary" /> Telefone
              </label>
              <input 
                name="telefone" 
                value={editingColab?.telefone} 
                onChange={(e) => {
                  const val = maskPhone(e.target.value);
                  if (editingColab) setEditingColab({ ...editingColab, telefone: val });
                }}
                className="form-input" 
                placeholder="(00) 0 0000-0000" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted flex items-center gap-1.5">
                <Calendar size={12} className="text-accent-primary" /> Data de Nascimento
              </label>
              <input 
                name="dataNascimento" 
                value={editingColab?.dataNascimento} 
                onChange={(e) => {
                  const val = maskDate(e.target.value);
                  if (editingColab) setEditingColab({ ...editingColab, dataNascimento: val });
                }}
                className="form-input" 
                placeholder="dd/mm/aaaa" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Cargo</label>
              <input name="cargo" defaultValue={editingColab?.cargo} className="form-input" placeholder="Ex: Engenheiro Civil" required />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Empresa</label>
              <input name="empresa" defaultValue={editingColab?.empresa} className="form-input" placeholder="Ex: Evolution Empreendimentos" required />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Status</label>
              <select name="status" defaultValue={editingColab?.status || 'Ativo'} className="form-input">
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
                <option value="Férias">Férias</option>
                <option value="Afastado">Afastado</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-cancel px-6 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider">Cancelar</button>
            <button type="submit" className="btn-save px-8 h-11 rounded-xl font-bold text-[11px] uppercase tracking-wider shadow-lg shadow-accent-primary/20 flex items-center gap-2">
              <Save size={16} /> {editingColab ? "Salvar Alterações" : "Cadastrar Colaborador"}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Colaborador"
        message="Deseja realmente excluir este colaborador? Esta ação não poderá ser desfeita."
      />
    </div>
  );
}
