import React, { useState } from 'react';
import { 
  Download, 
  PlusCircle, 
  Search, 
  FileText, 
  Edit, 
  Trash2, 
  Calendar, 
  HardHat, 
  CloudSun, 
  Users, 
  AlertTriangle, 
  Save, 
  X,
  TrendingUp,
  CheckCircle2,
  Clock,
  BarChart3
} from 'lucide-react';
import { cn, formatNumber } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { DeleteConfirmModal } from '../DeleteConfirmModal';

import { Page } from '@/src/types';

interface RDOItem {
  id: string;
  codigo: string;
  data: string;
  obra: string;
  responsavel: string;
  clima: string;
  efetivo: number;
  status: 'Finalizado' | 'Em Aberto';
}

const RDO_MOCK: RDOItem[] = [
  { 
    id: '0', 
    codigo: 'RDO-2026-001', 
    data: '2026-01-23', 
    obra: "PIAZZA D'ITÁLIA", 
    responsavel: 'Juliano Piassa', 
    clima: 'Sol', 
    efetivo: 15, 
    status: 'Finalizado' 
  },
  { id: '1', codigo: 'RDO-2026-084', data: '2026-03-28', obra: 'Residencial Torre Âncora', responsavel: 'Carlos Lima', clima: 'Sol', efetivo: 42, status: 'Finalizado' },
  { id: '2', codigo: 'RDO-2026-083', data: '2026-03-27', obra: 'Residencial Torre Âncora', responsavel: 'Carlos Lima', clima: 'Chuva', efetivo: 38, status: 'Finalizado' },
  { id: '3', codigo: 'RDO-2026-012', data: '2026-03-28', obra: 'Centro Comercial Novo Mundo', responsavel: 'Ana Souza', clima: 'Sol', efetivo: 24, status: 'Em Aberto' },
];

export function RDOView({ setActivePage, setEditingRdo }: { setActivePage: (page: Page) => void, setEditingRdo: (rdo: any) => void }) {
  const [rdos, setRdos] = useState<RDOItem[]>(RDO_MOCK);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setRdos(prev => prev.filter(r => r.id !== itemToDelete));
      setItemToDelete(null);
      setIsDeleteModalOpen(false);
    }
  };

  const filteredRdos = rdos.filter(r => 
    r.codigo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.obra.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.responsavel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-[10px] tracking-[2px] uppercase text-accent-primary font-bold mb-1.5">⬡ Engenharia · Diário de Obra</div>
          <h2 className="font-display text-[30px] tracking-[2.5px] text-text-primary leading-[1.1]">Gerenciamento de RDO</h2>
          <p className="text-xs text-text-muted mt-1 font-medium">Registros diários de ocorrências, clima e efetivo</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActivePage('rdorelatorio')}
            className="btn-cancel flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl border-slate-200 hover:bg-slate-50 transition-all"
          >
            <Download size={14} /> Relatórios
          </button>
          <button 
            onClick={() => {
              setEditingRdo(null);
              setActivePage('rdo-entry');
            }}
            className="btn-save flex items-center gap-2 font-bold text-[10px] uppercase tracking-wider px-4 h-10 rounded-xl shadow-lg shadow-accent-primary/20"
          >
            <PlusCircle size={14} /> Novo RDO
          </button>
        </div>
      </div>

      {/* Statistics Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={<Clock size={20} />} 
          label="Últimos Lançamentos" 
          value={formatNumber(8)} 
          subValue="Nas últimas 24h"
          trend={`+${formatNumber(2)}`}
          color="blue"
        />
        <StatCard 
          icon={<CheckCircle2 size={20} />} 
          label="Etapas Concluídas" 
          value={formatNumber(12)} 
          subValue={`De ${formatNumber(45)} totais`}
          trend={`${formatNumber(26)}%`}
          color="emerald"
        />
        <StatCard 
          icon={<TrendingUp size={20} />} 
          label="Progresso Geral" 
          value={`${formatNumber(68)}%`} 
          subValue="Avanço físico total"
          trend={`+${formatNumber(5.2)}%`}
          color="accent"
        />
        <StatCard 
          icon={<BarChart3 size={20} />} 
          label="Etapas a Concluir" 
          value={formatNumber(33)} 
          subValue="Pendentes no cronograma"
          trend={`${formatNumber(74)}%`}
          color="amber"
        />
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input 
            type="text" 
            className="form-input pl-9" 
            placeholder="Buscar por código, obra, engenheiro..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todas as Obras</option></select>
        <select className="form-input w-[180px] font-bold text-xs"><option>Todos os Status</option></select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredRdos.map(rdo => (
          <div key={rdo.id} className="bg-white border border-slate-200 rounded-[32px] overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1.5 hover:border-accent-primary/40 hover:shadow-xl group shadow-sm">
            <div className="p-7">
              <div className="flex items-center justify-between mb-5">
                <div className="text-[10px] font-mono font-bold text-accent-primary tracking-wider bg-accent-primary/5 px-3 py-1 rounded-lg border border-accent-primary/10">{rdo.codigo}</div>
                <div className={cn(
                  "text-[9px] font-bold px-3 py-1 rounded-full border uppercase tracking-wider",
                  rdo.status === 'Finalizado' ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-amber-50 text-amber-600 border-amber-100"
                )}>
                  {rdo.status}
                </div>
              </div>
              
              <div className="flex items-center gap-2 text-base font-bold text-text-primary mb-1.5 group-hover:text-accent-primary transition-colors">
                <Calendar size={16} className="text-accent-primary" /> {new Date(rdo.data).toLocaleDateString('pt-BR')}
              </div>
              <div className="text-[11px] text-text-muted mb-6 flex items-center gap-2 font-medium">
                <HardHat size={14} className="text-accent-primary" /> {rdo.obra}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6 py-5 border-y border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center"><CloudSun size={16} className="text-text-secondary" /></div>
                  <div>
                    <div className="text-[8px] text-text-muted uppercase font-bold tracking-widest">Clima</div>
                    <div className="text-[11px] text-text-secondary font-bold">{rdo.clima}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center"><Users size={16} className="text-text-secondary" /></div>
                  <div>
                    <div className="text-[8px] text-text-muted uppercase font-bold tracking-widest">Efetivo</div>
                    <div className="text-[11px] text-text-secondary font-bold">{formatNumber(rdo.efetivo)} cols.</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-[10px] text-text-muted font-bold">Resp: <span className="text-text-primary uppercase">{rdo.responsavel}</span></div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setEditingRdo(rdo);
                      setActivePage('rdo-entry');
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 text-text-secondary hover:text-blue-600 hover:bg-blue-50 border border-slate-100 transition-all shadow-sm"
                    title="Editar Relatório"
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    onClick={() => setActivePage('rdorelatorio')}
                    className="p-2.5 rounded-xl bg-slate-50 text-text-secondary hover:text-accent-primary hover:bg-amber-50 border border-slate-100 transition-all shadow-sm"
                    title="Ver Relatório"
                  >
                    <FileText size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(rdo.id)}
                    className="p-2.5 rounded-xl bg-slate-50 text-text-secondary hover:text-red-600 hover:bg-red-50 border border-slate-100 transition-all shadow-sm"
                    title="Excluir"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Excluir RDO"
        message="Deseja realmente excluir este RDO? Todos os dados vinculados serão removidos."
      />
    </div>
  );
}

function StatCard({ icon, label, value, subValue, trend, color }: { icon: React.ReactNode, label: string, value: string, subValue: string, trend: string, color: string }) {
  const colorClasses: Record<string, string> = {
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    emerald: "text-emerald-600 bg-emerald-50 border-emerald-100",
    accent: "text-accent-primary bg-accent-primary/5 border-accent-primary/10",
    amber: "text-amber-600 bg-amber-50 border-amber-100"
  };

  return (
    <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm hover:shadow-md transition-all group">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform group-hover:scale-110", colorClasses[color])}>
          {icon}
        </div>
        <div className={cn("text-[10px] font-bold px-2 py-0.5 rounded-lg border", colorClasses[color])}>
          {trend}
        </div>
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-widest text-text-muted font-bold mb-1">{label}</div>
        <div className="text-3xl font-display text-text-primary tracking-tight mb-1">{value}</div>
        <div className="text-[10px] text-text-muted font-medium">{subValue}</div>
      </div>
    </div>
  );
}
