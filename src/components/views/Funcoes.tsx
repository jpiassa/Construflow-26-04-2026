import React, { useState } from 'react';
import { Download, PlusCircle, Search, Network, Edit, Trash2, Save, X } from 'lucide-react';
import { Funcao } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { DeleteConfirmModal } from '@/src/components/DeleteConfirmModal';

const FUNCOES_MOCK: Funcao[] = [
  { id: '1', funcao: 'Engenheiro Civil Sênior', nivel: 'Estratégico', setor: 'Engenharia', epis: ['Capacete', 'Botina'], createdAt: '' },
  { id: '2', funcao: 'Mestre de Obras', nivel: 'Tático', setor: 'Obra', epis: ['Capacete', 'Botina', 'Colete'], createdAt: '' },
  { id: '3', funcao: 'Pedreiro', nivel: 'Operacional', setor: 'Obra', epis: ['Capacete', 'Botina', 'Luvas'], createdAt: '' },
];

export function FuncoesView() {
  const [funcoes, setFuncoes] = useState<Funcao[]>(FUNCOES_MOCK);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFunc, setEditingFunc] = useState<Funcao | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const funcData: Partial<Funcao> = {
      funcao: formData.get('funcao') as string,
      nivel: formData.get('nivel') as any,
      setor: formData.get('setor') as string,
      epis: (formData.get('epis') as string).split(',').map(s => s.trim()).filter(Boolean),
    };

    if (editingFunc) {
      setFuncoes(prev => prev.map(f => f.id === editingFunc.id ? { ...f, ...funcData } : f));
    } else {
      const newFunc: Funcao = {
        ...funcData as Funcao,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
      };
      setFuncoes(prev => [newFunc, ...prev]);
    }
    
    setIsModalOpen(false);
    setEditingFunc(null);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setFuncoes(prev => prev.filter(f => f.id !== itemToDelete));
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const filteredFuncoes = funcoes.filter(f => 
    f.funcao.toLowerCase().includes(searchTerm.toLowerCase()) ||
    f.setor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Configurações · RH</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Cadastro de Funções</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Definição de cargos, níveis e requisitos</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all">
            <Download size={14} /> Exportar
          </button>
          <button 
            onClick={() => { setEditingFunc(null); setIsModalOpen(true); }}
            className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20"
          >
            <PlusCircle size={14} /> Nova Função
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input 
            type="text" 
            className="form-input pl-9" 
            placeholder="Buscar por função, setor..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todos os Níveis</option></select>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todos os Setores</option></select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filteredFuncoes.map(func => (
          <div key={func.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-primary/40 hover:shadow-xl group">
            <div className="h-1.5 bg-accent-primary/80" />
            <div className="p-6">
              <div className="flex justify-center mb-5">
                <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-text-secondary group-hover:bg-accent-primary/10 group-hover:text-accent-primary transition-all duration-500 border border-slate-100">
                  <Network size={28} />
                </div>
              </div>
              <div className="text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-accent-primary mb-1.5">{func.nivel}</div>
                <div className="text-base font-bold text-text-primary mb-1 truncate group-hover:text-accent-primary transition-colors">{func.funcao}</div>
                <div className="text-[11px] text-text-muted mb-5 font-medium">{func.setor}</div>
                
                <div className="flex flex-wrap justify-center gap-1.5 mb-6">
                  {func.epis.map(epi => (
                    <span key={epi} className="text-[9px] font-bold px-2.5 py-1 rounded-full bg-slate-50 text-text-secondary border border-slate-100">
                      {epi}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2 pt-4 border-t border-slate-100">
                  <button 
                    onClick={() => { setEditingFunc(func); setIsModalOpen(true); }}
                    className="flex-1 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-text-secondary hover:text-blue-600 hover:bg-blue-50 hover:border-blue-100 transition-all"
                  >
                    <Edit size={14} />
                  </button>
                  <button 
                    onClick={() => handleDelete(func.id)}
                    className="flex-1 h-9 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-text-secondary hover:text-red-600 hover:bg-red-50 hover:border-red-100 transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingFunc(null); }}
        title={editingFunc ? "Editar Função" : "Nova Função"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nome da Função</label>
              <input 
                name="funcao" 
                defaultValue={editingFunc?.funcao} 
                className="form-input" 
                placeholder="Ex: Engenheiro Civil Sênior" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nível</label>
              <select 
                name="nivel" 
                defaultValue={editingFunc?.nivel || 'Operacional'} 
                className="form-input"
              >
                <option value="Operacional">Operacional</option>
                <option value="Tático">Tático</option>
                <option value="Estratégico">Estratégico</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Setor</label>
              <input 
                name="setor" 
                defaultValue={editingFunc?.setor} 
                className="form-input" 
                placeholder="Ex: Engenharia" 
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">EPIs Necessários (separados por vírgula)</label>
              <input 
                name="epis" 
                defaultValue={editingFunc?.epis.join(', ')} 
                className="form-input" 
                placeholder="Ex: Capacete, Botina, Luvas" 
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
              <Save size={16} /> {editingFunc ? "Salvar Alterações" : "Cadastrar Função"}
            </button>
          </div>
        </form>
      </Modal>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Função"
        message="Deseja realmente excluir esta função? Esta ação não poderá ser desfeita."
      />
    </div>
  );
}
