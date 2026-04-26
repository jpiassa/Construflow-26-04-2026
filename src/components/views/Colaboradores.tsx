import React, { useState, useEffect, useRef } from 'react';
import {
  PlusCircle, Search, Edit, Trash2, Save, X,
  User, Phone, CreditCard, Calendar, Briefcase,
  Building2, FileText, HardHat, Landmark, FileDown,
  FileSpreadsheet, Camera, MapPin, Loader2,
  ChevronLeft, ChevronRight, Heart,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { db } from '@/src/lib/firebase';
import {
  collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, serverTimestamp, query, orderBy
} from 'firebase/firestore';
import { DeleteConfirmModal } from '@/src/components/DeleteConfirmModal';
import {
  maskCPF, maskRG, maskTelefoneFixo, maskTelefoneCelular, maskCEP, maskPIS,
  maskData, maskCTPSNumero, maskCTPSSerie, maskAgencia, maskConta,
  isValidCPF, isValidTelefoneFixo, isValidTelefoneCelular, isValidCEP, isValidPIS, isValidData,
  errorMessages,
} from '@/src/utils/masks';
import { FUNCOES_BASE, FuncaoBase, adaptarGenero } from '@/src/constants/funcoesBase';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

type Status      = 'Ativo' | 'Inativo' | 'Férias' | 'Afastado';
type Sexo        = 'Masculino' | 'Feminino' | 'Outros';
type EstadoCivil = 'Solteiro' | 'Casado' | 'Amasiado' | 'Viúvo' | '';

interface ObraItem { id: string; nome: string; codigo: string; cidade?: string; status: string; }

interface Colaborador {
  id: string;
  codigo: string;
  foto: string;
  nome: string;
  sexo: Sexo;
  estadoCivil: EstadoCivil;
  dataNascimento: string;
  telefoneFixo: string;
  telefoneCelular: string;
  // Endereço
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
  // Profissional
  cargo: string;
  nivel: string;
  setor: string;
  subsetor: string;
  alocado: string;
  empresa: string;
  dataAdmissao: string;
  dataDemissao: string;
  status: Status;
  obras: string;
  // Documentos
  cpf: string;
  rg: string;
  pis: string;
  ctpsNumero: string;
  ctpsSerie: string;
  aso: string;
  asoVencimento: string;
  // Bancário
  banco: string;
  agencia: string;
  conta: string;
  createdAt?: any;
}


const STATUS_STYLE: Record<Status, string> = {
  'Ativo':    'bg-green-50  text-green-700  border-green-200',
  'Inativo':  'bg-slate-100 text-slate-600  border-slate-200',
  'Férias':   'bg-blue-50   text-blue-700   border-blue-200',
  'Afastado': 'bg-red-50    text-red-700    border-red-200',
};
const STATUS_DOT: Record<Status, string> = {
  'Ativo':    'bg-green-500',
  'Inativo':  'bg-slate-400',
  'Férias':   'bg-blue-500',
  'Afastado': 'bg-red-500',
};

type Tab = 'Pessoal' | 'Profissional' | 'Documentos' | 'Bancário';
const TABS: Tab[] = ['Pessoal', 'Profissional', 'Documentos', 'Bancário'];

const EMPTY_FORM: Omit<Colaborador, 'id' | 'createdAt'> = {
  codigo:'', foto:'', nome:'', sexo:'Masculino', estadoCivil:'',
  dataNascimento:'', telefoneFixo:'', telefoneCelular:'',
  cep:'', logradouro:'', numero:'', complemento:'', bairro:'', cidade:'', estado:'',
  cargo:'', nivel:'', setor:'', subsetor:'', alocado:'',
  empresa:'Evolution Empreendimentos', dataAdmissao:'', dataDemissao:'', status:'Ativo', obras:'',
  cpf:'', rg:'', pis:'', ctpsNumero:'', ctpsSerie:'', aso:'', asoVencimento:'',
  banco:'', agencia:'', conta:'',
};

// ─── helpers ────────────────────────────────────────────────────────────────

const resizeImage = (file: File): Promise<string> =>
  new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size; canvas.height = size;
        const ctx = canvas.getContext('2d')!;
        const min = Math.min(img.width, img.height);
        const sx = (img.width - min) / 2;
        const sy = (img.height - min) / 2;
        ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.75));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });

// ─── component ──────────────────────────────────────────────────────────────

export function ColaboradoresView() {
  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [search,        setSearch]        = useState('');
  const [filterStatus,  setFilterStatus]  = useState<Status | 'Todos'>('Todos');
  const [showModal,     setShowModal]     = useState(false);
  const [editing,       setEditing]       = useState<Colaborador | null>(null);
  const [form,          setForm]          = useState<Omit<Colaborador,'id'|'createdAt'>>(EMPTY_FORM);
  const [tab,           setTab]           = useState<Tab>('Pessoal');
  const [saving,        setSaving]        = useState(false);
  const [deleteId,      setDeleteId]      = useState<string | null>(null);
  const [cepLoading,    setCepLoading]    = useState(false);
  const [cepError,      setCepError]      = useState('');
  const [touched,       setTouched]       = useState<Record<string, boolean>>({});
  const touch = (f: string) => setTouched(p => ({ ...p, [f]: true }));
  const ic = (field: string, ok: boolean) => cn(inp, touched[field] && !ok && 'border-red-400 bg-red-50/30');
  const ferr = (field: string, ok: boolean, msg: string) =>
    touched[field] && !ok
      ? <p className="text-xs text-red-500 mt-1">{msg}</p>
      : null;
  const [funcaoSearch,       setFuncaoSearch]       = useState('');
  const [showFuncaoDD,       setShowFuncaoDD]       = useState(false);
  const [funcoes,            setFuncoes]            = useState<FuncaoBase[]>(FUNCOES_BASE);
  const [selectedFuncaoBase, setSelectedFuncaoBase] = useState<FuncaoBase | null>(null);
  const [empresaSearch,      setEmpresaSearch]      = useState('');
  const [showEmpresaDD,      setShowEmpresaDD]      = useState(false);
  const [empresasList,       setEmpresasList]       = useState<string[]>(['Evolution Empreendimentos']);
  const [obrasList,          setObrasList]          = useState<ObraItem[]>([]);
  const [obraSearch,         setObraSearch]         = useState('');
  const [showObraDD,         setShowObraDD]         = useState(false);
  const fileRef    = useRef<HTMLInputElement>(null);
  const funcaoRef  = useRef<HTMLDivElement>(null);
  const empresaRef = useRef<HTMLDivElement>(null);
  const obraRef    = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const load = async () => {
      const q = query(collection(db, 'colaboradores'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setColaboradores(snap.docs.map(d => ({ id: d.id, ...d.data() } as Colaborador)));
    };
    load();
  }, []);

  // Busca empresas e funções do Firestore quando o modal abre
  useEffect(() => {
    if (!showModal) return;
    const fetchData = async () => {
      try {
        const snap = await getDocs(collection(db, 'empresas'));
        const names = snap.docs
          .map(d => { const data = d.data() as any; return data.fantasia || data.razao || ''; })
          .filter(Boolean);
        if (names.length > 0) setEmpresasList(names);
      } catch { /* mantém padrão */ }
      try {
        const snap = await getDocs(collection(db, 'funcoes'));
        if (!snap.empty) {
          const list = snap.docs.map(d => d.data() as FuncaoBase);
          setFuncoes(list);
        }
      } catch { /* mantém FUNCOES_BASE */ }
      try {
        const snap = await getDocs(collection(db, 'obras'));
        if (!snap.empty) {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as ObraItem));
          setObrasList(list);
        }
      } catch { /* sem obras */ }
    };
    fetchData();
  }, [showModal]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (funcaoRef.current  && !funcaoRef.current.contains(e.target as Node))  setShowFuncaoDD(false);
      if (empresaRef.current && !empresaRef.current.contains(e.target as Node)) setShowEmpresaDD(false);
      if (obraRef.current    && !obraRef.current.contains(e.target as Node))    setShowObraDD(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getNomeFuncao = (f: FuncaoBase, sexo: string): string =>
    sexo === 'Feminino'
      ? (f.funcaoFeminino || adaptarGenero(f.funcao, sexo))
      : f.funcao;

  const funcoesFiltradas = funcaoSearch.length >= 2
    ? funcoes.filter(f =>
        getNomeFuncao(f, form.sexo).toLowerCase().includes(funcaoSearch.toLowerCase()))
    : [];

  const empresasFiltradas = empresaSearch.length >= 1
    ? empresasList.filter(e => e.toLowerCase().includes(empresaSearch.toLowerCase()))
    : empresasList;

  const obrasFiltradas = obraSearch.length >= 2
    ? obrasList.filter(o =>
        o.nome.toLowerCase().includes(obraSearch.toLowerCase()) ||
        o.codigo.toLowerCase().includes(obraSearch.toLowerCase()))
    : [];

  const selecionarFuncao = (f: FuncaoBase) => {
    const nome = getNomeFuncao(f, form.sexo);
    setForm(p => ({ ...p, cargo: nome, nivel: f.nivel, setor: f.setor, subsetor: f.subsetor, alocado: f.alocado }));
    setFuncaoSearch(nome);
    setSelectedFuncaoBase(f);
    setShowFuncaoDD(false);
  };

  const selecionarEmpresa = (nome: string) => {
    setForm(p => ({ ...p, empresa: nome }));
    setEmpresaSearch(nome);
    setShowEmpresaDD(false);
  };

  const generateCodigo = () => {
    const max = colaboradores.reduce((m, c) => Math.max(m, parseInt(c.codigo || '0', 10)), 0);
    return String(max + 1).padStart(4, '0');
  };

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, codigo: generateCodigo() });
    setFuncaoSearch('');
    setEmpresaSearch('Evolution Empreendimentos');
    setObraSearch('');
    setSelectedFuncaoBase(null);
    setTouched({});
    setTab('Pessoal'); setCepError(''); setShowModal(true);
  };

  const openEdit = (c: Colaborador) => {
    setEditing(c);
    setForm({
      codigo: c.codigo, foto: c.foto||'', nome: c.nome, sexo: c.sexo||'Masculino', estadoCivil: c.estadoCivil||'',
      dataNascimento: c.dataNascimento,
      telefoneFixo: c.telefoneFixo||'', telefoneCelular: c.telefoneCelular||'',
      cep: c.cep||'', logradouro: c.logradouro||'', numero: c.numero||'',
      complemento: c.complemento||'', bairro: c.bairro||'',
      cidade: c.cidade||'', estado: c.estado||'',
      cargo: c.cargo, nivel: c.nivel||'', setor: c.setor||'', subsetor: c.subsetor||'', alocado: c.alocado||'',
      empresa: c.empresa, dataAdmissao: c.dataAdmissao, dataDemissao: c.dataDemissao||'',
      status: c.status, obras: c.obras,
      cpf: c.cpf||'', rg: c.rg||'', pis: c.pis||'', ctpsNumero: c.ctpsNumero||'', ctpsSerie: c.ctpsSerie||'', aso: c.aso||'', asoVencimento: c.asoVencimento||'',
      banco: c.banco||'', agencia: c.agencia||'', conta: c.conta||'',
    });
    setFuncaoSearch(c.cargo);
    setEmpresaSearch(c.empresa);
    setObraSearch('');
    const matched = FUNCOES_BASE.find(f =>
      f.funcao === c.cargo ||
      (f.funcaoFeminino && f.funcaoFeminino === c.cargo) ||
      adaptarGenero(f.funcao, 'Feminino') === c.cargo
    );
    setSelectedFuncaoBase(matched || null);
    setTouched({});
    setTab('Pessoal'); setCepError(''); setShowModal(true);
  };

  const sf = (k: keyof typeof form, v: string) => setForm(p => ({ ...p, [k]: v }));

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await resizeImage(file);
    sf('foto', base64);
  };

  const handleCEP = async (raw: string) => {
    const masked = maskCEP(raw);
    sf('cep', masked);
    setCepError('');
    if (!isValidCEP(masked)) return;
    const digits = masked.replace(/\D/g, '');
    setCepLoading(true);
    try {
      const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
      const data = await res.json();
      if (data.erro) { setCepError('CEP não encontrado.'); return; }
      setForm(p => ({
        ...p,
        logradouro: data.logradouro || '',
        bairro:     data.bairro     || '',
        cidade:     data.localidade || '',
        estado:     data.uf         || '',
      }));
    } catch { setCepError('Erro ao buscar CEP.'); }
    finally { setCepLoading(false); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateDoc(doc(db, 'colaboradores', editing.id), { ...form });
        setColaboradores(p => p.map(c => c.id === editing.id ? { ...c, ...form } : c));
      } else {
        const ref = await addDoc(collection(db, 'colaboradores'), { ...form, createdAt: serverTimestamp() });
        setColaboradores(p => [{ id: ref.id, ...form }, ...p]);
      }
    } catch (err) {
      console.log('[ColaboradorForm] Erro ao salvar no Firestore:', err);
      if (editing) {
        setColaboradores(p => p.map(c => c.id === editing.id ? { ...c, ...form } : c));
      } else {
        setColaboradores(p => [{ id: Math.random().toString(36).slice(2), ...form }, ...p]);
      }
    } finally {
      setSaving(false); setShowModal(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try { await deleteDoc(doc(db, 'colaboradores', deleteId)); } catch { /* offline */ }
    setColaboradores(p => p.filter(c => c.id !== deleteId));
    setDeleteId(null);
  };

  const exportPDF = () => {
    const d = new jsPDF({ orientation: 'landscape' });
    d.setFontSize(14);
    d.text('Colaboradores — Evolution Empreendimentos', 14, 15);
    autoTable(d, {
      startY: 22,
      head: [['Cód.','Nome','CPF','Cargo','Empresa','Admissão','Status']],
      body: filtered.map(c => [c.codigo, c.nome, c.cpf, c.cargo, c.empresa, c.dataAdmissao, c.status]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37,99,235], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248,250,252] },
    });
    d.save('colaboradores-evolution.pdf');
  };

  const exportXLSX = () => {
    const rows = filtered.map(c => ({
      'Código': c.codigo, 'Nome': c.nome, 'Sexo': c.sexo, 'CPF': c.cpf, 'RG': c.rg,
      'Nascimento': c.dataNascimento, 'Tel. Fixo': c.telefoneFixo, 'Celular': c.telefoneCelular,
      'CEP': c.cep, 'Logradouro': c.logradouro, 'Nº': c.numero, 'Bairro': c.bairro,
      'Cidade': c.cidade, 'UF': c.estado,
      'Cargo': c.cargo, 'Empresa': c.empresa, 'Admissão': c.dataAdmissao, 'Status': c.status,
      'PIS': c.pis, 'CTPS Nº': c.ctpsNumero, 'CTPS Série': c.ctpsSerie, 'ASO': c.aso, 'ASO Venc.': c.asoVencimento,
      'Banco': c.banco, 'Agência': c.agencia, 'Conta': c.conta,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Colaboradores');
    XLSX.writeFile(wb, 'colaboradores-evolution.xlsx');
  };

  const filtered = colaboradores.filter(c => {
    const q = search.toLowerCase();
    return (c.nome.toLowerCase().includes(q) || c.cargo.toLowerCase().includes(q) || c.codigo.includes(q))
      && (filterStatus === 'Todos' || c.status === filterStatus);
  });

  const counts = {
    Ativo:    colaboradores.filter(c => c.status === 'Ativo').length,
    Inativo:  colaboradores.filter(c => c.status === 'Inativo').length,
    Férias:   colaboradores.filter(c => c.status === 'Férias').length,
    Afastado: colaboradores.filter(c => c.status === 'Afastado').length,
  };

  const lbl = "block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5";
  const inp = "form-input text-sm";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Colaboradores</h1>
          <p className="text-sm text-slate-500 mt-0.5">{colaboradores.length} colaboradores cadastrados</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportPDF} className="flex items-center gap-2 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-xl border border-red-200 transition-colors">
            <FileDown size={14} /> PDF
          </button>
          <button onClick={exportXLSX} className="flex items-center gap-2 px-3 py-2 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-semibold rounded-xl border border-green-200 transition-colors">
            <FileSpreadsheet size={14} /> XLSX
          </button>
          <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors">
            <PlusCircle size={16} /> Novo Colaborador
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(['Ativo','Férias','Afastado','Inativo'] as Status[]).map(s => (
          <button key={s} onClick={() => setFilterStatus(filterStatus === s ? 'Todos' : s)}
            className={cn('kpi-card text-left transition-all', filterStatus === s && 'ring-2 ring-blue-500 ring-offset-1')}>
            <div className="flex items-center gap-2 mb-1">
              <span className={cn('w-2.5 h-2.5 rounded-full', STATUS_DOT[s])} />
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{s}</span>
            </div>
            <div className="text-2xl font-bold text-slate-800">{counts[s]}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar nome, cargo ou código..." className="form-input pl-9 text-sm" />
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map(c => (
          <div key={c.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-xl hover:border-blue-200 transition-all duration-300 group">
            <div className="pt-8 pb-5 flex flex-col items-center bg-gradient-to-b from-blue-50 to-white">
              {c.foto
                ? <img src={c.foto} alt={c.nome} className="w-20 h-20 rounded-full object-cover shadow-lg group-hover:scale-105 transition-transform duration-300 border-4 border-white" />
                : <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg group-hover:scale-105 transition-transform duration-300">
                    {c.nome.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                  </div>
              }
              <span className="text-[10px] text-slate-400 font-mono mt-2">#{c.codigo}</span>
              <span className={cn('mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border', STATUS_STYLE[c.status])}>
                {c.status}
              </span>
            </div>
            <div className="px-4 pb-4 text-center">
              <div className="font-bold text-slate-800 text-sm truncate group-hover:text-blue-600 transition-colors">{c.nome}</div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">{c.cargo}</div>
              <div className="flex items-center justify-center gap-1 mt-2 text-[11px] text-slate-400">
                <Building2 size={11} /> <span className="truncate">{c.empresa}</span>
              </div>
              <div className="flex items-center justify-center gap-1 mt-1 text-[11px] text-slate-400">
                <Phone size={11} /> {c.telefoneCelular || c.telefoneFixo}
              </div>
              {c.cidade && (
                <div className="flex items-center justify-center gap-1 mt-1 text-[11px] text-slate-400">
                  <MapPin size={11} /> {c.cidade}{c.estado ? ` — ${c.estado}` : ''}
                </div>
              )}
              <div className="flex gap-2 mt-4">
                <button onClick={() => openEdit(c)} className="flex-1 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all">
                  <Edit size={13} />
                </button>
                <button onClick={() => setDeleteId(c.id)} className="flex-1 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-all">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-16 text-slate-400">
            <User size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Nenhum colaborador encontrado.</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[500] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <h2 className="text-base font-bold text-slate-800">
                {editing ? `Editar Colaborador — ${form.nome || '...'}` : 'Novo Colaborador'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-100 px-6 shrink-0 overflow-x-auto">
              {TABS.map(t => (
                <button key={t} type="button" onClick={() => setTab(t)}
                  className={cn('px-4 py-3 text-xs font-bold transition-colors border-b-2 -mb-px whitespace-nowrap',
                    tab === t ? 'text-blue-600 border-blue-600' : 'text-slate-400 border-transparent hover:text-slate-700')}>
                  {t}
                </button>
              ))}
            </div>

            <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6">

                {/* ─── ABA PESSOAL ─── */}
                {tab === 'Pessoal' && (
                  <div className="space-y-5">
                    {/* Foto + Código */}
                    <div className="flex items-start gap-5">
                      {/* Foto */}
                      <div className="flex flex-col items-center gap-2 shrink-0">
                        <div
                          onClick={() => fileRef.current?.click()}
                          className="w-24 h-24 rounded-2xl border-2 border-dashed border-blue-200 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all overflow-hidden group relative"
                        >
                          {form.foto
                            ? <img src={form.foto} alt="foto" className="w-full h-full object-cover" />
                            : <div className="flex flex-col items-center gap-1 text-slate-400 group-hover:text-blue-500">
                                <Camera size={22} />
                                <span className="text-[9px] font-bold uppercase tracking-wide">Foto</span>
                              </div>
                          }
                          {form.foto && (
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <Camera size={20} className="text-white" />
                            </div>
                          )}
                        </div>
                        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
                        <span className="text-[9px] text-slate-400 text-center leading-tight">Clique para<br/>enviar foto</span>
                      </div>
                      {/* Código */}
                      <div className="flex-1">
                        <label className={lbl}>Código / Matrícula</label>
                        <div className="relative">
                          <input readOnly value={form.codigo} className={cn(inp, 'bg-slate-50 cursor-default font-mono text-blue-700 font-bold')} />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 font-medium">auto</span>
                        </div>
                      </div>
                    </div>

                    {/* Nome + Sexo + Estado Civil */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="sm:col-span-2">
                        <label className={lbl}><User size={11} className="inline mr-1" />Nome Completo *</label>
                        <input required value={form.nome} onChange={e => sf('nome', e.target.value)} className={inp} placeholder="Ex: Carlos Eduardo Lima" />
                      </div>
                      <div>
                        <label className={lbl}>Sexo *</label>
                        <select required value={form.sexo} onChange={e => sf('sexo', e.target.value as Sexo)} className={inp}>
                          <option value="Masculino">Masculino</option>
                          <option value="Feminino">Feminino</option>
                          <option value="Outros">Outros</option>
                        </select>
                      </div>
                    </div>

                    {/* Estado Civil + Nascimento */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={lbl}><Heart size={11} className="inline mr-1" />Estado Civil</label>
                        <select value={form.estadoCivil} onChange={e => sf('estadoCivil', e.target.value as EstadoCivil)} className={inp}>
                          <option value="">Selecione...</option>
                          <option value="Solteiro">Solteiro(a)</option>
                          <option value="Casado">Casado(a)</option>
                          <option value="Amasiado">Amasiado(a)</option>
                          <option value="Viúvo">Viúvo(a)</option>
                        </select>
                      </div>
                      <div>
                        <label className={lbl}><Calendar size={11} className="inline mr-1" />Data de Nascimento</label>
                        <input type="date" value={form.dataNascimento} onChange={e => sf('dataNascimento', e.target.value)} className={inp} />
                      </div>
                    </div>

                    {/* Telefones */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={lbl}><Phone size={11} className="inline mr-1" />Telefone Celular *</label>
                        <input required value={form.telefoneCelular} onChange={e => sf('telefoneCelular', maskTelefoneCelular(e.target.value))} onBlur={() => touch('telefoneCelular')} className={ic('telefoneCelular', !form.telefoneCelular || isValidTelefoneCelular(form.telefoneCelular))} placeholder="(00) 00000-0000" maxLength={16} />
                        {ferr('telefoneCelular', !form.telefoneCelular || isValidTelefoneCelular(form.telefoneCelular), errorMessages.telefoneCelular)}
                      </div>
                      <div>
                        <label className={lbl}><Phone size={11} className="inline mr-1" />Telefone Fixo</label>
                        <input value={form.telefoneFixo} onChange={e => sf('telefoneFixo', maskTelefoneFixo(e.target.value))} onBlur={() => touch('telefoneFixo')} className={ic('telefoneFixo', !form.telefoneFixo || isValidTelefoneFixo(form.telefoneFixo))} placeholder="(00) 0000-0000" maxLength={14} />
                        {ferr('telefoneFixo', !form.telefoneFixo || isValidTelefoneFixo(form.telefoneFixo), errorMessages.telefoneFixo)}
                      </div>
                    </div>

                    {/* Endereço */}
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin size={13} className="text-blue-600" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Endereço</span>
                        <div className="flex-1 h-px bg-slate-100" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* CEP */}
                        <div>
                          <label className={lbl}>CEP</label>
                          <div className="relative">
                            <input value={form.cep} onChange={e => handleCEP(e.target.value)} onBlur={() => touch('cep')} className={ic('cep', !form.cep || isValidCEP(form.cep))} placeholder="00.000-000" maxLength={10} />
                            {cepLoading && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-500 animate-spin" />}
                          </div>
                          {cepError
                            ? <p className="text-xs text-red-500 mt-1">{cepError}</p>
                            : ferr('cep', !form.cep || isValidCEP(form.cep), errorMessages.cep)}
                        </div>
                        {/* Logradouro */}
                        <div className="sm:col-span-2">
                          <label className={lbl}>Logradouro</label>
                          <input value={form.logradouro} onChange={e => sf('logradouro', e.target.value)} className={inp} placeholder="Rua / Av. / Travessa..." />
                        </div>
                        {/* Número */}
                        <div>
                          <label className={lbl}>Número</label>
                          <input value={form.numero} onChange={e => sf('numero', e.target.value)} className={inp} placeholder="Ex: 123" />
                        </div>
                        {/* Complemento */}
                        <div>
                          <label className={lbl}>Complemento</label>
                          <input value={form.complemento} onChange={e => sf('complemento', e.target.value)} className={inp} placeholder="Ap, Bloco..." />
                        </div>
                        {/* Bairro */}
                        <div>
                          <label className={lbl}>Bairro</label>
                          <input value={form.bairro} onChange={e => sf('bairro', e.target.value)} className={inp} />
                        </div>
                        {/* Cidade */}
                        <div className="sm:col-span-2">
                          <label className={lbl}>Cidade</label>
                          <input value={form.cidade} onChange={e => sf('cidade', e.target.value)} className={inp} />
                        </div>
                        {/* Estado */}
                        <div>
                          <label className={lbl}>UF</label>
                          <input value={form.estado} onChange={e => sf('estado', e.target.value)} className={inp} placeholder="PR" maxLength={2} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ─── ABA PROFISSIONAL ─── */}
                {tab === 'Profissional' && (
                  <div className="space-y-5">

                    {/* Cargo / Função — buscador */}
                    <div ref={funcaoRef}>
                      <label className={lbl}><Briefcase size={11} className="inline mr-1" />Cargo / Função *</label>
                      <div className="relative">
                        <input
                          required
                          value={funcaoSearch}
                          onChange={(e) => {
                            const v = e.target.value;
                            setFuncaoSearch(v);
                            sf('cargo', v);
                            setShowFuncaoDD(true);
                            if (!v) {
                              setSelectedFuncaoBase(null);
                              setForm(p => ({ ...p, nivel: '', setor: '', subsetor: '', alocado: '' }));
                            }
                          }}
                          onFocus={() => funcaoSearch.length >= 2 && setShowFuncaoDD(true)}
                          className={inp}
                          placeholder="Digite para buscar função..."
                        />
                        {showFuncaoDD && funcoesFiltradas.length > 0 && (
                          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-200 z-50 max-h-52 overflow-y-auto">
                            {funcoesFiltradas.map((f, i) => (
                              <button
                                key={i}
                                type="button"
                                onMouseDown={() => selecionarFuncao(f)}
                                className="w-full text-left px-4 py-2.5 hover:bg-blue-50 transition-colors border-b border-slate-100 last:border-0"
                              >
                                <div className="text-sm font-semibold text-slate-700">
                                  {getNomeFuncao(f, form.sexo)}
                                </div>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[10px] font-bold bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-full">{f.nivel}</span>
                                  <span className="text-xs text-slate-400">{f.setor}</span>
                                  {f.subsetor && (
                                    <><span className="text-slate-300">·</span><span className="text-xs text-slate-400">{f.subsetor}</span></>
                                  )}
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      {funcaoSearch.length < 2 && (
                        <p className="text-xs text-slate-400 mt-1">Digite ao menos 2 caracteres para buscar</p>
                      )}
                    </div>

                    {/* Card readonly — Nível / Alocado / Setor / Subsetor */}
                    {(selectedFuncaoBase || form.nivel || form.setor) && (
                      <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                        <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                          <Briefcase size={10} /> Dados da função — preenchimento automático
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { label: 'Nível',    value: form.nivel    },
                            { label: 'Alocado',  value: form.alocado  },
                            { label: 'Setor',    value: form.setor    },
                            { label: 'Subsetor', value: form.subsetor },
                          ].map(({ label, value }) => (
                            <div key={label}>
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{label}</label>
                              <div className="text-sm font-semibold text-slate-700 bg-white rounded-lg px-3 py-2 border border-blue-100 min-h-[36px] flex items-center">
                                {value || <span className="text-slate-300 font-normal text-xs">—</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Empresa — buscador */}
                    <div ref={empresaRef}>
                      <label className={lbl}><Building2 size={11} className="inline mr-1" />Empresa *</label>
                      <div className="relative">
                        <input
                          required
                          value={empresaSearch}
                          onChange={(e) => { setEmpresaSearch(e.target.value); sf('empresa', e.target.value); setShowEmpresaDD(true); }}
                          onFocus={() => setShowEmpresaDD(true)}
                          className={inp}
                          placeholder="Buscar empresa..."
                        />
                        {showEmpresaDD && empresasFiltradas.length > 0 && (
                          <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-200 z-50 max-h-48 overflow-y-auto">
                            {empresasFiltradas.map((nome, i) => (
                              <button
                                key={i}
                                type="button"
                                onMouseDown={() => selecionarEmpresa(nome)}
                                className="w-full text-left px-4 py-2.5 hover:bg-blue-50 transition-colors border-b border-slate-100 last:border-0 flex items-center gap-2"
                              >
                                <Building2 size={13} className="text-blue-400 shrink-0" />
                                <span className="text-sm font-semibold text-slate-700">{nome}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Admissão + Demissão + Status */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={lbl}><Calendar size={11} className="inline mr-1" />Data de Admissão</label>
                        <input type="date" value={form.dataAdmissao} onChange={e => sf('dataAdmissao', e.target.value)} className={inp} />
                      </div>
                      <div>
                        <label className={lbl}><Calendar size={11} className="inline mr-1" />Data de Demissão</label>
                        <input
                          type="date"
                          value={form.dataDemissao}
                          onChange={e => {
                            const v = e.target.value;
                            setForm(p => ({
                              ...p,
                              dataDemissao: v,
                              status: v ? 'Inativo' : 'Ativo',
                            }));
                          }}
                          className={inp}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={lbl}>Status *</label>
                        <select value={form.status} onChange={e => sf('status', e.target.value as Status)} className={inp}>
                          <option value="Ativo">Ativo</option>
                          <option value="Inativo">Inativo</option>
                          <option value="Férias">Férias</option>
                          <option value="Afastado">Afastado</option>
                        </select>
                      </div>
                    </div>
                    {/* Vínculo com Obra — buscador single-select */}
                    <div ref={obraRef}>
                      <label className={lbl}><HardHat size={11} className="inline mr-1" />Vínculo com Obra</label>
                      {form.obras ? (
                        <div className="flex items-center gap-2 h-10 px-3 bg-blue-50 border border-blue-200 rounded-xl">
                          <HardHat size={12} className="text-blue-500 shrink-0" />
                          <span className="text-sm font-semibold text-blue-700 flex-1 truncate">{form.obras}</span>
                          <button
                            type="button"
                            onClick={() => sf('obras', '')}
                            className="text-blue-400 hover:text-red-500 transition-colors shrink-0 p-0.5 rounded"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="relative">
                          <input
                            value={obraSearch}
                            onChange={e => { setObraSearch(e.target.value); setShowObraDD(true); }}
                            onFocus={() => obraSearch.length >= 2 && setShowObraDD(true)}
                            className={inp}
                            placeholder="Digite para buscar obra..."
                          />
                          {showObraDD && obrasFiltradas.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-xl border border-slate-200 z-50 max-h-52 overflow-y-auto">
                              {obrasFiltradas.map(o => (
                                <button
                                  key={o.id}
                                  type="button"
                                  onMouseDown={() => { sf('obras', o.nome); setObraSearch(''); setShowObraDD(false); }}
                                  className="w-full text-left px-4 py-2.5 hover:bg-blue-50 transition-colors border-b border-slate-100 last:border-0"
                                >
                                  <div className="text-sm font-semibold text-slate-700">{o.nome}</div>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full">#{o.codigo}</span>
                                    {o.cidade && <span className="text-xs text-slate-400">{o.cidade}</span>}
                                    <span className={cn(
                                      'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                                      o.status === 'Em Execução' ? 'bg-green-100 text-green-600' :
                                      o.status === 'Planejada'   ? 'bg-blue-100 text-blue-600'   :
                                      o.status === 'Concluída'   ? 'bg-slate-100 text-slate-500'  :
                                                                    'bg-red-100 text-red-500'
                                    )}>{o.status}</span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                          {obraSearch.length < 2 && (
                            <p className="text-xs text-slate-400 mt-1">Digite ao menos 2 caracteres para buscar</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ─── ABA DOCUMENTOS ─── */}
                {tab === 'Documentos' && (
                  <div className="space-y-4">
                    {/* CPF + RG */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={lbl}><CreditCard size={11} className="inline mr-1" />CPF *</label>
                        <input required value={form.cpf} onChange={e => sf('cpf', maskCPF(e.target.value))} onBlur={() => touch('cpf')} className={ic('cpf', !form.cpf || isValidCPF(form.cpf))} placeholder="000.000.000-00" maxLength={14} />
                        {ferr('cpf', !form.cpf || isValidCPF(form.cpf), errorMessages.cpf)}
                      </div>
                      <div>
                        <label className={lbl}><CreditCard size={11} className="inline mr-1" />Identidade / RG</label>
                        <input value={form.rg} onChange={e => sf('rg', maskRG(e.target.value))} className={inp} placeholder="00.000.000-0" />
                      </div>
                    </div>

                    {/* PIS */}
                    <div>
                      <label className={lbl}><FileText size={11} className="inline mr-1" />PIS / PASEP</label>
                      <input value={form.pis} onChange={e => sf('pis', maskPIS(e.target.value))} onBlur={() => touch('pis')} className={ic('pis', !form.pis || isValidPIS(form.pis))} placeholder="000.00000.00-0" maxLength={14} />
                      {ferr('pis', !form.pis || isValidPIS(form.pis), errorMessages.pis)}
                    </div>

                    {/* CTPS */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className={lbl}><FileText size={11} className="inline mr-1" />CTPS — Número</label>
                        <input value={form.ctpsNumero} onChange={e => sf('ctpsNumero', maskCTPSNumero(e.target.value))} className={inp} placeholder="1234567" maxLength={7} />
                      </div>
                      <div>
                        <label className={lbl}><FileText size={11} className="inline mr-1" />CTPS — Série</label>
                        <input value={form.ctpsSerie} onChange={e => sf('ctpsSerie', maskCTPSSerie(e.target.value))} className={inp} placeholder="0001" maxLength={4} />
                      </div>
                    </div>

                    {/* ASO */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={lbl}><FileText size={11} className="inline mr-1" />ASO — Nº / Referência</label>
                        <input value={form.aso} onChange={e => sf('aso', e.target.value)} className={inp} placeholder="Ex: ASO-2025-01" />
                      </div>
                      <div>
                        <label className={lbl}><Calendar size={11} className="inline mr-1" />ASO — Validade</label>
                        <input type="date" value={form.asoVencimento} onChange={e => sf('asoVencimento', e.target.value)} className={inp} />
                      </div>
                    </div>
                  </div>
                )}

                {/* ─── ABA BANCÁRIO ─── */}
                {tab === 'Bancário' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className={lbl}><Landmark size={11} className="inline mr-1" />Banco</label>
                      <input value={form.banco} onChange={e => sf('banco', e.target.value)} className={inp} placeholder="Ex: Banco do Brasil" />
                    </div>
                    <div>
                      <label className={lbl}>Agência</label>
                      <input value={form.agencia} onChange={e => sf('agencia', maskAgencia(e.target.value))} className={inp} placeholder="1234" maxLength={4} />
                    </div>
                    <div>
                      <label className={lbl}>Conta Corrente</label>
                      <input value={form.conta} onChange={e => sf('conta', maskConta(e.target.value))} className={inp} placeholder="Ex: 000123456-7" maxLength={12} />
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50/50 rounded-b-2xl gap-3">
                {/* Navegação Anterior / Próximo */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTab(TABS[TABS.indexOf(tab) - 1])}
                    disabled={TABS.indexOf(tab) === 0}
                    className="flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft size={14} /> Anterior
                  </button>
                  <div className="flex gap-1">
                    {TABS.map(t => (
                      <button key={t} type="button" onClick={() => setTab(t)}
                        className={cn('w-2 h-2 rounded-full transition-colors', tab === t ? 'bg-blue-600' : 'bg-slate-300')}
                        aria-label={t} />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab(TABS[TABS.indexOf(tab) + 1])}
                    disabled={TABS.indexOf(tab) === TABS.length - 1}
                    className="flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    Próximo <ChevronRight size={14} />
                  </button>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">Cancelar</button>
                  <button type="submit" disabled={saving} className="btn-save flex items-center gap-2 disabled:opacity-60">
                    {saving
                      ? <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      : <Save size={14} />}
                    {editing ? 'Salvar Alterações' : 'Cadastrar'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Excluir Colaborador"
        message="Deseja excluir este colaborador? Esta ação não pode ser desfeita."
      />
    </div>
  );
}
