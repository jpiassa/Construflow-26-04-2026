import React, { useState } from 'react';
import { X, Save, Building2, MapPin, Phone, Star, Search, CheckCircle2, Users, PlusCircle, MessageCircle } from 'lucide-react';
import { Empresa, Colaborador } from '@/src/types';
import { cn, openWhatsApp, formatNumber, formatCurrency } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import {
  maskCNPJ, maskCEP, maskTelefoneCelular, maskData,
  isValidCNPJ, isValidCEP, isValidTelefoneCelular, isValidData,
  errorMessages,
} from '@/src/utils/masks';
import { ColaboradorForm } from './ColaboradorForm';

interface EmpresaFormProps {
  empresa?: Empresa;
  onClose: () => void;
  onSave: (data: Partial<Empresa>) => void;
  colaboradores: Colaborador[];
  onRefreshColaboradores: () => void;
}

type TabType = 'dados' | 'endereco_contato' | 'score' | 'colaboradores';

export function EmpresaForm({ empresa, onClose, onSave, colaboradores, onRefreshColaboradores }: EmpresaFormProps) {
  const [activeTab, setActiveTab] = useState<TabType>('dados');
  const [colaboradorSearch, setColaboradorSearch] = useState('');
  const [isColaboradorModalOpen, setIsColaboradorModalOpen] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (f: string) => setTouched(p => ({ ...p, [f]: true }));
  const baseCls = "w-full h-14 px-5 rounded-2xl border transition-all text-sm font-medium placeholder:text-slate-300";
  const fieldCls = (field: string, ok: boolean) =>
    `${baseCls} ${touched[field] && !ok ? 'border-red-400 bg-red-50/30 focus:border-red-400 focus:ring-4 focus:ring-red-400/10' : 'border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10'}`;
  const ferr = (field: string, ok: boolean, msg: string) =>
    touched[field] && !ok
      ? <p className="text-[10px] text-red-500 mt-1 ml-1">{msg}</p>
      : null;
  const [formData, setFormData] = useState<Partial<Empresa>>(empresa || {
    razao: '',
    fantasia: '',
    cnpj: '',
    ramo: '',
    responsavel: '',
    dataContratacao: '',
    numeroContrato: '',
    email: '',
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: '',
    pais: 'Brasil',
    tel1: '',
    tel2: '',
    emailConfirmar: '',
    ativo: true,
    score: 0,
    colaboradores: empresa?.colaboradores || [],
  });

  const handleInputChange = (field: keyof Empresa, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const buscarCEP = async () => {
    const cleanCEP = formData.cep?.replace(/\D/g, '');
    if (cleanCEP?.length !== 8) return;

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCEP}/json/`);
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
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const toggleColaborador = (id: string) => {
    const current = formData.colaboradores || [];
    if (current.includes(id)) {
      handleInputChange('colaboradores', current.filter(cid => cid !== id));
    } else {
      handleInputChange('colaboradores', [...current, id]);
    }
  };

  const handleSaveColaborador = async (colabData: Partial<Colaborador>) => {
    // Close modal immediately
    setIsColaboradorModalOpen(false);

    try {
      const response = await fetch('/api/colaboradores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...colabData, empresa: formData.fantasia }),
      });
      if (!response.ok) throw new Error('Erro ao salvar colaborador');
      const created = await response.json();
      
      // Add to linked collaborators
      handleInputChange('colaboradores', [...(formData.colaboradores || []), created.id]);
      
      // Refresh parent list
      onRefreshColaboradores();
    } catch (error) {
      console.error('Erro ao salvar colaborador:', error);
      alert('Erro ao salvar colaborador');
    }
  };

  const tabs = [
    { id: 'dados', label: 'Dados Gerais', icon: Building2 },
    { id: 'endereco_contato', label: 'Endereço & Contato', icon: MapPin },
    { id: 'colaboradores', label: 'Colaboradores', icon: Users },
    { id: 'score', label: 'Score & Status', icon: Star },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-[32px] shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Building2 size={20} />
            </div>
            <h2 className="font-display text-xl tracking-wider text-slate-800 uppercase font-black">
              {empresa ? 'Editar Empresa' : 'Nova Empresa'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        {/* Tabs Navigation */}
        <div className="px-8 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={cn(
                "flex items-center gap-2 px-6 py-3 rounded-2xl text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                activeTab === tab.id 
                  ? "bg-amber-50 text-amber-600 shadow-sm border border-amber-100" 
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              )}
            >
              <tab.icon size={14} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <form id="empresa-form" onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {activeTab === 'dados' && (
                <motion.div
                  key="dados"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Razão Social *</label>
                    <input 
                      className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                      placeholder="Razão Social completa da empresa"
                      value={formData.razao}
                      onChange={(e) => handleInputChange('razao', e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Nome Fantasia *</label>
                      <input 
                        className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="Nome Fantasia"
                        value={formData.fantasia}
                        onChange={(e) => handleInputChange('fantasia', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">CNPJ *</label>
                      <div className="space-y-1">
                        <input
                          className={fieldCls('cnpj', !formData.cnpj || isValidCNPJ(formData.cnpj || ''))}
                          placeholder="00.000.000/0000-00"
                          value={formData.cnpj}
                          onChange={(e) => handleInputChange('cnpj', maskCNPJ(e.target.value))}
                          onBlur={() => touch('cnpj')}
                          required
                        />
                        {ferr('cnpj', !formData.cnpj || isValidCNPJ(formData.cnpj || ''), errorMessages.cnpj)}
                        <p className="text-[9px] text-slate-400 ml-1">14 dígitos — formato 00.000.000/0000-00</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Principal Ramo de Atividade</label>
                      <select 
                        className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium appearance-none bg-no-repeat bg-[right_1.25rem_center] bg-[length:1rem]"
                        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")` }}
                        value={formData.ramo}
                        onChange={(e) => handleInputChange('ramo', e.target.value)}
                      >
                        <option value="">Selecione...</option>
                        <option value="Construção Civil">Construção Civil</option>
                        <option value="Instalações">Instalações</option>
                        <option value="Serviços">Serviços</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Responsável pela Empresa</label>
                      <input 
                        className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="Nome do responsável"
                        value={formData.responsavel}
                        onChange={(e) => handleInputChange('responsavel', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Data da Contratação</label>
                      <input 
                        className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="dd/mm/aaaa"
                        value={formData.dataContratacao}
                        onChange={(e) => handleInputChange('dataContratacao', maskData(e.target.value))}
                        onBlur={() => touch('dataContratacao')}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Número do Contrato</label>
                      <input 
                        className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="Nº do contrato"
                        value={formData.numeroContrato}
                        onChange={(e) => handleInputChange('numeroContrato', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">E-mail</label>
                    <input 
                      type="email"
                      className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                      placeholder="contato@empresa.com.br"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                    />
                  </div>
                </motion.div>
              )}

              {activeTab === 'endereco_contato' && (
                <motion.div
                  key="endereco_contato"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  {/* Endereço Section */}
                  <div className="space-y-6">
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-amber-500" />
                      <h3 className="text-[11px] font-black uppercase tracking-[2px] text-slate-800">Localização</h3>
                      <div className="flex-1 h-px bg-slate-100 ml-2" />
                    </div>

                    <div className="flex items-end gap-4">
                      <div className="flex-1 space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">CEP *</label>
                        <div className="space-y-1">
                          <input 
                            className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                            placeholder="00.000-000"
                            value={formData.cep}
                            onChange={(e) => handleInputChange('cep', maskCEP(e.target.value))}
                            onBlur={() => touch('cep')}
                            required
                          />
                          <p className="text-[9px] text-slate-400 ml-1">8 dígitos</p>
                        </div>
                      </div>
                      <button 
                        type="button" 
                        onClick={buscarCEP}
                        className="h-14 px-8 rounded-2xl bg-amber-50 text-amber-600 font-bold text-[11px] uppercase tracking-wider border border-amber-100 hover:bg-amber-100 transition-all flex items-center gap-2 mb-[14px]"
                      >
                        <Search size={14} /> Buscar CEP
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      <div className="md:col-span-6 space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Logradouro</label>
                        <input 
                          className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                          placeholder="Rua, Avenida..."
                          value={formData.logradouro}
                          onChange={(e) => handleInputChange('logradouro', e.target.value)}
                        />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Número</label>
                        <input 
                          className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                          placeholder="Nº"
                          value={formData.numero}
                          onChange={(e) => handleInputChange('numero', e.target.value)}
                        />
                      </div>
                      <div className="md:col-span-4 space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Complemento</label>
                        <input 
                          className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                          placeholder="Sala, Andar..."
                          value={formData.complemento}
                          onChange={(e) => handleInputChange('complemento', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Bairro</label>
                        <input 
                          className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                          placeholder="Bairro"
                          value={formData.bairro}
                          onChange={(e) => handleInputChange('bairro', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Cidade</label>
                        <input 
                          className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                          placeholder="Cidade"
                          value={formData.cidade}
                          onChange={(e) => handleInputChange('cidade', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Estado</label>
                        <input 
                          className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                          placeholder="UF"
                          value={formData.estado}
                          onChange={(e) => handleInputChange('estado', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">País</label>
                      <input 
                        className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="Brasil"
                        value={formData.pais}
                        onChange={(e) => handleInputChange('pais', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Contato Section */}
                  <div className="space-y-6 pt-4">
                    <div className="flex items-center gap-2">
                      <Phone size={16} className="text-amber-500" />
                      <h3 className="text-[11px] font-black uppercase tracking-[2px] text-slate-800">Canais de Contato</h3>
                      <div className="flex-1 h-px bg-slate-100 ml-2" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Telefone Principal</label>
                        <div className="space-y-1 relative">
                          <input 
                            className="w-full h-14 px-5 pr-14 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                            placeholder="(00) 0 0000-0000"
                            value={formData.tel1}
                            onChange={(e) => handleInputChange('tel1', maskTelefoneCelular(e.target.value))} onBlur={() => touch('tel1')}
                          />
                          {formData.tel1 && (
                            <button
                              type="button"
                              onClick={() => openWhatsApp(formData.tel1!)}
                              className="absolute right-4 top-[11px] p-2 bg-[#25D366]/10 text-[#25D366] rounded-xl hover:bg-[#25D366]/20 transition-all"
                              title="Enviar mensagem pelo WhatsApp"
                            >
                              <MessageCircle size={18} />
                            </button>
                          )}
                          <p className="text-[9px] text-slate-400 ml-1">Formato (00) 0 0000-0000</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Telefone Secundário</label>
                        <div className="relative">
                          <input 
                            className="w-full h-14 px-5 pr-14 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                            placeholder="(00) 0 0000-0000"
                            value={formData.tel2}
                            onChange={(e) => handleInputChange('tel2', maskTelefoneCelular(e.target.value))} onBlur={() => touch('tel2')}
                          />
                          {formData.tel2 && (
                            <button
                              type="button"
                              onClick={() => openWhatsApp(formData.tel2!)}
                              className="absolute right-4 top-[11px] p-2 bg-[#25D366]/10 text-[#25D366] rounded-xl hover:bg-[#25D366]/20 transition-all"
                              title="Enviar mensagem pelo WhatsApp"
                            >
                              <MessageCircle size={18} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">E-mail (Confirmar)</label>
                      <input 
                        type="email"
                        className="w-full h-14 px-5 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-sm font-medium placeholder:text-slate-300"
                        placeholder="contato@empresa.com.br"
                        value={formData.emailConfirmar}
                        onChange={(e) => handleInputChange('emailConfirmar', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Map Placeholder */}
                  <div className="h-64 bg-slate-900 rounded-[32px] flex flex-col items-center justify-center text-slate-500 gap-4 border border-slate-800">
                    <MapPin size={48} strokeWidth={1.5} />
                    <p className="text-[11px] font-bold uppercase tracking-widest">Mapa exibido após informar o CEP</p>
                  </div>
                </motion.div>
              )}

              {activeTab === 'colaboradores' && (
                <motion.div
                  key="colaboradores"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  {/* Colaboradores */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Users size={16} className="text-amber-500" />
                        <h3 className="text-[11px] font-black uppercase tracking-[2px] text-slate-800">Colaboradores Vinculados</h3>
                      </div>
                      <button 
                        type="button"
                        onClick={() => setIsColaboradorModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 text-amber-600 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-amber-100 transition-all border border-amber-100"
                      >
                        <PlusCircle size={14} /> Novo Colaborador
                      </button>
                    </div>
                    <div className="bg-white border border-slate-100 rounded-[24px] overflow-hidden">
                      <div className="p-4 border-b border-slate-50 space-y-4">
                        <div className="flex items-center justify-between">
                          <p className="text-[11px] text-slate-400 font-medium">Selecione os colaboradores que pertencem a esta empresa</p>
                          <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-[10px] font-black uppercase tracking-wider">
                            {formatNumber((formData.colaboradores || []).length)} selecionados
                          </span>
                        </div>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                          <input 
                            type="text"
                            placeholder="Buscar colaborador por nome ou cargo..."
                            value={colaboradorSearch}
                            onChange={(e) => setColaboradorSearch(e.target.value)}
                            className="w-full pl-9 pr-4 h-10 bg-slate-50 border-none rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500/20 transition-all"
                          />
                        </div>
                      </div>
                      <div className="max-h-96 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                        {colaboradores
                          .filter(c => 
                            c.nome.toLowerCase().includes(colaboradorSearch.toLowerCase()) ||
                            c.cargo.toLowerCase().includes(colaboradorSearch.toLowerCase())
                          )
                          .map((colab) => (
                            <div 
                              key={colab.id}
                              onClick={() => toggleColaborador(colab.id)}
                              className={cn(
                                "flex items-center gap-4 p-4 rounded-2xl border transition-all cursor-pointer group",
                                formData.colaboradores?.includes(colab.id)
                                  ? "bg-amber-50/50 border-amber-100"
                                  : "bg-white border-transparent hover:bg-slate-50"
                              )}
                            >
                              <div className={cn(
                                "w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all",
                                formData.colaboradores?.includes(colab.id)
                                  ? "bg-amber-500 border-amber-500 text-white"
                                  : "border-slate-200 bg-white group-hover:border-amber-300"
                              )}>
                                {formData.colaboradores?.includes(colab.id) && <CheckCircle2 size={14} />}
                              </div>
                              <div>
                                <div className="text-sm font-bold text-slate-700">{colab.nome}</div>
                                <div className="text-[10px] text-slate-400 font-medium">
                                  {colab.cargo} {colab.codigo && `· CREA ${colab.codigo}`}
                                </div>
                              </div>
                            </div>
                          ))}
                        {colaboradores.filter(c => 
                          c.nome.toLowerCase().includes(colaboradorSearch.toLowerCase()) ||
                          c.cargo.toLowerCase().includes(colaboradorSearch.toLowerCase())
                        ).length === 0 && (
                          <div className="py-8 text-center text-slate-400 text-xs font-medium">
                            Nenhum colaborador encontrado
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'score' && (
                <motion.div
                  key="score"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  {/* Status */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-amber-500" />
                      <h3 className="text-[11px] font-black uppercase tracking-[2px] text-slate-800">Status da Empresa</h3>
                      <div className="flex-1 h-px bg-slate-100 ml-2" />
                    </div>
                    <div className="p-6 bg-white border border-slate-100 rounded-[24px] flex items-center gap-4">
                      <button 
                        type="button"
                        onClick={() => handleInputChange('ativo', !formData.ativo)}
                        className={cn(
                          "w-14 h-8 rounded-full relative transition-all duration-300",
                          formData.ativo ? "bg-amber-500" : "bg-slate-200"
                        )}
                      >
                        <div className={cn(
                          "absolute top-1 w-6 h-6 rounded-full bg-white shadow-sm transition-all duration-300",
                          formData.ativo ? "left-7" : "left-1"
                        )} />
                      </button>
                      <span className="text-xs font-bold text-slate-600">
                        Empresa <span className={formData.ativo ? "text-emerald-500" : "text-red-500"}>{formData.ativo ? 'Ativa' : 'Inativa'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Star size={16} className="text-amber-500 fill-amber-500" />
                      <h3 className="text-[11px] font-black uppercase tracking-[2px] text-slate-800">Score da Empresa</h3>
                      <div className="flex-1 h-px bg-slate-100 ml-2" />
                    </div>
                    <div className="p-8 bg-white border border-slate-100 rounded-[24px] space-y-8">
                      <p className="text-[11px] text-slate-400 font-medium">Avalie o desempenho da empresa (0 a 10). Atualizado a cada compra/contratação.</p>
                      
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => handleInputChange('score', star)}
                              className="transition-transform hover:scale-110"
                            >
                              <Star 
                                size={28} 
                                className={cn(
                                  "transition-colors",
                                  star <= (formData.score || 0) ? "fill-amber-400 text-amber-400" : "text-slate-200"
                                )}
                                strokeWidth={1.5}
                              />
                            </button>
                          ))}
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-4xl font-display font-black text-red-500">{formatNumber(formData.score || 0)}</span>
                          <span className="text-sm font-bold text-slate-300">/10</span>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <input 
                          type="range" 
                          min="0" 
                          max="10" 
                          step="0.1"
                          value={formData.score}
                          onChange={(e) => handleInputChange('score', parseFloat(e.target.value))}
                          className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-amber-500"
                        />
                        <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                          <span>0 — Péssimo</span>
                          <span>5 — Regular</span>
                          <span>10 — Excelente</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-4 sticky bottom-0 z-10">
          <button 
            type="button" 
            onClick={onClose}
            className="px-8 h-12 rounded-2xl bg-white border border-slate-200 text-slate-600 font-bold text-[11px] uppercase tracking-wider hover:bg-slate-50 transition-all shadow-sm"
          >
            Cancelar
          </button>
          <button 
            form="empresa-form"
            type="submit"
            className="px-10 h-12 rounded-2xl bg-[#c07010] text-white font-bold text-[11px] uppercase tracking-wider shadow-lg shadow-[#c07010]/20 hover:bg-[#a05d0d] transition-all flex items-center gap-2"
          >
            <Save size={16} /> Salvar Empresa
          </button>
        </div>
      </motion.div>

      {isColaboradorModalOpen && (
        <ColaboradorForm 
          onClose={() => setIsColaboradorModalOpen(false)}
          onSave={handleSaveColaborador}
          empresaDefault={formData.fantasia}
        />
      )}
    </div>
  );
}
