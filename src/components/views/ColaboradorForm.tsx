import React, { useState, useEffect, useRef } from 'react';
import { X, Save, User, Briefcase, Phone, CreditCard, Calendar, Building2, MapPin, Hash, Camera, Search, ChevronDown, Layers, LayoutGrid, Tag, Plus, Users, Mail } from 'lucide-react';
import { Colaborador } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import {
  maskTelefoneFixo, maskTelefoneCelular, maskCEP, maskData,
  maskAgencia, maskConta, maskCTPSNumero, maskCTPSSerie,
  isValidTelefoneFixo, isValidTelefoneCelular, isValidCEP, isValidData,
  errorMessages,
} from '@/src/utils/masks';
import { db } from '@/src/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { FUNCOES_BASE, FuncaoBase, adaptarGenero } from '@/src/constants/funcoesBase';

type Sexo        = 'Masculino' | 'Feminino' | 'Outros';
type EstadoCivil = 'Solteiro' | 'Casado' | 'Amasiado' | 'Viúvo';
type Tab         = 'Pessoal' | 'Profissional' | 'Documentos' | 'Bancário';

interface Dependente { id: string; nome: string; parentesco: string; nascimento: string; }

interface FormData extends Partial<Colaborador> {
  nomeSocial?: string; sexo?: Sexo; nivel?: string; setor?: string; subsetor?: string; alocado?: string;
  telefoneFixo?: string; telefoneCelular?: string; telefoneCelular2?: string; email?: string;
  cep?: string; logradouro?: string; numero?: string; complemento?: string; bairro?: string;
  cidade?: string; estado?: string; fotoPerfil?: string; identidade?: string; pis?: string;
  ctpsNumero?: string; ctpsSerie?: string; agencia?: string; conta?: string;
  nomePai?: string; nomeMae?: string; estadoCivil?: EstadoCivil; conjuge?: string; dependentes?: Dependente[];
}

interface ColaboradorFormProps { onClose: () => void; onSave: (data: FormData) => void; empresaDefault?: string; }

export function ColaboradorForm({ onClose, onSave, empresaDefault }: ColaboradorFormProps) {
  const [tab, setTab] = useState<Tab>('Pessoal');
  const [cepLoading, setCepLoading] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const touch = (f: string) => setTouched(p => ({ ...p, [f]: true }));
  const fotoInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<FormData>({
    nomeSocial: '', nome: '', cargo: '', codigo: '', cpf: '', telefone: '',
    telefoneCelular: '', telefoneCelular2: '', telefoneFixo: '', email: '',
    dataNascimento: '', status: 'Ativo', empresa: empresaDefault || '',
    sexo: 'Masculino', nivel: '', setor: '', subsetor: '', alocado: '',
    cep: '', logradouro: '', numero: '', complemento: '', bairro: '', cidade: '', estado: '',
    fotoPerfil: '', identidade: '', pis: '', ctpsNumero: '', ctpsSerie: '',
    agencia: '', conta: '', nomePai: '', nomeMae: '', estadoCivil: 'Solteiro', conjuge: '', dependentes: [],
  });

  const [funcoes, setFuncoes] = useState<FuncaoBase[]>(FUNCOES_BASE);
  const [funcaoSearch, setFuncaoSearch] = useState('');
  const [showFuncaoDD, setShowFuncaoDD] = useState(false);
  const [selectedFuncaoBase, setSelectedFuncaoBase] = useState<FuncaoBase | null>(null);
  const funcaoRef = useRef<HTMLDivElement>(null);
  const [empresasList, setEmpresasList] = useState<string[]>([]);
  const [empresaSearch, setEmpresaSearch] = useState(empresaDefault || '');
  const [showEmpresaDD, setShowEmpresaDD] = useState(false);
  const empresaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gerarCodigo = async () => {
      try {
        const snap = await getDocs(collection(db, 'colaboradores'));
        if (snap.empty) { set('codigo', '0001'); return; }
        const codigos = snap.docs.map(d => parseInt((d.data() as any).codigo || '0', 10)).filter(n => !isNaN(n));
        set('codigo', String((codigos.length > 0 ? Math.max(...codigos) : 0) + 1).padStart(4, '0'));
      } catch { set('codigo', '0001'); }
    };
    gerarCodigo();
  }, []);

  useEffect(() => {
    getDocs(collection(db, 'funcoes')).then(snap => { if (!snap.empty) setFuncoes(snap.docs.map(d => d.data() as FuncaoBase)); }).catch(() => {});
  }, []);

  useEffect(() => {
    getDocs(collection(db, 'empresas')).then(snap => {
      const names = snap.docs.map(d => { const d2 = d.data() as any; return d2.fantasia || d2.razao || ''; }).filter(Boolean);
      if (names.length > 0) setEmpresasList(names);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (funcaoRef.current && !funcaoRef.current.contains(e.target as Node)) setShowFuncaoDD(false);
      if (empresaRef.current && !empresaRef.current.contains(e.target as Node)) setShowEmpresaDD(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const buscarCEP = async (cep: string) => {
    if (!isValidCEP(cep)) return;
    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep.replace(/\D/g, '')}/json/`);
      const data = await res.json();
      if (!data.erro) setFormData(p => ({ ...p, logradouro: data.logradouro || '', bairro: data.bairro || '', cidade: data.localidade || '', estado: data.uf || '' }));
    } catch {} finally { setCepLoading(false); }
  };

  const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => set('fotoPerfil', ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const getNomeFuncao = (f: FuncaoBase, sexo: string) =>
    sexo === 'Feminino' ? (f.funcaoFeminino || adaptarGenero(f.funcao, sexo)) : f.funcao;

  const funcoesFiltradas = funcaoSearch.length >= 2
    ? funcoes.filter(f => getNomeFuncao(f, formData.sexo || 'Masculino').toLowerCase().includes(funcaoSearch.toLowerCase()))
    : [];

  const empresasFiltradas = empresaSearch.length >= 1
    ? empresasList.filter(e => e.toLowerCase().includes(empresaSearch.toLowerCase()))
    : empresasList;

  const selecionarFuncao = (f: FuncaoBase) => {
    const nome = getNomeFuncao(f, formData.sexo || 'Masculino');
    setFormData(p => ({ ...p, cargo: nome, nivel: f.nivel, setor: f.setor, subsetor: f.subsetor, alocado: f.alocado }));
    setFuncaoSearch(nome); setSelectedFuncaoBase(f); setShowFuncaoDD(false);
  };

  const selecionarEmpresa = (nome: string) => {
    setFormData(p => ({ ...p, empresa: nome })); setEmpresaSearch(nome); setShowEmpresaDD(false);
  };

  const set = (field: keyof FormData, value: any) => setFormData(prev => ({ ...prev, [field]: value }));
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); onSave({ ...formData, telefone: formData.telefoneCelular }); };

  const calcularIdade = (dataNasc: string): string => {
    if (!dataNasc) return '';
    let d: number, m: number, a: number;
    if (dataNasc.includes('-')) { [a, m, d] = dataNasc.split('-').map(Number); }
    else { if (!isValidData(dataNasc)) return ''; [d, m, a] = dataNasc.split('/').map(Number); }
    const hoje = new Date();
    let idade = hoje.getFullYear() - a;
    if (hoje.getMonth() + 1 < m || (hoje.getMonth() + 1 === m && hoje.getDate() < d)) idade--;
    return idade >= 0 && idade < 120 ? String(idade) : '';
  };

  const inputCls = 'w-full pl-12 pr-4 h-12 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-blue-500/20 transition-all';
  const iCls = 'w-full px-3 h-10 bg-white border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-all';
  const lCls = 'text-[10px] font-semibold uppercase tracking-wide text-slate-500';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col">

        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <h2 className="text-sm font-bold text-slate-800">
            {formData.nome ? `Editar Colaborador — ${formData.nome}` : 'Novo Colaborador'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400"><X size={18} /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100 px-6">
          {(['Pessoal', 'Profissional', 'Documentos', 'Bancário'] as Tab[]).map(t => (
            <button key={t} type="button" onClick={() => setTab(t)}
              className={cn('py-3 px-4 text-[11px] font-semibold border-b-2 transition-colors',
                tab === t ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-400 hover:text-slate-600')}>
              {t}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="px-6 py-5 overflow-y-auto max-h-[75vh] custom-scrollbar">
          <form id="colaborador-form" onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">

              {/* ── ABA PESSOAL ── */}
              {tab === 'Pessoal' && (
                <motion.div key="pessoal" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className="space-y-4">

                  {/* Foto + Código + Nome + Nascimento + Idade */}
                  <div className="flex items-start gap-4">
                    <div onClick={() => fotoInputRef.current?.click()}
                      className="flex-shrink-0 w-[110px] h-[110px] rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all overflow-hidden group relative">
                      {formData.fotoPerfil
                        ? <img src={formData.fotoPerfil} alt="Foto" className="w-full h-full object-cover" />
                        : <><Camera size={22} className="text-slate-400 group-hover:text-blue-400 transition-colors" /><span className="text-[10px] text-slate-400 font-medium mt-1">Clique para</span><span className="text-[10px] text-slate-400 font-medium">enviar foto</span></>}
                      {formData.fotoPerfil && <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Camera size={16} className="text-white" /></div>}
                    </div>
                    <input ref={fotoInputRef} type="file" accept="image/*" className="hidden" onChange={handleFotoChange} />

                    <div className="flex-1 space-y-2">
                      <div className="grid grid-cols-[90px_1fr_170px_72px] gap-2">
                        <div className="space-y-1">
                          <label className={lCls}>Código</label>
                          <input type="text" readOnly value={formData.codigo || '0001'}
                            className="w-full px-2 h-10 bg-white border border-slate-300 rounded-lg text-sm font-bold text-blue-600 text-center cursor-default select-none tracking-widest" />
                        </div>
                        <div className="space-y-1">
                          <label className={lCls + ' flex items-center gap-1'}><User size={9} /> Nome Completo <span className="text-red-500">*</span></label>
                          <input type="text" required value={formData.nome || ''} onChange={(e) => set('nome', e.target.value)} className={iCls} />
                        </div>
                        <div className="space-y-1">
                          <label className={lCls + ' flex items-center gap-1'}><Calendar size={9} /> Nascimento</label>
                          <input type="date" value={formData.dataNascimento || ''} onChange={(e) => set('dataNascimento', e.target.value)} className={iCls} />
                        </div>
                        <div className="space-y-1">
                          <label className={lCls}>Idade</label>
                          <input type="text" readOnly value={calcularIdade(formData.dataNascimento || '') || ''}
                            className="w-full px-1 h-10 bg-white border border-slate-300 rounded-lg text-sm text-slate-500 text-center cursor-default select-none" />
                        </div>
                      </div>
                      <div className="grid grid-cols-[140px_1fr] gap-2">
                        <div className="space-y-1">
                          <label className={lCls}>Sexo <span className="text-red-500">*</span></label>
                          <div className="relative">
                            <select value={formData.sexo || 'Masculino'}
                              onChange={(e) => { const s = e.target.value as Sexo; set('sexo', s); if (selectedFuncaoBase) { const n = getNomeFuncao(selectedFuncaoBase, s); set('cargo', n); setFuncaoSearch(n); } }}
                              className={iCls + ' appearance-none cursor-pointer pr-7'}>
                              {(['Masculino', 'Feminino', 'Outros'] as Sexo[]).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={13} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <label className={lCls}>Nome Social</label>
                          <input type="text" value={formData.nomeSocial || ''} onChange={(e) => set('nomeSocial', e.target.value)} className={iCls} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Filiação */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-slate-600">♡ FILIAÇÃO</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1"><label className={lCls}>Nome Completo Pai</label><input type="text" value={formData.nomePai || ''} onChange={(e) => set('nomePai', e.target.value)} className={iCls} /></div>
                      <div className="space-y-1"><label className={lCls}>Nome Completo Mãe</label><input type="text" value={formData.nomeMae || ''} onChange={(e) => set('nomeMae', e.target.value)} className={iCls} /></div>
                    </div>
                  </div>

                  {/* Estado Civil + Cônjuge */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className={lCls}>♡ Estado Civil</label>
                      <div className="relative">
                        <select value={formData.estadoCivil || ''} onChange={(e) => set('estadoCivil', e.target.value as EstadoCivil)}
                          className={iCls + ' appearance-none cursor-pointer pr-7'}>
                          <option value="">Selecione...</option>
                          {(['Solteiro','Casado','Amasiado','Viúvo'] as EstadoCivil[]).map(s => <option key={s} value={s}>{s}(a)</option>)}
                        </select>
                        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={13} />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className={lCls}>Nome Completo Cônjuge / Companheiro</label>
                      <input type="text" value={formData.conjuge || ''} onChange={(e) => set('conjuge', e.target.value)}
                        disabled={!formData.estadoCivil || formData.estadoCivil === 'Solteiro'}
                        className={cn(iCls, (!formData.estadoCivil || formData.estadoCivil === 'Solteiro') && 'opacity-40 cursor-not-allowed bg-slate-50')} />
                    </div>
                  </div>

                  {/* Dependentes */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-slate-600 flex items-center gap-2">
                      DEPENDENTES
                      <button type="button"
                        onClick={() => set('dependentes', [...(formData.dependentes || []), { id: crypto.randomUUID(), nome: '', parentesco: '', nascimento: '' }])}
                        className="w-5 h-5 rounded-full border border-slate-400 text-slate-500 flex items-center justify-center hover:bg-blue-50 hover:border-blue-400 hover:text-blue-500 transition-colors">
                        <Plus size={11} />
                      </button>
                    </p>
                    <div className="grid grid-cols-[1fr_130px_160px_72px] gap-2">
                      <span className={lCls}>Nome Completo</span>
                      <span className={lCls}>Parentesco</span>
                      <span className={lCls + ' flex items-center gap-1'}><Calendar size={9} /> Nascimento</span>
                      <span className={lCls}>Idade</span>
                    </div>
                    {(formData.dependentes || []).length === 0 && (
                      <div className="grid grid-cols-[1fr_130px_160px_72px] gap-2">
                        <div className="h-10 bg-white border border-slate-300 rounded-lg" />
                        <div className="h-10 bg-white border border-slate-300 rounded-lg" />
                        <div className="h-10 bg-white border border-slate-300 rounded-lg flex items-center px-3 text-slate-400 text-sm gap-2">dd/mm/aaaa <Calendar size={13} className="ml-auto" /></div>
                        <div className="h-10 bg-white border border-slate-300 rounded-lg" />
                      </div>
                    )}
                    <AnimatePresence>
                      {(formData.dependentes || []).map((dep, idx) => {
                        const upd = (field: keyof Dependente, val: string) =>
                          set('dependentes', (formData.dependentes || []).map((d, i) => i === idx ? { ...d, [field]: val } : d));
                        return (
                          <motion.div key={dep.id} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                            className="grid grid-cols-[1fr_130px_160px_72px] gap-2 items-center">
                            <input type="text" value={dep.nome} onChange={(e) => upd('nome', e.target.value)} className={iCls} />
                            <input type="text" value={dep.parentesco} onChange={(e) => upd('parentesco', e.target.value)} className={iCls} />
                            <input type="date" value={dep.nascimento} onChange={(e) => upd('nascimento', e.target.value)} className={iCls} />
                            <div className="flex items-center gap-1">
                              <input type="text" readOnly value={calcularIdade(dep.nascimento) || ''}
                                className="w-full px-1 h-10 bg-white border border-slate-300 rounded-lg text-sm text-center text-slate-500 cursor-default" />
                              <button type="button" onClick={() => set('dependentes', (formData.dependentes || []).filter((_, i) => i !== idx))}
                                className="flex-shrink-0 w-6 h-6 flex items-center justify-center text-red-400 hover:text-red-600">
                                <X size={12} />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>

                  {/* Contatos */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5"><Phone size={11} className="text-slate-500" /> CONTATOS</p>
                    <div className="grid grid-cols-4 gap-3">
                      <div className="space-y-1"><label className={lCls}>Telefone</label><input type="text" value={formData.telefoneCelular || ''} onChange={(e) => set('telefoneCelular', maskTelefoneCelular(e.target.value))} placeholder="(00) 00000-0000" className={iCls} /></div>
                      <div className="space-y-1"><label className={lCls}>Telefone</label><input type="text" value={formData.telefoneCelular2 || ''} onChange={(e) => set('telefoneCelular2', maskTelefoneCelular(e.target.value))} placeholder="(00) 0000-0000" className={iCls} /></div>
                      <div className="space-y-1"><label className={lCls}>Telefone</label><input type="text" value={formData.telefoneFixo || ''} onChange={(e) => set('telefoneFixo', maskTelefoneFixo(e.target.value))} placeholder="(00) 0000-0000" className={iCls} /></div>
                      <div className="space-y-1"><label className={lCls}>E-mail</label><input type="email" value={formData.email || ''} onChange={(e) => set('email', e.target.value)} className={iCls} /></div>
                    </div>
                  </div>

                  {/* Endereço */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5"><MapPin size={11} className="text-slate-500" /> ENDEREÇO</p>
                    <div className="grid grid-cols-[120px_1fr_110px] gap-3">
                      <div className="space-y-1">
                        <label className={lCls}>CEP</label>
                        <div className="relative">
                          <input type="text" value={formData.cep || ''} onChange={(e) => { const m = maskCEP(e.target.value); set('cep', m); buscarCEP(m); }} placeholder="00.000-000" className={iCls} />
                          {cepLoading && <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />}
                        </div>
                      </div>
                      <div className="space-y-1"><label className={lCls}>Logradouro</label><input type="text" value={formData.logradouro || ''} onChange={(e) => set('logradouro', e.target.value)} placeholder="Rua / Av. / Travessa..." className={iCls} /></div>
                      <div className="space-y-1"><label className={lCls}>Número</label><input type="text" value={formData.numero || ''} onChange={(e) => set('numero', e.target.value)} placeholder="Ex: 123" className={iCls} /></div>
                    </div>
                    <div className="grid grid-cols-[1fr_1fr_1fr_80px] gap-3">
                      <div className="space-y-1"><label className={lCls}>Complemento</label><input type="text" value={formData.complemento || ''} onChange={(e) => set('complemento', e.target.value)} placeholder="Ap, Bloco..." className={iCls} /></div>
                      <div className="space-y-1"><label className={lCls}>Bairro</label><input type="text" value={formData.bairro || ''} onChange={(e) => set('bairro', e.target.value)} className={iCls} /></div>
                      <div className="space-y-1"><label className={lCls}>Cidade</label><input type="text" value={formData.cidade || ''} onChange={(e) => set('cidade', e.target.value)} className={iCls} /></div>
                      <div className="space-y-1"><label className={lCls}>UF</label><input type="text" value={formData.estado || ''} onChange={(e) => set('estado', e.target.value.toUpperCase().slice(0, 2))} maxLength={2} className={iCls} /></div>
                    </div>
                  </div>

                </motion.div>
              )}

              {/* ── ABA PROFISSIONAL ── */}
              {tab === 'Profissional' && (
                <motion.div key="profissional" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                  <div className="space-y-2" ref={funcaoRef}>
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Cargo / Função</label>
                    <div className="relative group">
                      <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors z-10" size={16} />
                      <input type="text" required value={funcaoSearch}
                        onChange={(e) => { setFuncaoSearch(e.target.value); set('cargo', e.target.value); setShowFuncaoDD(true); if (!e.target.value) { setSelectedFuncaoBase(null); setFormData(p => ({ ...p, nivel: '', setor: '', subsetor: '', alocado: '' })); } }}
                        onFocus={() => funcaoSearch.length >= 2 && setShowFuncaoDD(true)}
                        placeholder="Digite para buscar função..." className={inputCls} />
                      <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={14} />
                      <AnimatePresence>
                        {showFuncaoDD && funcoesFiltradas.length > 0 && (
                          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                            className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 max-h-52 overflow-y-auto custom-scrollbar">
                            {funcoesFiltradas.map((f, i) => (
                              <button key={i} type="button" onMouseDown={() => selecionarFuncao(f)}
                                className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-0 group/item">
                                <div className="text-xs font-bold text-slate-700 group-hover/item:text-blue-600">{getNomeFuncao(f, formData.sexo || 'Masculino')}</div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[9px] font-bold uppercase bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded-full">{f.nivel}</span>
                                  <span className="text-[10px] text-slate-400">{f.setor}</span>
                                  {f.subsetor && <><span className="text-slate-200">·</span><span className="text-[10px] text-slate-400">{f.subsetor}</span></>}
                                </div>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    {!selectedFuncaoBase && <p className="text-[10px] text-slate-400 ml-1">Digite ao menos 2 caracteres para buscar</p>}
                  </div>

                  <AnimatePresence>
                    {selectedFuncaoBase && (
                      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                        className="bg-blue-50/60 rounded-2xl p-4 space-y-3 border border-blue-100/60">
                        <p className="text-[9px] font-black uppercase tracking-widest text-blue-400 flex items-center gap-1.5"><Layers size={10} /> Dados autopreenchidos</p>
                        <div className="grid grid-cols-2 gap-3">
                          {[['Nível', formData.nivel, Tag], ['Alocado', formData.alocado, MapPin], ['Setor', formData.setor, LayoutGrid], ['Subsetor', formData.subsetor, LayoutGrid]].map(([label, value, Icon]: any) => (
                            <div key={label} className="space-y-1">
                              <label className="text-[9px] font-black uppercase tracking-wider text-slate-400 ml-1">{label}</label>
                              <div className="flex items-center gap-2 h-9 bg-white/80 rounded-xl px-3 text-xs font-bold text-slate-600 border border-white">
                                <Icon size={11} className="text-blue-400 shrink-0" />{value}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="space-y-2" ref={empresaRef}>
                    <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Empresa</label>
                    <div className="relative group">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors z-10" size={16} />
                      <input type="text" value={empresaSearch}
                        onChange={(e) => { setEmpresaSearch(e.target.value); set('empresa', e.target.value); setShowEmpresaDD(true); }}
                        onFocus={() => setShowEmpresaDD(true)} placeholder="Buscar empresa..." className={inputCls} />
                      <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" size={14} />
                      <AnimatePresence>
                        {showEmpresaDD && empresasFiltradas.length > 0 && (
                          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                            className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 max-h-48 overflow-y-auto custom-scrollbar">
                            {empresasFiltradas.map((nome, i) => (
                              <button key={i} type="button" onMouseDown={() => selecionarEmpresa(nome)}
                                className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-0 flex items-center gap-3 group/item">
                                <Building2 size={13} className="text-blue-300 group-hover/item:text-blue-500 shrink-0" />
                                <span className="text-xs font-bold text-slate-700 group-hover/item:text-blue-600">{nome}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-wider text-blue-400 flex items-center gap-1.5"><Briefcase size={12} /> CTPS</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Número</label><div className="relative group"><Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500" size={16} /><input type="text" value={formData.ctpsNumero} onChange={(e) => set('ctpsNumero', maskCTPSNumero(e.target.value))} placeholder="0000000" className={inputCls} /></div></div>
                      <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Série</label><div className="relative group"><Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500" size={16} /><input type="text" value={formData.ctpsSerie} onChange={(e) => set('ctpsSerie', maskCTPSSerie(e.target.value))} placeholder="0000" className={inputCls} /></div></div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-wider text-blue-400 flex items-center gap-1.5"><Building2 size={12} /> Dados Bancários</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Agência</label><div className="relative group"><Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500" size={16} /><input type="text" value={formData.agencia} onChange={(e) => set('agencia', maskAgencia(e.target.value))} placeholder="0000-0" className={inputCls} /></div></div>
                      <div className="space-y-2"><label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Conta</label><div className="relative group"><Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500" size={16} /><input type="text" value={formData.conta} onChange={(e) => set('conta', maskConta(e.target.value))} placeholder="00000000-0" className={inputCls} /></div></div>
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </form>
        </div>

        {/* Footer */}
        {(() => {
          const TABS: Tab[] = ['Pessoal', 'Profissional', 'Documentos', 'Bancário'];
          const tabIdx = TABS.indexOf(tab);
          const isFirst = tabIdx === 0;
          const isLast = tabIdx === TABS.length - 1;
          return (
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4">
              <button type="button" onClick={onClose}
                className="px-6 h-10 rounded-xl bg-white border border-slate-200 text-slate-600 font-semibold text-sm hover:bg-slate-50 transition-all shadow-sm">
                Cancelar
              </button>
              <div className="flex items-center gap-2">
                {TABS.map((_, i) => (
                  <div key={i} className={cn('rounded-full transition-all',
                    i === tabIdx ? 'w-4 h-2.5 bg-blue-500' : i < tabIdx ? 'w-2.5 h-2.5 bg-blue-300' : 'w-2.5 h-2.5 bg-slate-200')} />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button type="button" disabled={isFirst} onClick={() => setTab(TABS[tabIdx - 1])}
                  className={cn('px-5 h-10 rounded-xl font-semibold text-sm transition-all border',
                    isFirst ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm')}>
                  ‹ Anterior
                </button>
                {isLast ? (
                  <button form="colaborador-form" type="submit"
                    className="px-6 h-10 rounded-xl bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-all flex items-center gap-2">
                    <Save size={15} /> Salvar Alterações
                  </button>
                ) : (
                  <button type="button" onClick={() => setTab(TABS[tabIdx + 1])}
                    className="px-6 h-10 rounded-xl bg-blue-500 text-white font-semibold text-sm hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20">
                    Próximo ›
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </motion.div>
    </div>
  );
}
