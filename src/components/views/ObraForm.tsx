import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Image as ImageIcon, FileText, MapPin, HardHat, Calendar, Users, 
  Camera, Trash2, Paperclip, Search, Map as MapIcon, Plus, Building2, Save, Loader2
} from 'lucide-react';
import { Obra, Empresa, Colaborador } from '@/src/types';
import { planningService, PlanningBase } from '@/src/services/planningService';
import { cn, formatNumber } from '@/src/lib/utils';
import { maskCEP, maskTelefoneCelular, maskCPF, maskCNO, isValidCEP, isValidCNO, errorMessages } from '@/src/utils/masks';
import { useClickOutside } from '@/src/hooks/useClickOutside';

interface ObraFormProps {
  obra?: Obra;
  onClose: () => void;
  onSave: (obra: Partial<Obra>) => void;
  isSaving?: boolean;
  empresas: Empresa[];
  colaboradores: Colaborador[];
}

type Tab = 'capa' | 'identificacao' | 'endereco' | 'gestao' | 'equipe';

export function ObraForm({ obra, onClose, onSave, isSaving = false, empresas, colaboradores }: ObraFormProps) {
  const [activeTab, setActiveTab] = useState<Tab>('capa');
  const [isSearchingCEP, setIsSearchingCEP] = useState(false);
  const [bases, setBases] = useState<PlanningBase[]>([]);
  const [showTechSearch, setShowTechSearch] = useState<{ type: 'projeto' | 'execucao', idx: number } | null>(null);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [formData, setFormData] = useState<Partial<Obra>>(obra || {
    status: 'Planejada',
    progresso: 0,
    empresasVinculadas: [],
    funcionariosVinculados: [],
    responsaveisProjeto: [],
    responsaveisExecucao: []
  });

  const formRef = useRef<HTMLDivElement>(null);
  useClickOutside(formRef as React.RefObject<HTMLElement>, onClose);

  // Automatic Code Registration
  useEffect(() => {
    if (!obra && !formData.codigo) {
      const generatedCode = `OBR-${Math.floor(100 + Math.random() * 900)}`;
      setFormData(prev => ({ ...prev, codigo: generatedCode }));
    }
  }, [obra, formData.codigo]);

  useEffect(() => {
    const fetchBases = async () => {
      try {
        const data = await planningService.getBases();
        setBases(data);
        
        // If it's a new obra and there's a default base, select it
        if (!obra && !formData.planningBaseId) {
          const defaultBase = data.find(b => b.isDefault);
          if (defaultBase) {
            handleInputChange('planningBaseId', defaultBase.id);
          }
        }
      } catch (error) {
        console.error('Error fetching bases:', error);
      }
    };
    fetchBases();
  }, [obra]);

  const tabs = [
    { id: 'capa', label: 'Capa', icon: ImageIcon },
    { id: 'identificacao', label: 'Identificação', icon: FileText },
    { id: 'endereco', label: 'Endereço', icon: MapPin },
    { id: 'gestao', label: 'Gestão Técnica', icon: HardHat },
    { id: 'equipe', label: 'Equipe', icon: Users },
  ];

  const handleInputChange = (field: keyof Obra, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCEPChange = (value: string) => {
    const maskedValue = maskCEP(value);
    handleInputChange('cep', maskedValue);
  };

  const handleSearchCEP = async () => {
    const cep = formData.cep?.replace(/\D/g, '');
    if (!cep || cep.length !== 8) return;

    setIsSearchingCEP(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        setFormData(prev => ({
          ...prev,
          logradouro: data.logradouro,
          bairro: data.bairro,
          cidade: data.localidade,
          estado: data.uf,
          pais: 'Brasil'
        }));
      }
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
    } finally {
      setIsSearchingCEP(false);
    }
  };

  const handleResponsavelChange = (type: 'projeto' | 'execucao', idx: number, field: string, value: string) => {
    const listField = type === 'projeto' ? 'responsaveisProjeto' : 'responsaveisExecucao';
    const current = [...(formData[listField] || [])];
    
    if (field === 'cpf') value = maskCPF(value);
    
    current[idx] = { ...current[idx], [field]: value };
    handleInputChange(listField, current);
  };

  const removeResponsavel = (type: 'projeto' | 'execucao', idx: number) => {
    const listField = type === 'projeto' ? 'responsaveisProjeto' : 'responsaveisExecucao';
    const current = [...(formData[listField] || [])];
    current.splice(idx, 1);
    handleInputChange(listField, current);
  };

  const toggleSelection = (field: 'empresasVinculadas' | 'funcionariosVinculados', id: string) => {
    const current = formData[field] || [];
    if (current.includes(id)) {
      const next = current.filter(i => i !== id);
      handleInputChange(field, next);
      
      // If removing a company, also remove its employees
      if (field === 'empresasVinculadas') {
        const company = empresas.find(e => e.id === id);
        if (company) {
          const companyEmployees = colaboradores.filter(c => c.empresa === company.fantasia || c.empresa === company.razao).map(c => c.id);
          const currentEmployees = formData.funcionariosVinculados || [];
          handleInputChange('funcionariosVinculados', currentEmployees.filter(eid => !companyEmployees.includes(eid)));
        }
      }
    } else {
      const next = [...current, id];
      handleInputChange(field, next);

      // If adding a company, also add its employees
      if (field === 'empresasVinculadas') {
        const company = empresas.find(e => e.id === id);
        if (company) {
          const companyEmployees = colaboradores.filter(c => c.empresa === company.fantasia || c.empresa === company.razao).map(c => c.id);
          const currentEmployees = formData.funcionariosVinculados || [];
          const uniqueEmployees = Array.from(new Set([...currentEmployees, ...companyEmployees]));
          handleInputChange('funcionariosVinculados', uniqueEmployees);
        }
      }
    }
  };

  const filteredColaboradores = colaboradores.filter(colab => {
    // Filter by company
    const selectedCompanies = empresas.filter(e => formData.empresasVinculadas?.includes(e.id));
    const selectedCompanyNames = selectedCompanies.flatMap(e => [e.fantasia, e.razao]);
    const matchesCompany = selectedCompanyNames.length === 0 || selectedCompanyNames.includes(colab.empresa);
    
    // Filter by search term
    const matchesSearch = colab.nome.toLowerCase().includes(employeeSearch.toLowerCase()) || 
                          colab.cargo.toLowerCase().includes(employeeSearch.toLowerCase());
    
    return matchesCompany && matchesSearch;
  });

  const handleSelectAllEmployees = () => {
    const currentSelected = formData.funcionariosVinculados || [];
    const filteredIds = filteredColaboradores.map(c => c.id);
    
    const allFilteredSelected = filteredIds.every(id => currentSelected.includes(id));
    
    if (allFilteredSelected) {
      // Deselect all filtered
      handleInputChange('funcionariosVinculados', currentSelected.filter(id => !filteredIds.includes(id)));
    } else {
      // Select all filtered
      const next = Array.from(new Set([...currentSelected, ...filteredIds]));
      handleInputChange('funcionariosVinculados', next);
    }
  };

  const getRoleBreakdown = () => {
    const selectedIds = formData.funcionariosVinculados || [];
    const selectedEmployees = colaboradores.filter(c => selectedIds.includes(c.id));
    
    const breakdown: Record<string, number> = {};
    selectedEmployees.forEach(emp => {
      breakdown[emp.cargo] = (breakdown[emp.cargo] || 0) + 1;
    });
    
    return Object.entries(breakdown).sort((a, b) => b[1] - a[1]);
  };

  const handleFileUpload = (field: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleInputChange(field as keyof Obra, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleResponsavelFile = (type: 'projeto' | 'execucao', idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const listField = type === 'projeto' ? 'responsaveisProjeto' : 'responsaveisExecucao';
        const current = [...(formData[listField] || [])];
        current[idx] = { ...current[idx], documento: reader.result as string };
        handleInputChange(listField, current);
      };
      reader.readAsDataURL(file);
    }
  };

  const addResponsavel = (type: 'projeto' | 'execucao') => {
    const field = type === 'projeto' ? 'responsaveisProjeto' : 'responsaveisExecucao';
    const current = formData[field] || [];
    handleInputChange(field, [...current, { nome: '', cpf: '', crea: '', vinculo: '' }]);
  };

  const selectTech = (type: 'projeto' | 'execucao', idx: number, colab: Colaborador) => {
    const listField = type === 'projeto' ? 'responsaveisProjeto' : 'responsaveisExecucao';
    const current = [...(formData[listField] || [])];
    current[idx] = { 
      ...current[idx], 
      nome: colab.nome, 
      cpf: colab.cpf || '', 
      crea: colab.codigo || '',
      vinculo: colab.empresa
    };
    handleInputChange(listField, current);
    setShowTechSearch(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div ref={formRef} className="bg-white w-full max-w-4xl rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-primary/10 flex items-center justify-center text-accent-primary">
              <Building2 size={20} />
            </div>
            <h2 className="font-display text-xl tracking-wider text-text-primary uppercase">
              {obra ? 'Editar Obra' : 'Cadastrar Obra'}
            </h2>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-400 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs Navigation */}
        <div className="px-2 md:px-8 py-4 bg-white border-b border-slate-50 flex items-center justify-between gap-1 overflow-x-hidden">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={cn(
                "flex-1 flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 px-1 py-2 md:py-2.5 rounded-xl text-[8px] md:text-[10px] font-bold uppercase tracking-tighter md:tracking-wider transition-all border",
                activeTab === tab.id 
                  ? "bg-accent-primary/10 text-accent-primary border-accent-primary/20 shadow-sm" 
                  : "text-slate-400 border-transparent hover:bg-slate-50 hover:text-slate-600"
              )}
            >
              <tab.icon size={12} className="md:w-3.5 md:h-3.5" />
              <span className="truncate max-w-[45px] xs:max-w-none">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-white custom-scrollbar">
          {activeTab === 'capa' && (
            <div className="space-y-6">
              <div className="aspect-video w-full rounded-[32px] border-2 border-accent-primary/20 bg-slate-50 flex items-center justify-center relative overflow-hidden group">
                {formData.foto ? (
                  <img src={formData.foto} alt="Obra" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-slate-300">
                    <ImageIcon size={64} strokeWidth={1} />
                    <span className="text-[10px] font-bold uppercase tracking-[2px]">Nenhuma capa selecionada</span>
                  </div>
                )}
                
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <label className="w-12 h-12 rounded-full bg-white text-accent-primary shadow-lg flex items-center justify-center hover:scale-110 transition-transform cursor-pointer">
                    <ImageIcon size={20} />
                    <input type="file" className="hidden" accept="image/*" onChange={e => handleFileUpload('foto', e)} />
                  </label>
                </div>
              </div>

              <div className="flex justify-center gap-3">
                <label className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 text-text-secondary font-bold text-[10px] uppercase tracking-wider hover:bg-slate-50 transition-all shadow-sm cursor-pointer">
                  <ImageIcon size={14} className="text-accent-primary" /> Galeria
                  <input type="file" className="hidden" accept="image/*" onChange={e => handleFileUpload('foto', e)} />
                </label>
                <label className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 text-text-secondary font-bold text-[10px] uppercase tracking-wider hover:bg-slate-50 transition-all shadow-sm cursor-pointer">
                  <Camera size={14} className="text-accent-primary" /> Câmera
                  <input type="file" className="hidden" accept="image/*" capture="environment" onChange={e => handleFileUpload('foto', e)} />
                </label>
                <button 
                  onClick={() => handleInputChange('foto', undefined)}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white border border-slate-200 text-red-500 font-bold text-[10px] uppercase tracking-wider hover:bg-red-50 hover:border-red-100 transition-all shadow-sm"
                >
                  <Trash2 size={14} /> Remover
                </button>
              </div>
            </div>
          )}

          {activeTab === 'identificacao' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Código *</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      className="form-input font-mono pr-10" 
                      value={formData.codigo || ''} 
                      onChange={e => handleInputChange('codigo', e.target.value)}
                      placeholder="003"
                    />
                    <button 
                      onClick={() => {
                        const generatedCode = `OBR-${Math.floor(100 + Math.random() * 900)}`;
                        handleInputChange('codigo', generatedCode);
                      }}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-accent-primary transition-colors"
                      title="Gerar novo código"
                    >
                      <Loader2 size={14} className={cn(isSaving && "animate-spin")} />
                    </button>
                  </div>
                </div>
                <div className="md:col-span-3 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Nome da Obra *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.nome || ''} 
                    onChange={e => handleInputChange('nome', e.target.value)}
                    placeholder="PIASSA"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Telefone Principal</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.tel1 || ''} 
                    onChange={e => handleInputChange('tel1', maskTelefoneCelular(e.target.value))}
                    placeholder="(00) 0 0000-0000"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Telefone Secundário</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.tel2 || ''} 
                    onChange={e => handleInputChange('tel2', maskTelefoneCelular(e.target.value))}
                    placeholder="(00) 0 0000-0000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Base de Planejamento *</label>
                  <select 
                    className="form-input"
                    value={formData.planningBaseId || ''}
                    onChange={e => handleInputChange('planningBaseId', e.target.value)}
                    required
                  >
                    <option value="">Selecione uma base...</option>
                    {bases.map(base => (
                      <option key={base.id} value={base.id}>
                        {base.name} {base.isDefault ? '(Padrão)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Status da Obra</label>
                  <select 
                    className="form-input"
                    value={formData.status || 'Planejada'}
                    onChange={e => handleInputChange('status', e.target.value)}
                  >
                    <option value="Planejada">Planejada</option>
                    <option value="Em Execução">Em Execução</option>
                    <option value="Paralisada">Paralisada</option>
                    <option value="Concluída">Concluída</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Área Total (m²)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    className="form-input" 
                    value={formData.area || ''} 
                    onChange={e => handleInputChange('area', e.target.value)}
                    placeholder="0,00"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Etapa da Obra</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.etapa || ''} 
                  onChange={e => handleInputChange('etapa', e.target.value)}
                  placeholder="Ex: FUNDAÇÃO, ALVENARIA, REVESTIMENTO..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                    Data de Início <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="date" 
                    className="form-input h-12 text-sm disabled:opacity-50 disabled:cursor-not-allowed" 
                    value={formData.dataInicio || ''}
                    onChange={e => handleInputChange('dataInicio', e.target.value)}
                    disabled={!!obra}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Previsão de Encerramento</label>
                  <input 
                    type="date" 
                    className="form-input h-12 text-sm" 
                    value={formData.previsaoEncerramento || ''}
                    onChange={e => handleInputChange('previsaoEncerramento', e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-4">
                <div className="flex items-center gap-3 mb-6">
                  <FileText size={16} className="text-accent-primary" />
                  <h3 className="text-[11px] font-bold uppercase tracking-[2px] text-text-primary">Documentos Operacionais</h3>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>

                <div className="space-y-4">
                  {[
                    { label: 'CNO da Obra', field: 'cno', placeholder: '00.000.00000-00', mask: maskCNO },
                    { label: 'Nº Alvará do Projeto', field: 'alvaraProjeto', placeholder: 'Número do alvará' },
                    { label: 'Nº ART do Projeto', field: 'artProjeto', placeholder: 'Número da ART' },
                    { label: 'Nº Alvará de Execução', field: 'alvaraExecucao', placeholder: 'Número do alvará' },
                    { label: 'Nº ART da Execução', field: 'artExecucao', placeholder: 'Número da ART' },
                  ].map(doc => (
                    <div key={doc.field} className="space-y-1.5">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-slate-400">{doc.label}</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          className="form-input flex-1" 
                          placeholder={doc.placeholder}
                          value={(formData as any)[doc.field] || ''}
                          onChange={e => handleInputChange(doc.field as any, doc.mask ? doc.mask(e.target.value) : e.target.value)}
                        />
                        <label className={cn(
                          "w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer",
                          (formData as any)[`${doc.field}Doc`] 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-500" 
                            : "bg-slate-50 border-slate-100 text-slate-400 hover:text-accent-primary hover:bg-accent-primary/5"
                        )}>
                          <Paperclip size={16} />
                          <input type="file" className="hidden" onChange={e => handleFileUpload(`${doc.field}Doc`, e)} />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'endereco' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">CEP *</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.cep || ''} 
                    onChange={e => handleCEPChange(e.target.value)}
                    placeholder="87.030-450"
                  />
                  {formData.cidade && formData.estado && (
                    <div className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                      ✓ {formData.cidade}/{formData.estado}
                    </div>
                  )}
                </div>
                <div className="md:col-span-3 flex items-end">
                  <button 
                    onClick={handleSearchCEP}
                    disabled={isSearchingCEP || !formData.cep || formData.cep.length < 10}
                    className="h-12 px-6 rounded-xl bg-accent-primary/5 border border-accent-primary/20 text-accent-primary font-bold text-[10px] uppercase tracking-wider hover:bg-accent-primary/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                  >
                    {isSearchingCEP ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />} 
                    Buscar CEP
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-6 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Logradouro</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.logradouro || ''} 
                    onChange={e => handleInputChange('logradouro', e.target.value)}
                    placeholder="Rua Lima"
                  />
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Número</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.numero || ''} 
                    onChange={e => handleInputChange('numero', e.target.value)}
                    placeholder="Nº"
                  />
                </div>
                <div className="md:col-span-4 space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Complemento</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.complemento || ''} 
                    onChange={e => handleInputChange('complemento', e.target.value)}
                    placeholder="Apto, Bloco..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Bairro</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.bairro || ''} 
                    onChange={e => handleInputChange('bairro', e.target.value)}
                    placeholder="Vila Morangueira"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Cidade</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.cidade || ''} 
                    onChange={e => handleInputChange('cidade', e.target.value)}
                    placeholder="Maringá"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Estado</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    value={formData.estado || ''} 
                    onChange={e => handleInputChange('estado', e.target.value)}
                    placeholder="PR"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">País</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.pais || ''} 
                  onChange={e => handleInputChange('pais', e.target.value)}
                  placeholder="Brasil"
                />
              </div>

              <div className="relative h-64 rounded-[32px] overflow-hidden border border-slate-100 shadow-inner group">
                <div className="absolute top-4 left-4 z-10">
                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${formData.logradouro || ''}, ${formData.numero || ''}, ${formData.bairro || ''}, ${formData.cidade || ''}, ${formData.estado || ''}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white px-4 py-2 rounded-xl shadow-lg border border-slate-100 text-[10px] font-bold text-blue-600 flex items-center gap-2 hover:bg-slate-50 transition-all"
                  >
                    Abrir no Maps <MapIcon size={12} />
                  </a>
                </div>
                <iframe
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://www.google.com/maps/embed/v1/place?key=${(import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY || ''}&q=${encodeURIComponent(`${formData.logradouro || ''}, ${formData.numero || ''}, ${formData.bairro || ''}, ${formData.cidade || ''}, ${formData.estado || ''}`)}`}
                ></iframe>
              </div>
            </div>
          )}

          {activeTab === 'gestao' && (
            <div className="space-y-10">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <HardHat size={16} className="text-accent-primary" />
                  <h3 className="text-[11px] font-bold uppercase tracking-[2px] text-text-primary">Responsáveis Técnicos pelo Projeto</h3>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>

                <div className="grid grid-cols-12 gap-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <div className="col-span-4">Nome</div>
                  <div className="col-span-2">CPF</div>
                  <div className="col-span-2">CREA/CAU</div>
                  <div className="col-span-3">Vínculo</div>
                  <div className="col-span-1"></div>
                </div>

                <div className="space-y-3">
                  {(formData.responsaveisProjeto || []).map((resp, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-3 p-2 bg-slate-50 rounded-xl border border-slate-100 items-center relative">
                      <div className="col-span-4 relative">
                        <input 
                          className="w-full form-input h-9 text-xs pr-8" 
                          value={resp.nome || ''} 
                          onChange={e => handleResponsavelChange('projeto', idx, 'nome', e.target.value)}
                          placeholder="Nome"
                        />
                        <button 
                          onClick={() => setShowTechSearch({ type: 'projeto', idx })}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-accent-primary transition-colors flex items-center gap-1"
                        >
                          <Search size={14} />
                          <span className="text-[8px] font-black uppercase tracking-wider hidden md:inline">Buscar</span>
                        </button>
                        
                        {showTechSearch?.type === 'projeto' && showTechSearch?.idx === idx && (
                          <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto custom-scrollbar">
                            {colaboradores.map(c => (
                              <button
                                key={c.id}
                                onClick={() => selectTech('projeto', idx, c)}
                                className="w-full text-left px-4 py-2 text-[10px] hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-none"
                              >
                                <div className="font-bold text-text-primary">{c.nome}</div>
                                <div className="text-slate-400">{c.cargo} • {c.empresa}</div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <input 
                        className="col-span-2 form-input h-9 text-xs" 
                        value={resp.cpf || ''} 
                        onChange={e => handleResponsavelChange('projeto', idx, 'cpf', e.target.value)}
                        placeholder="CPF"
                      />
                      <input 
                        className="col-span-2 form-input h-9 text-xs" 
                        value={resp.crea || ''} 
                        onChange={e => handleResponsavelChange('projeto', idx, 'crea', e.target.value)}
                        placeholder="CREA/CAU"
                      />
                      <input 
                        className="col-span-3 form-input h-9 text-xs" 
                        value={resp.vinculo || ''} 
                        onChange={e => handleResponsavelChange('projeto', idx, 'vinculo', e.target.value)}
                        placeholder="Vínculo"
                      />
                      <div className="col-span-1 flex gap-1">
                        <label className={cn(
                          "w-8 h-8 rounded-lg border flex items-center justify-center transition-all cursor-pointer",
                          resp.documento 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-500" 
                            : "bg-white border-slate-100 text-slate-300 hover:text-accent-primary"
                        )}>
                          <Paperclip size={12} />
                          <input type="file" className="hidden" onChange={e => handleResponsavelFile('projeto', idx, e)} />
                        </label>
                        <button 
                          onClick={() => removeResponsavel('projeto', idx)}
                          className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => addResponsavel('projeto')}
                    className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-100 text-slate-400 hover:border-accent-primary/30 hover:text-accent-primary hover:bg-accent-primary/5 transition-all flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wider"
                  >
                    <Plus size={14} /> Adicionar Responsável pelo Projeto
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <HardHat size={16} className="text-[#c07010]" />
                  <h3 className="text-[11px] font-bold uppercase tracking-[2px] text-text-primary">Responsáveis Técnicos pela Execução</h3>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>

                <div className="grid grid-cols-12 gap-4 px-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <div className="col-span-4">Nome</div>
                  <div className="col-span-2">CPF</div>
                  <div className="col-span-2">CREA/CAU</div>
                  <div className="col-span-3">Vínculo</div>
                  <div className="col-span-1"></div>
                </div>

                <div className="space-y-3">
                  {(formData.responsaveisExecucao || []).map((resp, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-3 p-2 bg-slate-50 rounded-xl border border-slate-100 items-center relative">
                      <div className="col-span-4 relative">
                        <input 
                          className="w-full form-input h-9 text-xs pr-8" 
                          value={resp.nome || ''} 
                          onChange={e => handleResponsavelChange('execucao', idx, 'nome', e.target.value)}
                          placeholder="Nome"
                        />
                        <button 
                          onClick={() => setShowTechSearch({ type: 'execucao', idx })}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-300 hover:text-accent-primary transition-colors flex items-center gap-1"
                        >
                          <Search size={14} />
                          <span className="text-[8px] font-black uppercase tracking-wider hidden md:inline">Buscar</span>
                        </button>

                        {showTechSearch?.type === 'execucao' && showTechSearch?.idx === idx && (
                          <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto custom-scrollbar">
                            {colaboradores.map(c => (
                              <button
                                key={c.id}
                                onClick={() => selectTech('execucao', idx, c)}
                                className="w-full text-left px-4 py-2 text-[10px] hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-none"
                              >
                                <div className="font-bold text-text-primary">{c.nome}</div>
                                <div className="text-slate-400">{c.cargo} • {c.empresa}</div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <input 
                        className="col-span-2 form-input h-9 text-xs" 
                        value={resp.cpf || ''} 
                        onChange={e => handleResponsavelChange('execucao', idx, 'cpf', e.target.value)}
                        placeholder="CPF"
                      />
                      <input 
                        className="col-span-2 form-input h-9 text-xs" 
                        value={resp.crea || ''} 
                        onChange={e => handleResponsavelChange('execucao', idx, 'crea', e.target.value)}
                        placeholder="CREA/CAU"
                      />
                      <input 
                        className="col-span-3 form-input h-9 text-xs" 
                        value={resp.vinculo || ''} 
                        onChange={e => handleResponsavelChange('execucao', idx, 'vinculo', e.target.value)}
                        placeholder="Vínculo"
                      />
                      <div className="col-span-1 flex gap-1">
                        <label className={cn(
                          "w-8 h-8 rounded-lg border flex items-center justify-center transition-all cursor-pointer",
                          resp.documento 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-500" 
                            : "bg-white border-slate-100 text-slate-300 hover:text-accent-primary"
                        )}>
                          <Paperclip size={12} />
                          <input type="file" className="hidden" onChange={e => handleResponsavelFile('execucao', idx, e)} />
                        </label>
                        <button 
                          onClick={() => removeResponsavel('execucao', idx)}
                          className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button 
                    onClick={() => addResponsavel('execucao')}
                    className="w-full py-4 rounded-2xl border-2 border-dashed border-slate-100 text-slate-400 hover:border-[#c07010]/30 hover:text-[#c07010] hover:bg-[#c07010]/5 transition-all flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wider"
                  >
                    <Plus size={14} /> Adicionar Responsável pela Execução
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'equipe' && (
            <div className="space-y-10">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Building2 size={16} className="text-accent-primary" />
                  <h3 className="text-[11px] font-bold uppercase tracking-[2px] text-text-primary">Empresas Vinculadas</h3>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>

                <div className="bg-slate-50/50 rounded-3xl border border-slate-100 p-6 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Selecionar Empresas</span>
                    <span className="px-3 py-1 rounded-full bg-accent-primary/10 text-accent-primary text-[9px] font-bold uppercase tracking-wider">
                      {formatNumber((formData.empresasVinculadas || []).length)} selecionadas
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                    {empresas.map(empresa => (
                      <label 
                        key={empresa.id}
                        className={cn(
                          "flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer group",
                          formData.empresasVinculadas?.includes(empresa.id)
                            ? "bg-white border-accent-primary/30 shadow-md"
                            : "bg-white border-slate-100 hover:border-slate-200"
                        )}
                      >
                        <div className={cn(
                          "w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all",
                          formData.empresasVinculadas?.includes(empresa.id)
                            ? "bg-accent-primary border-accent-primary text-white"
                            : "border-slate-200 group-hover:border-accent-primary/40"
                        )}>
                          {formData.empresasVinculadas?.includes(empresa.id) && <div className="w-2 h-2 bg-white rounded-full" />}
                        </div>
                        <input 
                          type="checkbox" 
                          className="hidden" 
                          checked={formData.empresasVinculadas?.includes(empresa.id)}
                          onChange={() => toggleSelection('empresasVinculadas', empresa.id)}
                        />
                        <div>
                          <div className="text-[11px] font-bold text-text-primary">{empresa.fantasia}</div>
                          <div className="text-[9px] text-slate-400 font-mono">CNPJ {empresa.cnpj}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Users size={16} className="text-[#c07010]" />
                  <h3 className="text-[11px] font-bold uppercase tracking-[2px] text-text-primary">Funcionários Vinculados</h3>
                  <div className="flex-1 h-px bg-slate-100" />
                </div>

                <div className="bg-slate-50/50 rounded-3xl border border-slate-100 p-6 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
                    <div className="flex items-center gap-4">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[2px] whitespace-nowrap">Selecionar Funcionários</span>
                      <div className="relative flex-1 md:w-64">
                        <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                          type="text"
                          placeholder="Filtrar por nome ou cargo..."
                          className="w-full pl-8 pr-4 py-1.5 bg-white border border-slate-200 rounded-xl text-[10px] focus:outline-none focus:border-accent-primary transition-colors shadow-sm"
                          value={employeeSearch}
                          onChange={e => setEmployeeSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handleSelectAllEmployees}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-[9px] font-bold uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-colors shadow-sm"
                      >
                        {filteredColaboradores.every(c => formData.funcionariosVinculados?.includes(c.id)) ? 'Desmarcar Todos' : 'Selecionar Todos'}
                      </button>
                      <span className="px-4 py-2 rounded-full bg-[#c07010]/10 text-[#c07010] text-[10px] font-black uppercase tracking-[1.5px] whitespace-nowrap">
                        {formatNumber((formData.funcionariosVinculados || []).length)} selecionados
                      </span>
                    </div>
                  </div>

                  {/* Role Breakdown Summary */}
                  {(formData.funcionariosVinculados || []).length > 0 && (
                    <div className="flex flex-wrap gap-2 pb-4 border-b border-slate-100">
                      {getRoleBreakdown().map(([role, count]) => (
                        <div key={role} className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-100 rounded-xl shadow-sm">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{role}</span>
                          <span className="w-5 h-5 flex items-center justify-center bg-accent-primary/10 text-accent-primary text-[10px] font-bold rounded-full">
                            {formatNumber(count)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-h-80 overflow-y-auto pr-2 custom-scrollbar pt-2">
                    {(!formData.empresasVinculadas || formData.empresasVinculadas.length === 0) ? (
                      <div className="col-span-full py-16 text-center bg-white rounded-[32px] border border-dashed border-slate-200">
                        <Users size={32} className="mx-auto text-slate-200 mb-4" />
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[2px]">
                          Selecione uma empresa acima para visualizar os funcionários
                        </p>
                      </div>
                    ) : filteredColaboradores.length === 0 ? (
                      <div className="col-span-full py-16 text-center bg-white rounded-[32px] border border-dashed border-slate-200">
                        <Search size={32} className="mx-auto text-slate-200 mb-4" />
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[2px]">
                          Nenhum funcionário encontrado
                        </p>
                      </div>
                    ) : filteredColaboradores.map(colab => (
                      <label 
                        key={colab.id}
                        className={cn(
                          "flex items-center gap-4 p-5 rounded-[24px] border transition-all cursor-pointer group relative",
                          formData.funcionariosVinculados?.includes(colab.id)
                            ? "bg-white border-[#c07010]/30 shadow-lg ring-1 ring-[#c07010]/10"
                            : "bg-white border-slate-100 hover:border-slate-200 hover:shadow-md"
                        )}
                      >
                        <div className="flex-1">
                          <div className="font-bold text-[13px] text-text-primary group-hover:text-accent-primary transition-colors">{colab.nome}</div>
                          <div className="text-[10px] font-medium text-text-muted mt-0.5">{colab.cargo}</div>
                          {colab.codigo && (
                            <div className="text-[9px] font-bold text-slate-300 mt-2 uppercase tracking-widest">
                              CREA {colab.codigo}
                            </div>
                          )}
                        </div>
                        <div className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all shrink-0",
                          formData.funcionariosVinculados?.includes(colab.id)
                            ? "border-accent-primary bg-white"
                            : "border-slate-200 bg-white"
                        )}>
                          {formData.funcionariosVinculados?.includes(colab.id) && (
                            <div className="w-3 h-3 rounded-full bg-accent-primary shadow-sm" />
                          )}
                        </div>
                        <input 
                          type="checkbox" 
                          className="hidden"
                          checked={formData.funcionariosVinculados?.includes(colab.id)}
                          onChange={() => toggleSelection('funcionariosVinculados', colab.id)}
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-slate-100 bg-slate-50/50 flex items-center justify-end gap-3">
          <button 
            onClick={onClose}
            className="px-8 h-12 rounded-2xl border border-slate-200 text-text-secondary font-bold text-[11px] uppercase tracking-wider hover:bg-white transition-all"
          >
            Cancelar
          </button>
          <button 
            onClick={() => {
              console.log('Salvar Obra clicked', formData);
              onSave(formData);
            }}
            disabled={isSaving}
            className={cn(
              "px-10 h-12 rounded-2xl bg-accent-primary text-white font-bold text-[11px] uppercase tracking-wider shadow-xl shadow-accent-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2",
              isSaving && "opacity-70 cursor-not-allowed scale-100"
            )}
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save size={16} /> Salvar Obra
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
