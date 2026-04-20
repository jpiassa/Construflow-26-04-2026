import React, { useState, useEffect } from 'react';
import {
  PlusCircle, Search, Edit, Trash2, Save, X,
  User, Phone, CreditCard, Calendar, Briefcase,
  Building2, FileText, HardHat, Landmark, FileDown, FileSpreadsheet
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

interface Colaborador {
  id: string;
  nome: string;
  cpf: string;
  rg: string;
  dataNascimento: string;
  telefone: string;
  cargo: string;
  empresa: string;
  dataAdmissao: string;
  status: Status;
  pis: string;
  ctps: string;
  aso: string;
  asoVencimento: string;
  banco: string;
  agencia: string;
  conta: string;
  obras: string;
  createdAt?: any;
}

const MOCK: Colaborador[] = [
  { id:'1',  nome:'Carlos Eduardo Lima',   cpf:'123.456.789-00', rg:'12.345.678-9', dataNascimento:'1985-05-15', telefone:'(44) 9 9999-1111', cargo:'Engenheiro Civil',       empresa:'Evolution Empreendimentos', dataAdmissao:'2020-03-01', status:'Ativo',    pis:'123.45678.90-1', ctps:'12345/001', aso:'ASO-2025-01', asoVencimento:'2026-03-01', banco:'Banco do Brasil', agencia:'1234-5', conta:'00012345-6', obras:'Res. Solar, Ed. Horizonte' },
  { id:'2',  nome:'Ana Paula Souza',        cpf:'234.567.890-11', rg:'23.456.789-0', dataNascimento:'1990-08-22', telefone:'(44) 9 8888-2222', cargo:'Arquiteta',              empresa:'Evolution Empreendimentos', dataAdmissao:'2021-06-15', status:'Ativo',    pis:'234.56789.01-2', ctps:'23456/001', aso:'ASO-2025-02', asoVencimento:'2026-06-15', banco:'Itaú',            agencia:'5678-9', conta:'00023456-7', obras:'Cond. Premium' },
  { id:'3',  nome:'Roberto Ferreira',       cpf:'345.678.901-22', rg:'34.567.890-1', dataNascimento:'1978-11-30', telefone:'(44) 9 7777-3333', cargo:'Mestre de Obras',        empresa:'Evolution Empreendimentos', dataAdmissao:'2019-01-10', status:'Ativo',    pis:'345.67890.12-3', ctps:'34567/001', aso:'ASO-2025-03', asoVencimento:'2026-01-10', banco:'Caixa',           agencia:'0001-1', conta:'00034567-8', obras:'Galpão Industrial' },
  { id:'4',  nome:'Juliana Costa',          cpf:'456.789.012-33', rg:'45.678.901-2', dataNascimento:'1993-03-18', telefone:'(44) 9 6666-4444', cargo:'Técnica de Segurança',   empresa:'Evolution Empreendimentos', dataAdmissao:'2022-02-01', status:'Férias',   pis:'456.78901.23-4', ctps:'45678/001', aso:'ASO-2025-04', asoVencimento:'2026-02-01', banco:'Bradesco',        agencia:'2345-6', conta:'00045678-9', obras:'Todas as obras' },
  { id:'5',  nome:'Marcos Oliveira',        cpf:'567.890.123-44', rg:'56.789.012-3', dataNascimento:'1982-07-04', telefone:'(44) 9 5555-5555', cargo:'Pedreiro',               empresa:'Evolution Empreendimentos', dataAdmissao:'2020-09-15', status:'Ativo',    pis:'567.89012.34-5', ctps:'56789/001', aso:'ASO-2025-05', asoVencimento:'2026-09-15', banco:'Banco do Brasil', agencia:'3456-7', conta:'00056789-0', obras:'Res. Solar' },
  { id:'6',  nome:'Fernanda Rodrigues',     cpf:'678.901.234-55', rg:'67.890.123-4', dataNascimento:'1988-12-09', telefone:'(44) 9 4444-6666', cargo:'Eng. Elétrica',          empresa:'Evolution Empreendimentos', dataAdmissao:'2021-11-20', status:'Afastado', pis:'678.90123.45-6', ctps:'67890/001', aso:'ASO-2024-06', asoVencimento:'2025-11-20', banco:'Santander',       agencia:'4567-8', conta:'00067890-1', obras:'Ed. Horizonte' },
  { id:'7',  nome:'Paulo Henrique Nunes',   cpf:'789.012.345-66', rg:'78.901.234-5', dataNascimento:'1975-09-25', telefone:'(44) 9 3333-7777', cargo:'Encarregado de Obra',    empresa:'Evolution Empreendimentos', dataAdmissao:'2018-05-05', status:'Ativo',    pis:'789.01234.56-7', ctps:'78901/001', aso:'ASO-2025-07', asoVencimento:'2026-05-05', banco:'Caixa',           agencia:'5678-9', conta:'00078901-2', obras:'Galpão Industrial, Cond. Premium' },
  { id:'8',  nome:'Aline Martins',          cpf:'890.123.456-77', rg:'89.012.345-6', dataNascimento:'1995-01-14', telefone:'(44) 9 2222-8888', cargo:'Auxiliar Adm.',          empresa:'Evolution Empreendimentos', dataAdmissao:'2023-04-01', status:'Ativo',    pis:'890.12345.67-8', ctps:'89012/001', aso:'ASO-2025-08', asoVencimento:'2026-04-01', banco:'Itaú',            agencia:'6789-0', conta:'00089012-3', obras:'—' },
  { id:'9',  nome:'Diego Santos',           cpf:'901.234.567-88', rg:'90.123.456-7', dataNascimento:'1986-06-20', telefone:'(44) 9 1111-9999', cargo:'Operador de Máquinas',   empresa:'Evolution Empreendimentos', dataAdmissao:'2020-07-12', status:'Inativo',  pis:'901.23456.78-9', ctps:'90123/001', aso:'ASO-2023-09', asoVencimento:'2024-07-12', banco:'Bradesco',        agencia:'7890-1', conta:'00090123-4', obras:'—' },
  { id:'10', nome:'Camila Teixeira',        cpf:'012.345.678-99', rg:'01.234.567-8', dataNascimento:'1991-04-03', telefone:'(44) 9 9000-0000', cargo:'Desenhista CAD',         empresa:'Evolution Empreendimentos', dataAdmissao:'2022-08-10', status:'Ativo',    pis:'012.34567.89-0', ctps:'01234/001', aso:'ASO-2025-10', asoVencimento:'2026-08-10', banco:'Nubank',          agencia:'0001-0', conta:'00001234-5', obras:'Ed. Horizonte' },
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
  nome: '', cpf: '', rg: '', dataNascimento: '', telefone: '',
  cargo: '', empresa: 'Evolution Empreendimentos', dataAdmissao: '', status: 'Ativo',
  pis: '', ctps: '', aso: '', asoVencimento: '',
  banco: '', agencia: '', conta: '',
  obras: '',
};

export function ColaboradoresView() {
  const [colaboradores, setColaboradores] = useState<Colaborador[]>(MOCK);
  const [search,       setSearch]         = useState('');
  const [filterStatus, setFilterStatus]   = useState<Status | 'Todos'>('Todos');
  const [showModal,    setShowModal]       = useState(false);
  const [editing,      setEditing]         = useState<Colaborador | null>(null);
  const [form,         setForm]            = useState<Omit<Colaborador, 'id' | 'createdAt'>>(EMPTY_FORM);
  const [tab,          setTab]             = useState<Tab>('Pessoal');
  const [saving,       setSaving]          = useState(false);
  const [deleteId,     setDeleteId]        = useState<string | null>(null);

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

  const openNew = () => { setEditing(null); setForm(EMPTY_FORM); setTab('Pessoal'); setShowModal(true); };

  const openEdit = (c: Colaborador) => {
    setEditing(c);
    setForm({ nome:c.nome, cpf:c.cpf, rg:c.rg||'', dataNascimento:c.dataNascimento, telefone:c.telefone,
              cargo:c.cargo, empresa:c.empresa, dataAdmissao:c.dataAdmissao, status:c.status,
              pis:c.pis, ctps:c.ctps, aso:c.aso, asoVencimento:c.asoVencimento||'',
              banco:c.banco||'', agencia:c.agencia||'', conta:c.conta||'', obras:c.obras });
    setTab('Pessoal'); setShowModal(true);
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
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFontSize(14);
    doc.text('Colaboradores — Evolution Empreendimentos', 14, 15);
    autoTable(doc, {
      startY: 22,
      head: [['Nome', 'CPF', 'Cargo', 'Empresa', 'Admissão', 'Status']],
      body: filtered.map(c => [c.nome, c.cpf, c.cargo, c.empresa, c.dataAdmissao, c.status]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save('colaboradores-evolution.pdf');
  };

  const exportXLSX = () => {
    const rows = filtered.map(c => ({
      'Nome': c.nome, 'CPF': c.cpf, 'RG': c.rg, 'Nascimento': c.dataNascimento,
      'Telefone': c.telefone, 'Cargo': c.cargo, 'Empresa': c.empresa,
      'Admissão': c.dataAdmissao, 'Status': c.status, 'PIS': c.pis,
      'CTPS': c.ctps, 'ASO': c.aso, 'ASO Vencimento': c.asoVencimento,
      'Banco': c.banco, 'Agência': c.agencia, 'Conta': c.conta, 'Obras': c.obras,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Colaboradores');
    XLSX.writeFile(wb, 'colaboradores-evolution.xlsx');
  };

  const sf = (k: keyof typeof form, v: string) => setForm(p => ({ ...p, [k]: v }));

  const filtered = colaboradores.filter(c => {
    const q = search.toLowerCase();
    return (c.nome.toLowerCase().includes(q) || c.cargo.toLowerCase().includes(q))
      && (filterStatus === 'Todos' || c.status === filterStatus);
  });

  const counts = {
    Ativo:    colaboradores.filter(c => c.status === 'Ativo').length,
    Inativo:  colaboradores.filter(c => c.status === 'Inativo').length,
    Férias:   colaboradores.filter(c => c.status === 'Férias').length,
    Afastado: colaboradores.filter(c => c.status === 'Afastado').length,
  };

  const fieldClass = "form-input text-sm";
  const labelClass = "block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Colaboradores</h1>
          <p className="text-sm text-slate-500 mt-0.5">{colaboradores.length} colaboradores cadastrados</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportPDF}
            className="flex items-center gap-2 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold rounded-xl border border-red-200 transition-colors">
            <FileDown size={14} /> PDF
          </button>
          <button onClick={exportXLSX}
            className="flex items-center gap-2 px-3 py-2 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-semibold rounded-xl border border-green-200 transition-colors">
            <FileSpreadsheet size={14} /> XLSX
          </button>
          <button onClick={openNew}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors">
            <PlusCircle size={16} /> Novo Colaborador
          </button>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(['Ativo', 'Férias', 'Afastado', 'Inativo'] as Status[]).map(s => (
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
          placeholder="Buscar por nome, cargo..." className="form-input pl-9 text-sm" />
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map(c => (
          <div key={c.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-xl hover:border-blue-200 transition-all duration-300 group">
            <div className="pt-8 pb-5 flex flex-col items-center bg-gradient-to-b from-blue-50 to-white relative">
              <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-xl font-bold shadow-lg group-hover:scale-105 transition-transform duration-300">
                {c.nome.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <span className={cn('mt-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold border', STATUS_STYLE[c.status])}>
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
                <Phone size={11} /> {c.telefone}
              </div>
              {c.obras && c.obras !== '—' && (
                <div className="flex items-center justify-center gap-1 mt-1 text-[11px] text-slate-400">
                  <HardHat size={11} /> <span className="truncate">{c.obras}</span>
                </div>
              )}
              <div className="flex gap-2 mt-4">
                <button onClick={() => openEdit(c)}
                  className="flex-1 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200 transition-all">
                  <Edit size={13} />
                </button>
                <button onClick={() => setDeleteId(c.id)}
                  className="flex-1 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-all">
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
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 shrink-0">
              <h2 className="text-base font-bold text-slate-800">{editing ? 'Editar Colaborador' : 'Novo Colaborador'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            {/* Tabs */}
            <div className="flex border-b border-slate-100 px-6 shrink-0">
              {TABS.map(t => (
                <button key={t} type="button" onClick={() => setTab(t)}
                  className={cn('px-4 py-3 text-xs font-bold transition-colors border-b-2 -mb-px',
                    tab === t ? 'text-blue-600 border-blue-600' : 'text-slate-400 border-transparent hover:text-slate-700')}>
                  {t}
                </button>
              ))}
            </div>

            <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6">

                {/* Pessoal */}
                {tab === 'Pessoal' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelClass}><User size={11} className="inline mr-1" />Nome Completo *</label>
                      <input required value={form.nome} onChange={e => sf('nome', e.target.value)} className={fieldClass} placeholder="Ex: Carlos Eduardo Lima" />
                    </div>
                    <div>
                      <label className={labelClass}><CreditCard size={11} className="inline mr-1" />CPF *</label>
                      <input required value={form.cpf} onChange={e => sf('cpf', maskCPF(e.target.value))} className={fieldClass} placeholder="000.000.000-00" maxLength={14} />
                    </div>
                    <div>
                      <label className={labelClass}><CreditCard size={11} className="inline mr-1" />RG / Identidade</label>
                      <input value={form.rg} onChange={e => sf('rg', e.target.value)} className={fieldClass} placeholder="00.000.000-0" />
                    </div>
                    <div>
                      <label className={labelClass}><Phone size={11} className="inline mr-1" />Telefone *</label>
                      <input required value={form.telefone} onChange={e => sf('telefone', maskPhone(e.target.value))} className={fieldClass} placeholder="(00) 9 0000-0000" maxLength={16} />
                    </div>
                    <div>
                      <label className={labelClass}><Calendar size={11} className="inline mr-1" />Data de Nascimento</label>
                      <input type="date" value={form.dataNascimento} onChange={e => sf('dataNascimento', e.target.value)} className={fieldClass} />
                    </div>
                  </div>
                )}

                {/* Profissional */}
                {tab === 'Profissional' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}><Briefcase size={11} className="inline mr-1" />Cargo *</label>
                      <input required value={form.cargo} onChange={e => sf('cargo', e.target.value)} className={fieldClass} placeholder="Ex: Engenheiro Civil" />
                    </div>
                    <div>
                      <label className={labelClass}><Building2 size={11} className="inline mr-1" />Empresa *</label>
                      <input required value={form.empresa} onChange={e => sf('empresa', e.target.value)} className={fieldClass} />
                    </div>
                    <div>
                      <label className={labelClass}><Calendar size={11} className="inline mr-1" />Data de Admissão</label>
                      <input type="date" value={form.dataAdmissao} onChange={e => sf('dataAdmissao', e.target.value)} className={fieldClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Status *</label>
                      <select value={form.status} onChange={e => sf('status', e.target.value as Status)} className={fieldClass}>
                        <option value="Ativo">Ativo</option>
                        <option value="Inativo">Inativo</option>
                        <option value="Férias">Férias</option>
                        <option value="Afastado">Afastado</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelClass}><HardHat size={11} className="inline mr-1" />Vínculo com Obras</label>
                      <input value={form.obras} onChange={e => sf('obras', e.target.value)} className={fieldClass} placeholder="Ex: Res. Solar, Ed. Horizonte" />
                    </div>
                  </div>
                )}

                {/* Documentos */}
                {tab === 'Documentos' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}><FileText size={11} className="inline mr-1" />PIS/PASEP</label>
                      <input value={form.pis} onChange={e => sf('pis', e.target.value)} className={fieldClass} placeholder="000.00000.00-0" />
                    </div>
                    <div>
                      <label className={labelClass}><FileText size={11} className="inline mr-1" />CTPS (Nº / Série)</label>
                      <input value={form.ctps} onChange={e => sf('ctps', e.target.value)} className={fieldClass} placeholder="Ex: 12345/001" />
                    </div>
                    <div>
                      <label className={labelClass}><FileText size={11} className="inline mr-1" />ASO (Nº / Referência)</label>
                      <input value={form.aso} onChange={e => sf('aso', e.target.value)} className={fieldClass} placeholder="Ex: ASO-2025-01" />
                    </div>
                    <div>
                      <label className={labelClass}><Calendar size={11} className="inline mr-1" />ASO — Vencimento</label>
                      <input type="date" value={form.asoVencimento} onChange={e => sf('asoVencimento', e.target.value)} className={fieldClass} />
                    </div>
                  </div>
                )}

                {/* Bancário */}
                {tab === 'Bancário' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelClass}><Landmark size={11} className="inline mr-1" />Banco</label>
                      <input value={form.banco} onChange={e => sf('banco', e.target.value)} className={fieldClass} placeholder="Ex: Banco do Brasil" />
                    </div>
                    <div>
                      <label className={labelClass}>Agência</label>
                      <input value={form.agencia} onChange={e => sf('agencia', e.target.value)} className={fieldClass} placeholder="Ex: 1234-5" />
                    </div>
                    <div>
                      <label className={labelClass}>Conta Corrente</label>
                      <input value={form.conta} onChange={e => sf('conta', e.target.value)} className={fieldClass} placeholder="Ex: 00012345-6" />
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
                      : <Save size={14} />
                    }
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
