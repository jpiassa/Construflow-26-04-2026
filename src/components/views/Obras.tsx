import React, { useState } from 'react';
import { Download, PlusCircle, Search, Building2, HardHat, List, LayoutGrid, Edit, Trash2, Eye, MapPin, Users, Grid3X3, CreditCard, Menu, ChevronDown, Play, CheckCircle2, Clock, PauseCircle, Database } from 'lucide-react';
import { Obra, Empresa, Colaborador } from '@/src/types';
import { planningService, PlanningBase } from '@/src/services/planningService';
import { cn, formatNumber, formatCurrency } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { ObraForm } from './ObraForm';
import { DeleteConfirmModal } from '../DeleteConfirmModal';
import { ObraSummaryModal } from './ObraSummaryModal';

const EMPRESAS_MOCK: Empresa[] = [
  { id: '1', razao: 'Evolution Empreendimentos Imobiliários', fantasia: 'Evolution Empreendimentos', cnpj: '00.000.000/0001-00', ramo: 'Construção Civil', responsavel: 'Juliano Piassa', ativo: true, score: 9.5, colaboradores: [], createdAt: '' },
  { id: '2', razao: 'Construtora Alfa Ltda', fantasia: 'Construtora Alfa Ltda', cnpj: '11.111.111/0001-11', ramo: 'Construção Civil', responsavel: 'Ricardo Melo', ativo: true, score: 8.0, colaboradores: [], createdAt: '' },
  { id: '3', razao: 'Instalações Beta ME', fantasia: 'Instalações Beta ME', cnpj: '22.222.222/0001-22', ramo: 'Instalações', responsavel: 'Beto Silva', ativo: true, score: 7.5, colaboradores: [], createdAt: '' },
];

const COLABORADORES_MOCK: Colaborador[] = [
  { id: '1', codigo: '123456', nome: 'Carlos Lima', cargo: 'Engenheiro Civil', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: '' },
  { id: '2', codigo: '', nome: 'Ricardo Melo', cargo: 'Encarregado de Obras', status: 'Ativo', empresa: 'Construtora Alfa Ltda', createdAt: '' },
  { id: '3', codigo: '654321', nome: 'Ana Souza', cargo: 'Engenheira Civil', status: 'Ativo', empresa: 'Evolution Empreendimentos', createdAt: '' },
];

const OBRAS_MOCK: Obra[] = [
  { 
    id: '1', 
    codigo: '003', 
    nome: 'PIASSA FAMILY', 
    cidade: 'Maringá', 
    status: 'Planejada', 
    progresso: 0, 
    responsavel: 'Carlos Lima', 
    createdAt: new Date().toISOString(), 
    cep: '87030-450', 
    logradouro: 'RUA DAS AMEIXAS', 
    bairro: 'Vila Morangueira', 
    numero: '100', 
    estado: 'PR', 
    pais: 'Brasil',
    cno: '12.345.67890-12',
    etapa: 'FUNDAÇÃO',
    dataInicio: '2026-01-10',
    previsaoEncerramento: '2026-12-30',
    dias: 34,
    situacao: 'EM DIA',
    foto: 'https://picsum.photos/seed/piassa/800/600',
    funcionariosVinculados: ['1', '2', '3']
  },
  { 
    id: '2', 
    codigo: '12.345.6', 
    nome: 'Residencial Torre Âncora', 
    cidade: 'Maringá', 
    status: 'Em Execução', 
    progresso: 84, 
    responsavel: 'Carlos Lima', 
    createdAt: new Date().toISOString(), 
    cep: '87013-000', 
    logradouro: 'RUAS DAS CAMÉLIAS', 
    bairro: 'Centro', 
    numero: '1000', 
    estado: 'PR', 
    pais: 'Brasil',
    cno: '12.345.67890-12',
    etapa: 'ALVENARIA',
    dataInicio: '2025-02-15',
    previsaoEncerramento: '2025-11-20',
    dias: 76,
    situacao: 'EM ATRASO',
    foto: 'https://picsum.photos/seed/ancora/800/600',
    funcionariosVinculados: ['1', '2', '3', '4', '5', '6', '7', '8']
  },
  { 
    id: '3', 
    codigo: '23.456.7', 
    nome: 'Centro Comercial Novo Mundo', 
    cidade: 'Sarandi', 
    status: 'Em Execução', 
    progresso: 61, 
    responsavel: 'Ana Souza', 
    createdAt: new Date().toISOString(), 
    cep: '87111-000', 
    logradouro: 'RUAS DAS FLORES', 
    bairro: 'Centro', 
    numero: '500', 
    estado: 'PR', 
    pais: 'Brasil',
    cno: '23.456.78901-23',
    etapa: 'REVESTIMENTO INTERNO',
    dataInicio: '2025-07-15',
    previsaoEncerramento: '2026-03-10',
    dias: 45,
    situacao: 'EM DIA',
    foto: 'https://picsum.photos/seed/novomundo/800/600',
    funcionariosVinculados: ['4', '5', '6', '7', '8', '9', '10']
  },
];

export function ObrasView({ setActivePage, setSelectedObraId }: { setActivePage: (page: any) => void, setSelectedObraId: (id: string | null) => void }) {
  const [obras, setObras] = useState<Obra[]>([]);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [bases, setBases] = useState<PlanningBase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ title: string, message: string } | null>(null);
  const [editingObra, setEditingObra] = useState<Obra | null>(null);
  const [summaryObra, setSummaryObra] = useState<Obra | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos os Status');
  const [sortOption, setSortOption] = useState('Código ↑');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'grid3x3' | 'card'>('grid');

  React.useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          fetchObras(),
          fetchEmpresas(),
          fetchColaboradores(),
          fetchBases()
        ]);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const fetchObras = async () => {
    const response = await fetch('/api/obras');
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Erro ao buscar obras (${response.status}): ${text.slice(0, 100)}`);
    }
    const data = await response.json();
    setObras(data);
  };

  const fetchEmpresas = async () => {
    const response = await fetch('/api/empresas');
    if (!response.ok) return;
    const data = await response.json();
    setEmpresas(data);
  };

  const fetchColaboradores = async () => {
    // Note: In a real app, you might have an /api/colaboradores endpoint
    // For now, we'll use the mock if the endpoint doesn't exist, 
    // but we'll try to fetch it if the server supports it.
    try {
      const response = await fetch('/api/colaboradores');
      if (response.ok) {
        const data = await response.json();
        setColaboradores(data);
      } else {
        setColaboradores(COLABORADORES_MOCK);
      }
    } catch (e) {
      setColaboradores(COLABORADORES_MOCK);
    }
  };

  const fetchBases = async () => {
    try {
      const data = await planningService.getBases();
      setBases(data);
    } catch (error) {
      console.error('Error fetching bases:', error);
    }
  };

  const handleSave = async (obraData: Partial<Obra>) => {
    setIsSaving(true);
    try {
      if (editingObra) {
        const response = await fetch(`/api/obras/${editingObra.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(obraData),
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Erro do servidor (${response.status}): ${text.slice(0, 100)}`);
        }
        const updated = await response.json();
        setObras(prev => prev.map(o => o.id === editingObra.id ? updated : o));
      } else {
        const response = await fetch('/api/obras', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(obraData),
        });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Erro do servidor (${response.status}): ${text.slice(0, 100)}`);
        }
        const created = await response.json();
        setObras(prev => [created, ...prev]);
      }
      setIsModalOpen(false);
      setEditingObra(null);
    } catch (error) {
      console.error('Erro ao salvar obra:', error);
      setNotification({
        title: 'Erro ao Salvar',
        message: error instanceof Error ? error.message : 'Erro desconhecido ao salvar obra'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      const response = await fetch(`/api/obras/${itemToDelete}`, { method: 'DELETE' });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Erro do servidor (${response.status}): ${text.slice(0, 100)}`);
      }
      setObras(prev => prev.filter(o => o.id !== itemToDelete));
      setItemToDelete(null);
      setIsDeleteModalOpen(false);
    } catch (error) {
      console.error('Erro ao excluir obra:', error);
      setNotification({
        title: 'Erro ao Excluir',
        message: error instanceof Error ? error.message : 'Erro desconhecido ao excluir obra'
      });
    }
  };

  const exportToCSV = () => {
    const headers = ['Nome', 'CNO', 'Etapa', 'Data Início', 'Previsão Encerramento', 'Situação', 'Progresso'];
    const rows = obras.map(o => [
      `"${o.nome}"`,
      `"${o.cno}"`,
      `"${o.etapa}"`,
      o.dataInicio,
      o.previsaoEncerramento,
      `"${o.situacao}"`,
      `${o.progresso}%`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `obras_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredObras = obras
    .filter(o => {
      const matchesSearch = 
        o.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.cidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.responsavel.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = 
        statusFilter === 'Todos os Status' || 
        o.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortOption) {
        case 'Código ↑':
          return a.codigo.localeCompare(b.codigo);
        case 'Código ↓':
          return b.codigo.localeCompare(a.codigo);
        case 'Nome A→Z':
          return a.nome.localeCompare(b.nome);
        case 'Nome Z→A':
          return b.nome.localeCompare(a.nome);
        case 'Data Início ↑':
          return new Date(a.dataInicio || 0).getTime() - new Date(b.dataInicio || 0).getTime();
        case 'Data Início ↓':
          return new Date(b.dataInicio || 0).getTime() - new Date(a.dataInicio || 0).getTime();
        default:
          return 0;
      }
    });

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-[#c07010] font-black mb-2">⬡ CONFIGURAÇÕES · OBRAS</div>
          <h2 className="font-display text-[36px] tracking-[3px] text-text-primary leading-[1] uppercase font-bold">Cadastro de Obras</h2>
          <p className="text-xs text-text-muted mt-2 font-medium">Gerenciamento completo do banco de dados de obras</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={exportToCSV}
            className="flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-5 h-12 rounded-2xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
          >
            <Download size={16} /> Exportar
          </button>
          <button 
            onClick={() => { setEditingObra(null); setIsModalOpen(true); }}
            className="flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-6 h-12 rounded-2xl bg-[#c07010] text-white shadow-lg shadow-[#c07010]/20 hover:bg-[#a05d0d] transition-all"
          >
            <PlusCircle size={16} /> Nova Obra
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <StatCard label="Total de Obras" value={formatNumber(obras.length)} color="orange" icon={<HardHat size={18} />} />
        <StatCard label="Em Execução" value={formatNumber(obras.filter(o => o.status === 'Em Execução').length)} color="green" icon={<Play size={18} />} />
        <StatCard label="Planejadas" value={formatNumber(obras.filter(o => o.status === 'Planejada').length)} color="blue" icon={<Clock size={18} />} />
        <StatCard label="Concluídas" value={formatNumber(obras.filter(o => o.status === 'Concluída').length)} color="purple" icon={<CheckCircle2 size={18} />} />
        <StatCard label="Funcionários Vinculados" value={formatNumber(obras.reduce((acc, curr) => acc + (curr.funcionariosVinculados?.length || 0), 0))} color="peach" icon={<Users size={18} />} />
      </div>
      
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[400px]">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#c07010] transition-all shadow-sm placeholder:text-slate-400" 
            placeholder="Buscar por nome, código, cidade, responsável..." 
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
              <option>Em Execução</option>
              <option>Planejada</option>
              <option>Concluída</option>
              <option>Paralisada</option>
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          <div className="relative">
            <select 
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="appearance-none h-12 pl-4 pr-10 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none focus:border-[#c07010] transition-all shadow-sm min-w-[140px] cursor-pointer"
            >
              <option>Código ↑</option>
              <option>Código ↓</option>
              <option>Nome A→Z</option>
              <option>Nome Z→A</option>
              <option>Data Início ↑</option>
              <option>Data Início ↓</option>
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredObras.map(obra => (
            <ObraCard key={obra.id} obra={obra} bases={bases} onEdit={setEditingObra} onDelete={handleDelete} setIsModalOpen={setIsModalOpen} viewMode="grid" onGoToDashboard={(id) => setSummaryObra(obra)} />
          ))}
        </div>
      )}

      {viewMode === 'grid3x3' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {filteredObras.map(obra => (
            <ObraCard key={obra.id} obra={obra} bases={bases} onEdit={setEditingObra} onDelete={handleDelete} setIsModalOpen={setIsModalOpen} compact viewMode="grid3x3" onGoToDashboard={(id) => setSummaryObra(obra)} />
          ))}
        </div>
      )}

      {viewMode === 'card' && (
        <div className="space-y-4">
          {filteredObras.map(obra => (
            <ObraCard key={obra.id} obra={obra} bases={bases} onEdit={setEditingObra} onDelete={handleDelete} setIsModalOpen={setIsModalOpen} viewMode="card" onGoToDashboard={(id) => setSummaryObra(obra)} />
          ))}
        </div>
      )}

      {viewMode === 'list' && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">STATUS</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">CÓD.</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">OBRA</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">BASE PLANEJ.</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">ENDEREÇO</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">CIDADE</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">CNO</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">ETAPA DA OBRA</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">DATA INÍCIO</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">DIAS</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">EQUIPE</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">PROGRESSO</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500">SITUAÇÃO</th>
                  <th className="px-4 py-4 font-bold uppercase tracking-wider text-slate-500 text-right">AÇÕES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredObras.map(obra => (
                  <tr key={obra.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-4 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full font-bold text-[9px]",
                        obra.status === 'Em Execução' ? "bg-emerald-50 text-emerald-600" : 
                        obra.status === 'Paralisada' ? "bg-red-50 text-red-600" :
                        obra.status === 'Concluída' ? "bg-blue-50 text-blue-600" :
                        "bg-slate-50 text-slate-600"
                      )}>
                        {obra.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 font-mono font-bold text-accent-primary">{obra.codigo}</td>
                    <td className="px-4 py-4">
                      <div className="font-bold text-text-primary group-hover:text-accent-primary transition-colors uppercase">{obra.nome}</div>
                      <div className="text-[10px] text-text-muted">{obra.responsavel}</div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-[10px] font-bold text-text-secondary uppercase">
                        {bases.find(b => b.id === obra.planningBaseId)?.name || 'Nenhuma'}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-bold text-text-primary uppercase">{obra.logradouro}</td>
                    <td className="px-4 py-4 text-text-secondary font-medium">{obra.cidade}</td>
                    <td className="px-4 py-4 font-mono font-bold text-accent-primary">{obra.cno || '-'}</td>
                    <td className="px-4 py-4 font-bold text-text-primary uppercase">{obra.etapa || '-'}</td>
                    <td className="px-4 py-4 text-text-secondary font-medium">
                      {obra.dataInicio ? new Date(obra.dataInicio).toLocaleDateString('pt-BR') : '-'}
                    </td>
                    <td className="px-4 py-4 font-bold text-text-primary">{formatNumber(obra.dias || 0)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 font-bold text-text-primary">
                        <Users size={12} className="text-accent-primary" />
                        {formatNumber((obra.funcionariosVinculados || []).length)}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3 w-32">
                        <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-accent-primary" style={{ width: `${obra.progresso}%` }} />
                        </div>
                        <span className="font-bold text-accent-primary">{formatNumber(obra.progresso)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={cn(
                        "font-bold uppercase",
                        obra.situacao === 'EM ATRASO' ? "text-red-500" : "text-text-primary"
                      )}>
                        {obra.situacao || 'EM DIA'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => setSummaryObra(obra)}
                          className="p-2 rounded-lg hover:bg-accent-primary/5 text-slate-400 hover:text-accent-primary transition-all"
                        >
                          <Eye size={14} />
                        </button>
                        <button 
                          onClick={() => { setEditingObra(obra); setIsModalOpen(true); }}
                          className="p-2 rounded-lg hover:bg-blue-50 text-slate-400 hover:text-blue-600 transition-all"
                        >
                          <Edit size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(obra.id)}
                          className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition-all"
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
        </div>
      )}


      {isModalOpen && (
        <ObraForm 
          obra={editingObra || undefined}
          onClose={() => { setIsModalOpen(false); setEditingObra(null); }}
          onSave={handleSave}
          isSaving={isSaving}
          empresas={empresas.length > 0 ? empresas : EMPRESAS_MOCK}
          colaboradores={colaboradores.length > 0 ? colaboradores : COLABORADORES_MOCK}
        />
      )}

      {summaryObra && (
        <ObraSummaryModal 
          obra={summaryObra}
          onClose={() => setSummaryObra(null)}
          onGoToDashboard={(id) => {
            setSelectedObraId(id);
            setActivePage('dashboard');
            setSummaryObra(null);
          }}
        />
      )}

      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir Obra"
        message="Deseja realmente excluir esta obra? Todos os dados vinculados serão removidos."
      />

      <Modal 
        isOpen={!!notification} 
        onClose={() => setNotification(null)} 
        title={notification?.title || ''}
      >
        <div className="space-y-6">
          <p className="text-sm text-text-secondary leading-relaxed">
            {notification?.message}
          </p>
          <button 
            onClick={() => setNotification(null)}
            className="w-full h-12 rounded-xl bg-accent-primary text-white font-bold text-[10px] uppercase tracking-wider shadow-lg shadow-accent-primary/20 hover:bg-accent-primary/90 transition-all"
          >
            Entendido
          </button>
        </div>
      </Modal>
    </div>
  );
}

interface ObraCardProps {
  obra: Obra;
  bases: PlanningBase[];
  onEdit: (obra: Obra) => void;
  onDelete: (id: string) => void;
  setIsModalOpen: (open: boolean) => void;
  onGoToDashboard: (id: string) => void;
  compact?: boolean;
  viewMode?: 'grid' | 'grid3x3' | 'card';
}

const ObraCard: React.FC<ObraCardProps> = ({ obra, bases, onEdit, onDelete, setIsModalOpen, onGoToDashboard, compact = false, viewMode = 'grid' }) => {
  const baseName = bases.find(b => b.id === obra.planningBaseId)?.name || 'Nenhuma';
  if (viewMode === 'card') {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between hover:shadow-md transition-all group">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center text-slate-300 shrink-0">
            {obra.foto ? (
              <img src={obra.foto} alt={obra.nome} className="w-full h-full object-cover" />
            ) : (
              <HardHat size={24} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-black text-accent-primary tracking-wider">{obra.codigo}</span>
              <span className={cn(
                "text-[9px] font-bold px-2 py-0.5 rounded-full",
                obra.status === 'Em Execução' ? "bg-emerald-50 text-emerald-600" : 
                obra.status === 'Paralisada' ? "bg-red-50 text-red-600" :
                obra.status === 'Concluída' ? "bg-blue-50 text-blue-600" :
                "bg-slate-50 text-slate-600"
              )}>
                {obra.status}
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 truncate uppercase">{obra.nome}</h4>
            <div className="text-[10px] text-slate-500 flex items-center gap-3">
              <div className="flex items-center gap-1"><MapPin size={10} /> {obra.cidade}</div>
              <div className="flex items-center gap-1 font-bold text-accent-primary uppercase tracking-tighter"><Database size={10} /> {baseName}</div>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 px-8 border-x border-slate-100 mx-8">
          <div className="text-center">
            <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">Progresso</div>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-accent-primary" style={{ width: `${obra.progresso}%` }} />
              </div>
              <span className="text-[10px] font-bold text-accent-primary">{obra.progresso}%</span>
            </div>
          </div>
          <div className="text-center">
            <div className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mb-1">Equipe</div>
            <div className="text-[10px] font-bold text-slate-700">{(obra.funcionariosVinculados || []).length} func.</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => onGoToDashboard(obra.id)} className="p-2 text-slate-400 hover:text-accent-primary transition-colors"><Eye size={16} /></button>
          <button onClick={() => { onEdit(obra); setIsModalOpen(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit size={16} /></button>
          <button onClick={() => onDelete(obra.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-white border border-slate-200 rounded-[32px] overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-primary/40 hover:shadow-xl group",
      compact && "rounded-2xl"
    )}>
      <div className={cn(
        "bg-slate-50 flex items-center justify-center text-slate-200 relative overflow-hidden",
        compact ? "h-32" : "h-48"
      )}>
        {obra.foto ? (
          <img src={obra.foto} alt={obra.nome} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <HardHat size={compact ? 48 : 64} strokeWidth={1} className="relative z-10 group-hover:scale-110 transition-transform duration-500 text-slate-200" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>
      <div className={compact ? "p-4" : "p-6"}>
        <div className="flex items-center justify-between mb-3">
          <div className="text-[11px] font-black text-accent-primary tracking-[1px]">{obra.codigo}</div>
          <div className={cn(
            "text-[10px] font-bold px-3 py-1 rounded-full",
            obra.status === 'Em Execução' ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : 
            obra.status === 'Paralisada' ? "bg-red-50 text-red-600 border border-red-100" :
            obra.status === 'Concluída' ? "bg-blue-50 text-blue-600 border border-blue-100" :
            "bg-slate-50 text-slate-600 border border-slate-100"
          )}>
            {obra.status}
          </div>
        </div>
        <div className={cn(
          "font-black text-text-primary mb-1 truncate group-hover:text-accent-primary transition-colors uppercase tracking-tight",
          compact ? "text-sm" : "text-lg"
        )}>{obra.nome}</div>
        <div className="flex items-center gap-3 mb-4">
          <div className="text-[11px] text-text-muted flex items-center gap-1.5 font-medium">
            <MapPin size={12} className="text-accent-primary" /> {obra.cidade}
          </div>
          <div className="text-[10px] text-accent-primary flex items-center gap-1.5 font-black uppercase tracking-tighter">
            <Database size={12} /> {baseName}
          </div>
        </div>

        {!compact && (
          <>
            <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6 pt-4 border-t border-slate-50">
              <div className="space-y-0.5">
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Início</div>
                <div className="text-[10px] font-bold text-text-primary">{obra.dataInicio ? new Date(obra.dataInicio).toLocaleDateString('pt-BR') : '-'}</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Previsão</div>
                <div className="text-[10px] font-bold text-text-primary">{obra.previsaoEncerramento ? new Date(obra.previsaoEncerramento).toLocaleDateString('pt-BR') : '-'}</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Término</div>
                <div className="text-[10px] font-bold text-text-primary">{formatNumber(obra.dias || 0)} dias</div>
              </div>
              <div className="space-y-0.5">
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Equipe</div>
                <div className="text-[10px] font-bold text-text-primary">{formatNumber((obra.funcionariosVinculados || []).length)} funcionários</div>
              </div>
            </div>
            
            <div className="space-y-2 mb-6">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-slate-400">Progresso</span>
                <span className="text-accent-primary">{formatNumber(obra.progresso)}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden shadow-inner">
                <div className="h-full bg-gradient-to-r from-accent-primary to-[#c07010] rounded-full transition-all duration-1000" style={{ width: `${obra.progresso}%` }} />
              </div>
            </div>
          </>
        )}

        {compact && (
          <div className="flex items-center justify-between mb-4 text-[10px] font-bold">
            <span className="text-slate-400 uppercase tracking-wider">Progresso</span>
            <span className="text-accent-primary">{formatNumber(obra.progresso)}%</span>
          </div>
        )}

        <div className="flex gap-3">
          <button 
            onClick={(e) => { e.stopPropagation(); onGoToDashboard(obra.id); }}
            className="flex-1 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-accent-primary hover:bg-accent-primary/5 hover:border-accent-primary/20 transition-all shadow-sm"
          >
            <Eye size={16} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onEdit(obra); setIsModalOpen(true); }}
            className="flex-1 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all shadow-sm"
          >
            <Edit size={16} />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(obra.id); }}
            className="flex-1 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-all shadow-sm"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

function StatCard({ label, value, color, icon }: { label: string, value: string, color: string, icon?: React.ReactNode }) {
  const colorMap: Record<string, string> = {
    orange: "bg-[#fdf8f3] border-[#f9e6d3] text-[#c07010]",
    green: "bg-[#f4fdf7] border-[#e1f9e9] text-[#10b981]",
    blue: "bg-[#f4f9fd] border-[#e1f0f9] text-[#3b82f6]",
    purple: "bg-[#f8f4fd] border-[#ece1f9] text-[#8b5cf6]",
    peach: "bg-[#fdf6f4] border-[#f9e8e1] text-[#f97316]",
    red: "bg-[#fef4f4] border-[#fde1e1] text-[#ef4444]",
  };
  return (
    <div className={cn("border rounded-[24px] p-5 h-28 flex flex-col justify-between transition-all hover:shadow-md", colorMap[color])}>
      <div className="flex items-center justify-between">
        <div className="text-[10px] text-slate-400 uppercase tracking-[1.5px] font-black">{label}</div>
        {icon && <div className="opacity-50">{icon}</div>}
      </div>
      <div className="font-display text-[32px] leading-none tracking-tight font-bold">{value}</div>
    </div>
  );
}
