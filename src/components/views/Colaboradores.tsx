import React, { useState, useEffect, useRef } from 'react';
import {
  PlusCircle, Search, Edit, Trash2, Save, X,
  User, Phone, CreditCard, Calendar, Briefcase,
  Building2, FileText, HardHat, Landmark, FileDown,
  FileSpreadsheet, Camera, MapPin, Loader2
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { db } from '@/src/lib/firebase';
import {
  collection, addDoc, getDocs, updateDoc, deleteDoc,
  doc, serverTimestamp, query, orderBy
} from 'firebase/firestore';
import { DeleteConfirmModal } from '@/src/components/DeleteConfirmModal';
import { maskCPF, maskPhone } from '@/src/lib/masks';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

type Status = 'Ativo' | 'Inativo' | 'Férias' | 'Afastado';
type Sexo   = 'Masculino' | 'Feminino' | 'Outros';

interface Colaborador {
  id: string;
  codigo: string;
  foto: string;
  nome: string;
  sexo: Sexo;
  cpf: string;
  rg: string;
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
  empresa: string;
  dataAdmissao: string;
  status: Status;
  obras: string;
  // Documentos
  pis: string;
  ctps: string;
  aso: string;
  asoVencimento: string;
  // Bancário
  banco: string;
  agencia: string;
  conta: string;
  createdAt?: any;
}

const MOCK: Colaborador[] = [
  { id:'1',  codigo:'0001', foto:'', nome:'Carlos Eduardo Lima',   sexo:'Masculino', cpf:'123.456.789-00', rg:'12.345.678-9', dataNascimento:'1985-05-15', telefoneFixo:'(44) 3333-1111', telefoneCelular:'(44) 9 9999-1111', cep:'87010-000', logradouro:'Av. Colombo', numero:'5790', complemento:'', bairro:'Zona 01', cidade:'Maringá', estado:'PR', cargo:'Engenheiro Civil',       empresa:'Evolution Empreendimentos', dataAdmissao:'2020-03-01', status:'Ativo',    pis:'123.45678.90-1', ctps:'12345/001', aso:'ASO-2025-01', asoVencimento:'2026-03-01', banco:'Banco do Brasil', agencia:'1234-5', conta:'00012345-6', obras:'Res. Solar, Ed. Horizonte' },
  { id:'2',  codigo:'0002', foto:'', nome:'Ana Paula Souza',        sexo:'Feminino',  cpf:'234.567.890-11', rg:'23.456.789-0', dataNascimento:'1990-08-22', telefoneFixo:'',              telefoneCelular:'(44) 9 8888-2222', cep:'87020-000', logradouro:'Rua Pioneiro',  numero:'123',  complemento:'Ap 12', bairro:'Centro',   cidade:'Maringá', estado:'PR', cargo:'Arquiteta',              empresa:'Evolution Empreendimentos', dataAdmissao:'2021-06-15', status:'Ativo',    pis:'234.56789.01-2', ctps:'23456/001', aso:'ASO-2025-02', asoVencimento:'2026-06-15', banco:'Itaú',            agencia:'5678-9', conta:'00023456-7', obras:'Cond. Premium' },
  { id:'3',  codigo:'0003', foto:'', nome:'Roberto Ferreira',       sexo:'Masculino', cpf:'345.678.901-22', rg:'34.567.890-1', dataNascimento:'1978-11-30', telefoneFixo:'(44) 3222-3333', telefoneCelular:'(44) 9 7777-3333', cep:'87030-000', logradouro:'Rua das Flores', numero:'456',  complemento:'', bairro:'Jardim',   cidade:'Maringá', estado:'PR', cargo:'Mestre de Obras',        empresa:'Evolution Empreendimentos', dataAdmissao:'2019-01-10', status:'Ativo',    pis:'345.67890.12-3', ctps:'34567/001', aso:'ASO-2025-03', asoVencimento:'2026-01-10', banco:'Caixa',           agencia:'0001-1', conta:'00034567-8', obras:'Galpão Industrial' },
  { id:'4',  codigo:'0004', foto:'', nome:'Juliana Costa',          sexo:'Feminino',  cpf:'456.789.012-33', rg:'45.678.901-2', dataNascimento:'1993-03-18', telefoneFixo:'',              telefoneCelular:'(44) 9 6666-4444', cep:'87040-000', logradouro:'Av. Brasil',    numero:'789',  complemento:'', bairro:'Vila Nova','cidade':'Maringá', estado:'PR', cargo:'Técnica de Segurança',   empresa:'Evolution Empreendimentos', dataAdmissao:'2022-02-01', status:'Férias',   pis:'456.78901.23-4', ctps:'45678/001', aso:'ASO-2025-04', asoVencimento:'2026-02-01', banco:'Bradesco',        agencia:'2345-6', conta:'00045678-9', obras:'Todas as obras' },
  { id:'5',  codigo:'0005', foto:'', nome:'Marcos Oliveira',        sexo:'Masculino', cpf:'567.890.123-44', rg:'56.789.012-3', dataNascimento:'1982-07-04', telefoneFixo:'(44) 3111-5555', telefoneCelular:'(44) 9 5555-5555', cep:'87050-000', logradouro:'Rua XV',        numero:'100',  complemento:'', bairro:'Centro',   cidade:'Maringá', estado:'PR', cargo:'Pedreiro',               empresa:'Evolution Empreendimentos', dataAdmissao:'2020-09-15', status:'Ativo',    pis:'567.89012.34-5', ctps:'56789/001', aso:'ASO-2025-05', asoVencimento:'2026-09-15', banco:'Banco do Brasil', agencia:'3456-7', conta:'00056789-0', obras:'Res. Solar' },
];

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
  codigo:'', foto:'', nome:'', sexo:'Masculino', cpf:'', rg:'',
  dataNascimento:'', telefoneFixo:'', telefoneCelular:'',
  cep:'', logradouro:'', numero:'', complemento:'', bairro:'', cidade:'', estado:'',
  cargo:'', empresa:'Evolution Empreendimentos', dataAdmissao:'', status:'Ativo', obras:'',
  pis:'', ctps:'', aso:'', asoVencimento:'',
  banco:'', agencia:'', conta:'',
};

// ─── helpers ────────────────────────────────────────────────────────────────

const maskCEP = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 8);
  return d.length > 5 ? d.slice(0, 5) + '-' + d.slice(5) : d;
};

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
  const [colaboradores, setColaboradores] = useState<Colaborador[]>(MOCK);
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
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const q = query(collection(db, 'colaboradores'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        if (!snap.empty) setColaboradores(snap.docs.map(d => ({ id: d.id, ...d.data() } as Colaborador)));
      } catch { /* mantém mock */ }
    };
    load();
  }, []);

  const generateCodigo = () => {
    const max = colaboradores.reduce((m, c) => Math.max(m, parseInt(c.codigo || '0', 10)), 0);
    return String(max + 1).padStart(4, '0');
  };

  const openNew = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, codigo: generateCodigo() });
    setTab('Pessoal'); setCepError(''); setShowModal(true);
  };

  const openEdit = (c: Colaborador) => {
    setEditing(c);
    setForm({
      codigo: c.codigo, foto: c.foto||'', nome: c.nome, sexo: c.sexo||'Masculino',
      cpf: c.cpf, rg: c.rg||'', dataNascimento: c.dataNascimento,
      telefoneFixo: c.telefoneFixo||'', telefoneCelular: c.telefoneCelular||'',
      cep: c.cep||'', logradouro: c.logradouro||'', numero: c.numero||'',
      complemento: c.complemento||'', bairro: c.bairro||'',
      cidade: c.cidade||'', estado: c.estado||'',
      cargo: c.cargo, empresa: c.empresa, dataAdmissao: c.dataAdmissao,
      status: c.status, obras: c.obras,
      pis: c.pis, ctps: c.ctps, aso: c.aso, asoVencimento: c.asoVencimento||'',
      banco: c.banco||'', agencia: c.agencia||'', conta: c.conta||'',
    });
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
    const digits = masked.replace(/\D/g, '');
    if (digits.length !== 8) return;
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
    } catch {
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
      'PIS': c.pis, 'CTPS': c.ctps, 'ASO': c.aso, 'ASO Venc.': c.asoVencimento,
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

                    {/* Nome + Sexo */}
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

                    {/* CPF + RG + Nascimento */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className={lbl}><CreditCard size={11} className="inline mr-1" />CPF *</label>
                        <input required value={form.cpf} onChange={e => sf('cpf', maskCPF(e.target.value))} className={inp} placeholder="000.000.000-00" maxLength={14} />
                      </div>
                      <div>
                        <label className={lbl}><CreditCard size={11} className="inline mr-1" />RG / Identidade</label>
                        <input value={form.rg} onChange={e => sf('rg', e.target.value)} className={inp} placeholder="00.000.000-0" />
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
                        <input required value={form.telefoneCelular} onChange={e => sf('telefoneCelular', maskPhone(e.target.value))} className={inp} placeholder="(00) 9 0000-0000" maxLength={16} />
                      </div>
                      <div>
                        <label className={lbl}><Phone size={11} className="inline mr-1" />Telefone Fixo</label>
                        <input value={form.telefoneFixo} onChange={e => sf('telefoneFixo', e.target.value)} className={inp} placeholder="(00) 0000-0000" maxLength={14} />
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
                            <input value={form.cep} onChange={e => handleCEP(e.target.value)} className={cn(inp, cepError && 'border-red-300')} placeholder="00000-000" maxLength={9} />
                            {cepLoading && <Loader2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-500 animate-spin" />}
                          </div>
                          {cepError && <p className="text-[11px] text-red-500 mt-1">{cepError}</p>}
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={lbl}><Briefcase size={11} className="inline mr-1" />Cargo *</label>
                      <input required value={form.cargo} onChange={e => sf('cargo', e.target.value)} className={inp} placeholder="Ex: Engenheiro Civil" />
                    </div>
                    <div>
                      <label className={lbl}><Building2 size={11} className="inline mr-1" />Empresa *</label>
                      <input required value={form.empresa} onChange={e => sf('empresa', e.target.value)} className={inp} />
                    </div>
                    <div>
                      <label className={lbl}><Calendar size={11} className="inline mr-1" />Data de Admissão</label>
                      <input type="date" value={form.dataAdmissao} onChange={e => sf('dataAdmissao', e.target.value)} className={inp} />
                    </div>
                    <div>
                      <label className={lbl}>Status *</label>
                      <select value={form.status} onChange={e => sf('status', e.target.value as Status)} className={inp}>
                        <option value="Ativo">Ativo</option>
                        <option value="Inativo">Inativo</option>
                        <option value="Férias">Férias</option>
                        <option value="Afastado">Afastado</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className={lbl}><HardHat size={11} className="inline mr-1" />Vínculo com Obras</label>
                      <input value={form.obras} onChange={e => sf('obras', e.target.value)} className={inp} placeholder="Ex: Res. Solar, Ed. Horizonte" />
                    </div>
                  </div>
                )}

                {/* ─── ABA DOCUMENTOS ─── */}
                {tab === 'Documentos' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={lbl}><FileText size={11} className="inline mr-1" />PIS/PASEP</label>
                      <input value={form.pis} onChange={e => sf('pis', e.target.value)} className={inp} placeholder="000.00000.00-0" />
                    </div>
                    <div>
                      <label className={lbl}><FileText size={11} className="inline mr-1" />CTPS (Nº / Série)</label>
                      <input value={form.ctps} onChange={e => sf('ctps', e.target.value)} className={inp} placeholder="Ex: 12345/001" />
                    </div>
                    <div>
                      <label className={lbl}><FileText size={11} className="inline mr-1" />ASO (Nº / Referência)</label>
                      <input value={form.aso} onChange={e => sf('aso', e.target.value)} className={inp} placeholder="Ex: ASO-2025-01" />
                    </div>
                    <div>
                      <label className={lbl}><Calendar size={11} className="inline mr-1" />ASO — Vencimento</label>
                      <input type="date" value={form.asoVencimento} onChange={e => sf('asoVencimento', e.target.value)} className={inp} />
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
                      <input value={form.agencia} onChange={e => sf('agencia', e.target.value)} className={inp} placeholder="Ex: 1234-5" />
                    </div>
                    <div>
                      <label className={lbl}>Conta Corrente</label>
                      <input value={form.conta} onChange={e => sf('conta', e.target.value)} className={inp} placeholder="Ex: 00012345-6" />
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 shrink-0 bg-slate-50/50 rounded-b-2xl">
                <div className="flex gap-1">
                  {TABS.map(t => (
                    <button key={t} type="button" onClick={() => setTab(t)}
                      className={cn('w-2 h-2 rounded-full transition-colors', tab === t ? 'bg-blue-600' : 'bg-slate-300')}
                      aria-label={t} />
                  ))}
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
