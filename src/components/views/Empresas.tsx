import React, { useState } from 'react';
import { Download, PlusCircle, Search, Building2, Star, Edit, Trash2, Save, X, List, LayoutGrid, Grid3X3, CreditCard, Menu, ChevronDown, MapPin, Phone, User, MessageCircle, HardHat, Play, Clock, CheckCircle2, Users } from 'lucide-react';
import { Empresa, Colaborador } from '@/src/types';
import { cn, openWhatsApp, formatNumber } from '@/src/lib/utils';
import { EmpresaForm } from './EmpresaForm';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { maskCNPJ } from '@/src/lib/masks';

const COLABORADORES_MOCK: Colaborador[] = [
  { id: '1', codigo: '123456', nome: 'Carlos Lima', cargo: 'Engenheiro Civil', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: '' },
  { id: '2', codigo: '', nome: 'Ricardo Melo', cargo: 'Encarregado de Obras', status: 'Ativo', empresa: 'Construtora Alfa Ltda', createdAt: '' },
  { id: '3', codigo: '654321', nome: 'Ana Souza', cargo: 'Engenheira Civil', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: '' },
  { id: '4', codigo: '999888', nome: 'Patrícia Rocha', cargo: 'Arquiteta', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: '' },
];

const EMPRESAS_MOCK: Empresa[] = [
  { id: '1', razao: 'Evolution Empreendimentos Imobiliários', fantasia: 'Evolution Empreendimentos', cnpj: '00.000.000/0001-00', ramo: 'Construção Civil', responsavel: 'Juliano Piassa', ativo: true, score: 9.5, colaboradores: ['Carlos Lima', 'Ana Souza'], createdAt: new Date().toISOString() },
  { id: '2', razao: 'Construtora Alfa Ltda', fantasia: 'Alfa Construções', cnpj: '11.111.111/0001-11', ramo: 'Construção Civil', responsavel: 'Ricardo Melo', ativo: true, score: 8.0, colaboradores: ['Felipe Torres'], createdAt: new Date().toISOString() },
];

export function EmpresasView() {
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [editingEmpresa, setEditingEmpresa] = useState<Empresa | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos os Status');
  const [ramoFilter, setRamoFilter] = useState('Todos os Ramos');
  const [sortOption, setSortOption] = useState('Nome A->Z');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'grid3x3' | 'card'>('grid');

  React.useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      await Promise.all([fetchEmpresas(), fetchColaboradores()]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchEmpresas = async () => {
    try {
      const response = await fetch('/api/empresas');
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Erro do servidor (${response.status}): ${text.slice(0, 100)}`);
      }
      const data = await response.json();
      setEmpresas(data);
    } catch (error) {
      console.error('Erro ao buscar empresas:', error);
    }
  };

  const fetchColaboradores = async () => {
    try {
      const response = await fetch('/api/colaboradores');
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Erro do servidor (${response.status}): ${text.slice(0, 100)}`);
      }
      const data = await response.json();
      setColaboradores(data);
    } catch (error) {
      console.error('Erro ao buscar colaboradores:', error);
    }
  };

  const handleSave = async (empresaData: Partial<Empresa>) => {
    // Close modal immediately
    const currentEditing = editingEmpresa;
    setIsModalOpen(false);
    setEditingEmpresa(null);

    try {
      if (currentEditing) {
        const response = await fetch(`/api/empresas/${currentEditing.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(empresaData),
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Erro do servidor (${response.status}): ${text.slice(0, 100)}`);
        }
        const updated = await response.json();
        setEmpresas(prev => prev.map(e => e.id === currentEditing.id ? updated : e));
      } else {
        const response = await fetch('/api/empresas', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(empresaData),
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Erro do servidor (${response.status}): ${text.slice(0, 100)}`);
        }
        const created = await response.json();
        setEmpresas(prev => [created, ...prev]);
      }
    } catch (error) {
      console.error('Erro ao salvar empresa:', error);
      alert(error instanceof Error ? error.message : 'Erro desconhecido ao salvar empresa');
    }
  };

  const handleDelete = async (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      const response = await fetch(`/api/empresas/${itemToDelete}`, { method: 'DELETE' });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Erro do servidor (${response.status}): ${text.slice(0, 100)}`);
      }
      setEmpresas(prev => prev.filter(e => e.id !== itemToDelete));
      setItemToDelete(null);
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Erro ao excluir empresa:', error);
      alert(error instanceof Error ? error.message : 'Erro desconhecido ao excluir empresa');
    }
  };

  const exportToCSV = () => {
    const headers = ['Razão Social', 'Nome Fantasia', 'CNPJ', 'Ramo', 'Responsável', 'Status', 'Score'];
    const rows = empresas.map(e => [
      `"${e.razao}"`,
      `"${e.fantasia}"`,
      `"${e.cnpj}"`,
      `"${e.ramo}"`,
      `"${e.responsavel}"`,
      e.ativo ? 'Ativa' : 'Inativa',
      e.score
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `empresas_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredEmpresas = empresas
    .filter(e => {
      const matchesSearch = 
        e.fantasia.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.razao.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.cnpj.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.ramo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.responsavel.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = 
        statusFilter === 'Todos os Status' || 
        (statusFilter === 'Ativas' && e.ativo) || 
        (statusFilter === 'Inativas' && !e.ativo);
      
      const matchesRamo = 
        ramoFilter === 'Todos os Ramos' || 
        e.ramo === ramoFilter;
      
      return matchesSearch && matchesStatus && matchesRamo;
    })
    .sort((a, b) => {
      switch (sortOption) {
        case 'Nome A->Z':
          return a.fantasia.localeCompare(b.fantasia);
        case 'Nome Z->A':
          return b.fantasia.localeCompare(a.fantasia);
        case 'Score ↓':
          return b.score - a.score;
        case 'Score ↑':
          return a.score - b.score;
        case 'Colaboradores ↓':
          return (b.colaboradores?.length || 0) - (a.colaboradores?.length || 0);
        case 'Contratação ↑':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'Contratação ↓':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c07010] font-black mb-2">O CONFIGURAÇÕES · CORPORATIVO</div>
          <h2 className="font-display text-[48px] tracking-[1px] text-slate-900 leading-[1] uppercase font-bold">Cadastro de Empresas</h2>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-5 h-12 rounded-2xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={16} /> Exportar
          </button>
          <button 
            onClick={() => { setEditingEmpresa(null); setIsModalOpen(true); }}
            className="flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-6 h-12 rounded-2xl bg-[#c07010] text-white shadow-lg shadow-[#c07010]/20 hover:bg-[#a05d0d] transition-all"
          >
            <PlusCircle size={16} /> Nova Empresa
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <StatCard label="Total de Empresas" value={formatNumber(empresas.length)} color="orange" icon={HardHat} />
        <StatCard label="Ativas" value={formatNumber(empresas.filter(e => e.ativo).length)} color="green" icon={Play} />
        <StatCard label="Inativas" value={formatNumber(empresas.filter(e => !e.ativo).length)} color="blue" icon={Clock} />
        <StatCard label="Score Médio" value={formatNumber(empresas.reduce((acc, curr) => acc + curr.score, 0) / empresas.length || 0)} color="purple" icon={CheckCircle2} />
        <StatCard label="Funcionários Vinculados" value={formatNumber(colaboradores.length)} color="pink" icon={Users} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[400px]">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#c07010] transition-all shadow-sm placeholder:text-slate-400" 
            placeholder="Buscar por razão social, fantasia, CNPJ, ramo, responsável..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none h-12 pl-4 pr-10 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none focus:border-[#c07010] transition-all shadow-sm min-w-[140px] cursor-pointer"
            >
              <option>Todos os Status</option>
              <option>Ativas</option>
              <option>Inativas</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select 
              value={ramoFilter}
              onChange={(e) => setRamoFilter(e.target.value)}
              className="appearance-none h-12 pl-4 pr-10 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none focus:border-[#c07010] transition-all shadow-sm min-w-[160px] cursor-pointer"
            >
              <option>Todos os Ramos</option>
              <option>Construção Civil</option>
              <option>Materiais de Construção</option>
              <option>Elétrica</option>
              <option>Hidráulica</option>
              <option>Locação de Equipamentos</option>
              <option>Engenharia</option>
              <option>Serviços Gerais</option>
              <option>Outro</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select 
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="appearance-none h-12 pl-4 pr-10 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none focus:border-[#c07010] transition-all shadow-sm min-w-[140px] cursor-pointer"
            >
              <option>Nome A→Z</option>
              <option>Nome Z→A</option>
              <option>Contratação ↑</option>
              <option>Contratação ↓</option>
              <option>Score ↓</option>
              <option>Score ↑</option>
              <option>Colaboradores ↓</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          <div className="flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm h-12 items-center gap-1">
            <button 
              onClick={() => setViewMode('list')}
              className={cn("p-2 rounded-lg transition-all", viewMode === 'list' ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-slate-50")}
            >
              <List size={18} />
            </button>
            <button 
              onClick={() => setViewMode('grid')}
              className={cn("p-2 rounded-lg transition-all", viewMode === 'grid' ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-slate-50")}
            >
              <LayoutGrid size={18} />
            </button>
            <button 
              onClick={() => setViewMode('grid3x3')}
              className={cn("p-2 rounded-lg transition-all", viewMode === 'grid3x3' ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-slate-50")}
            >
              <Grid3X3 size={18} />
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEmpresas.map(emp => (
            <EmpresaCard key={emp.id} emp={emp} onEdit={setEditingEmpresa} onDelete={handleDelete} setIsModalOpen={setIsModalOpen} />
          ))}
        </div>
      )}

      {viewMode === 'grid3x3' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredEmpresas.map(emp => (
            <EmpresaCard key={emp.id} emp={emp} onEdit={setEditingEmpresa} onDelete={handleDelete} setIsModalOpen={setIsModalOpen} compact />
          ))}
        </div>
      )}

      {viewMode === 'card' && (
        <div className="space-y-4">
          {filteredEmpresas.map(emp => (
            <div key={emp.id} className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between hover:shadow-md transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 font-bold">
                  {emp.fantasia.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{emp.fantasia}</div>
                  <div className="text-[10px] text-slate-500">{emp.cnpj}</div>
                </div>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">Ramo</div>
                  <div className="text-[10px] font-medium text-slate-700">{emp.ramo}</div>
                </div>
                <div className="text-center">
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">Score</div>
                  <div className="text-[10px] font-bold text-[#c07010]">{formatNumber(emp.score)}/10</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setEditingEmpresa(emp); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(emp.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'list' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">EMPRESA</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">CNPJ</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">ENDEREÇO</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">CIDADE</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">RESPONSÁVEL</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">TELEFONE</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">RAMO</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400">STATUS</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-900">SCORE</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 text-right">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmpresas.map(emp => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="text-xs font-bold text-slate-900">{emp.fantasia}</div>
                      <div className="text-[10px] text-slate-400">{emp.razao}</div>
                    </td>
                    <td className="px-6 py-4 text-[10px] font-mono font-bold text-[#c07010]">{emp.cnpj}</td>
                    <td className="px-6 py-4 text-[10px] font-medium text-slate-600 uppercase">
                      {emp.logradouro ? `${emp.logradouro}${emp.numero ? `, ${emp.numero}` : ''}` : '-'}
                    </td>
                    <td className="px-6 py-4 text-[10px] font-medium text-slate-600 uppercase">{emp.cidade || '-'}</td>
                    <td className="px-6 py-4 text-[10px] font-medium text-slate-600 uppercase">{emp.responsavel || '-'}</td>
                    <td className="px-6 py-4">
                      {emp.tel1 ? (
                        <button 
                          onClick={(e) => { e.stopPropagation(); openWhatsApp(emp.tel1); }}
                          className="text-[10px] font-medium text-slate-600 hover:text-[#c07010] transition-colors flex items-center gap-1 group/wa"
                        >
                          <Phone size={10} className="text-slate-400 group-hover/wa:text-[#c07010]" />
                          {emp.tel1}
                          <MessageCircle size={10} className="text-[#25D366] opacity-0 group-hover/wa:opacity-100 transition-opacity" />
                        </button>
                      ) : (
                        <span className="text-[10px] font-medium text-slate-600">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-[10px] font-medium text-slate-600">{emp.ramo}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "text-[8px] font-bold px-2 py-0.5 rounded-full border",
                        emp.ativo ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-red-50 text-red-600 border-red-100"
                      )}>
                        {emp.ativo ? 'Ativa' : 'Inativa'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-[10px] font-bold text-[#c07010] bg-[#c07010]/5 px-2 py-1 rounded-md border border-[#c07010]/10 w-fit">
                        <Star size={10} fill="currentColor" /> {formatNumber(emp.score)}/10
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={() => { setEditingEmpresa(emp); setIsModalOpen(true); }} className="p-1 text-slate-400 hover:text-blue-600 transition-colors"><Edit size={16} /></button>
                        <button onClick={() => handleDelete(emp.id)} className="p-1 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <EmpresaForm 
          empresa={editingEmpresa || undefined}
          onClose={() => { setIsModalOpen(false); setEditingEmpresa(null); }}
          onSave={handleSave}
          colaboradores={colaboradores}
          onRefreshColaboradores={fetchColaboradores}
        />
      )}

      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Empresa"
        message="Deseja realmente excluir esta empresa? Todos os dados vinculados serão removidos."
      />
    </div>
  );
}

interface EmpresaCardProps {
  emp: Empresa;
  onEdit: (emp: Empresa) => void;
  onDelete: (id: string) => void;
  setIsModalOpen: (open: boolean) => void;
  compact?: boolean;
}

const EmpresaCard: React.FC<EmpresaCardProps> = ({ emp, onEdit, onDelete, setIsModalOpen, compact = false }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-[#c07010]/40 hover:shadow-xl group">
      <div className={cn("bg-slate-50 flex items-center justify-center text-slate-300 font-display relative overflow-hidden", compact ? "h-16 text-xl" : "h-24 text-3xl")}>
        <span className="relative z-10 group-hover:scale-110 transition-transform duration-500">{emp.fantasia.charAt(0)}</span>
        <div className="absolute inset-0 bg-gradient-to-br from-[#c07010]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>
      <div className={compact ? "p-3" : "p-5"}>
        <div className={cn("font-bold text-slate-900 mb-1 truncate group-hover:text-[#c07010] transition-colors", compact ? "text-xs" : "text-sm")}>{emp.fantasia}</div>
        {!compact && <div className="text-[10px] text-slate-500 mb-2 truncate font-medium">{emp.razao}</div>}
        <div className="text-[10px] font-mono font-bold text-slate-400 mb-4 tracking-tight">{emp.cnpj}</div>
        
        {!compact && (
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium uppercase">
              <MapPin size={12} className="text-slate-400" />
              <span className="truncate">{emp.logradouro ? `${emp.logradouro}${emp.numero ? `, ${emp.numero}` : ''}` : '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium uppercase">
              <Building2 size={12} className="text-slate-400" />
              <span className="truncate">{emp.cidade || '-'}</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
              <Phone size={12} className="text-slate-400" />
              <button 
                onClick={(e) => { e.stopPropagation(); openWhatsApp(emp.tel1); }}
                className="truncate hover:text-[#c07010] transition-colors flex items-center gap-1 group/wa"
              >
                {emp.tel1 || '-'}
                {emp.tel1 && <MessageCircle size={10} className="text-[#25D366] opacity-0 group-hover/wa:opacity-100 transition-opacity" />}
              </button>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium uppercase">
              <User size={12} className="text-slate-400" />
              <span className="truncate">{emp.responsavel || '-'}</span>
            </div>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-5">
          <div className={cn(
            "text-[9px] font-bold px-2 py-0.5 rounded-full border",
            emp.ativo ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-red-50 text-red-600 border-red-100"
          )}>
            {emp.ativo ? 'Ativa' : 'Inativa'}
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold text-[#c07010] bg-[#c07010]/5 px-2 py-0.5 rounded-md border border-[#c07010]/10">
            <Star size={10} fill="currentColor" /> {formatNumber(emp.score)}/10
          </div>
        </div>

        <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
          <button 
            onClick={() => { onEdit(emp); setIsModalOpen(true); }}
            className="flex-1 h-9 rounded-xl border border-slate-100 text-[10px] font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
          >
            <Edit size={14} /> {compact ? '' : 'Editar'}
          </button>
          <button 
            onClick={() => onDelete(emp.id)}
            className="w-9 h-9 rounded-xl border border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all flex items-center justify-center"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

function StatCard({ label, value, color, icon: Icon }: { label: string, value: string, color: string, icon: any }) {
  const colorMap: Record<string, string> = {
    orange: "bg-[#fffaf5] border-[#fdecdb] text-[#c07010]",
    green: "bg-[#f5fdf7] border-[#e1f9e9] text-[#10b981]",
    blue: "bg-[#f5f9fd] border-[#e1effd] text-[#3b82f6]",
    purple: "bg-[#f9f5fd] border-[#ede1fd] text-[#8b5cf6]",
    pink: "bg-[#fdf5f5] border-[#fde1e1] text-[#ef4444]"
  };
  return (
    <div className={cn("border rounded-[24px] p-6 h-32 flex flex-col justify-between transition-all hover:shadow-md relative overflow-hidden group", colorMap[color])}>
      <div className="flex justify-between items-start relative z-10">
        <div className="text-[10px] text-slate-400 uppercase tracking-[1.5px] font-black">{label}</div>
        <Icon size={20} className="opacity-40 group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="font-display text-[48px] leading-none tracking-tight font-bold relative z-10">{value}</div>
      <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
        <Icon size={100} />
      </div>
    </div>
  );
}
