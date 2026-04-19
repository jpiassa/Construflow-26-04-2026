import React from 'react';
import { 
  X, MapPin, HardHat, Calendar, Users, 
  Building2, ExternalLink, Activity, Clock, CheckCircle2, AlertTriangle,
  Map as MapIcon, LayoutGrid
} from 'lucide-react';
import { Obra } from '@/src/types';
import { cn, formatNumber } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface ObraSummaryModalProps {
  obra: Obra;
  onClose: () => void;
  onGoToDashboard: (id: string) => void;
}

export function ObraSummaryModal({ obra, onClose, onGoToDashboard }: ObraSummaryModalProps) {
  const respTecnico = obra.responsaveisExecucao?.[0]?.nome || obra.responsaveisProjeto?.[0]?.nome || obra.responsavel;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-4xl bg-white rounded-[32px] shadow-2xl overflow-hidden my-auto"
        >
          {/* Header/Banner */}
          <div className="h-56 relative overflow-hidden bg-slate-100">
            {obra.foto ? (
              <img src={obra.foto} alt={obra.nome} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300">
                <HardHat size={80} strokeWidth={1} />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-all z-20"
            >
              <X size={20} />
            </button>

            <div className="absolute bottom-8 left-10 right-10">
              <div className="flex items-center gap-3 mb-3">
                <span className="px-4 py-1.5 rounded-full bg-accent-primary text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-accent-primary/20">
                  CNO: {obra.codigo || obra.cno || '---'}
                </span>
                <span className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border backdrop-blur-md",
                  obra.status === 'Em Execução' ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : 
                  obra.status === 'Paralisada' ? "bg-red-500/20 text-red-400 border-red-500/30" :
                  "bg-white/10 text-white border-white/20"
                )}>
                  {obra.status}
                </span>
              </div>
              <h2 className="text-4xl font-black text-white uppercase tracking-tighter leading-none">{obra.nome}</h2>
              <div className="mt-2 flex items-center gap-2 text-white/60 text-sm font-medium">
                <MapPin size={14} className="text-accent-primary" />
                <span>{obra.cidade}, {obra.estado}</span>
              </div>
            </div>
          </div>

          <div className="p-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {/* Left Column: Detailed Info & Map */}
              <div className="lg:col-span-2 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Address Section */}
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <MapPin size={12} className="text-accent-primary" /> Endereço Completo
                    </label>
                    <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 space-y-2">
                      <p className="text-sm font-bold text-slate-700">{obra.logradouro}, {obra.numero}</p>
                      <p className="text-xs text-slate-500 font-medium">{obra.bairro} - {obra.cidade}/{obra.estado}</p>
                      <p className="text-xs text-slate-400 font-mono">CEP: {obra.cep || '---'}</p>
                    </div>
                    
                    {/* Map Placeholder */}
                    <div className="aspect-video rounded-3xl bg-slate-100 border border-slate-200 overflow-hidden relative group cursor-pointer">
                      <img 
                        src={`https://picsum.photos/seed/${obra.id}/600/400?blur=2`} 
                        className="w-full h-full object-cover opacity-50 grayscale group-hover:grayscale-0 transition-all duration-500" 
                        alt="Mapa"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 group-hover:text-accent-primary transition-colors">
                        <MapIcon size={32} strokeWidth={1.5} className="mb-2" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Visualizar no Mapa</span>
                      </div>
                      <div className="absolute bottom-3 right-3 p-2 bg-white rounded-full shadow-lg">
                        <ExternalLink size={12} className="text-slate-400" />
                      </div>
                    </div>
                  </div>

                  {/* Technical Info Section */}
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <HardHat size={12} className="text-accent-primary" /> Responsabilidade Técnica
                      </label>
                      <div className="flex items-start gap-4 p-5 rounded-3xl bg-white border border-slate-100 shadow-sm">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                          <Users size={24} />
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-800 uppercase tracking-tight">{respTecnico}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Responsável Técnico</p>
                          {obra.responsaveisExecucao?.[0]?.crea && (
                            <p className="text-[10px] font-mono text-blue-600 mt-1">CREA: {obra.responsaveisExecucao[0].crea}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <Calendar size={12} className="text-accent-primary" /> Cronograma da Obra
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Clock size={10} /> Início</div>
                          <div className="text-xs font-bold text-slate-700">{obra.dataInicio ? new Date(obra.dataInicio).toLocaleDateString('pt-BR') : '---'}</div>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Calendar size={10} /> Previsão</div>
                          <div className="text-xs font-bold text-slate-700">{obra.previsaoEncerramento ? new Date(obra.previsaoEncerramento).toLocaleDateString('pt-BR') : '---'}</div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-3xl bg-accent-primary/5 border border-accent-primary/10 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Activity size={20} className="text-accent-primary" />
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Etapa Atual</p>
                          <p className="text-sm font-bold text-slate-700">{obra.etapa || 'Não definida'}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dias</p>
                        <p className="text-sm font-bold text-accent-primary">{formatNumber(obra.dias || 0)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Statistics & Progress */}
              <div className="space-y-6">
                <div className="p-8 rounded-[32px] bg-slate-900 text-white relative overflow-hidden shadow-xl shadow-slate-200">
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <label className="text-[10px] font-black text-white/40 uppercase tracking-widest">Avanço Físico</label>
                      <span className="text-3xl font-black text-accent-primary">{formatNumber(obra.progresso)}%</span>
                    </div>
                    <div className="h-4 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${obra.progresso}%` }}
                        transition={{ duration: 1.5, ease: "circOut" }}
                        className="h-full bg-gradient-to-r from-accent-primary to-[#c07010] rounded-full shadow-[0_0_20px_rgba(192,112,16,0.4)]"
                      />
                    </div>
                    <div className="mt-6 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className={cn(
                          "w-3 h-3 rounded-full shadow-lg",
                          obra.situacao === 'EM ATRASO' ? "bg-red-500 animate-pulse shadow-red-500/50" : "bg-emerald-500 shadow-emerald-500/50"
                        )} />
                        <span className="text-xs font-black uppercase tracking-widest">{obra.situacao || 'EM DIA'}</span>
                      </div>
                    </div>
                  </div>
                  <Activity size={120} className="absolute -right-8 -bottom-8 text-white/5 rotate-12" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:border-blue-200 transition-colors">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-500 mb-3 group-hover:scale-110 transition-transform">
                      <Users size={20} />
                    </div>
                    <div className="text-xl font-black text-slate-800">{formatNumber((obra.funcionariosVinculados || []).length)}</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Colaboradores</div>
                  </div>
                  <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:border-emerald-200 transition-colors">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 mb-3 group-hover:scale-110 transition-transform">
                      <LayoutGrid size={20} />
                    </div>
                    <div className="text-xl font-black text-slate-800">{formatNumber(obra.metragem || obra.area || 0)}</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Área Total (m²)</div>
                  </div>
                  <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:border-purple-200 transition-colors">
                    <div className="w-10 h-10 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-500 mb-3 group-hover:scale-110 transition-transform">
                      <Building2 size={20} />
                    </div>
                    <div className="text-xl font-black text-slate-800">{formatNumber((obra.empresasVinculadas || []).length)}</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Empresas</div>
                  </div>
                  <div className="p-5 rounded-3xl bg-white border border-slate-100 shadow-sm flex flex-col items-center text-center group hover:border-orange-200 transition-colors">
                    <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500 mb-3 group-hover:scale-110 transition-transform">
                      <AlertTriangle size={20} />
                    </div>
                    <div className="text-xl font-black text-slate-800">{formatNumber(0)}</div>
                    <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">Ocorrências</div>
                  </div>
                </div>

                <button 
                  onClick={() => onGoToDashboard(obra.id)}
                  className="w-full h-16 rounded-[24px] bg-[#c07010] text-white font-black text-xs uppercase tracking-widest shadow-2xl shadow-[#c07010]/30 hover:bg-[#a05d0d] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group"
                >
                  <ExternalLink size={20} className="group-hover:rotate-12 transition-transform" />
                  Acessar Painel de Controle
                </button>
                
                <button 
                  onClick={onClose}
                  className="w-full h-14 rounded-[20px] border border-slate-200 text-slate-500 font-bold text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all"
                >
                  Voltar para Lista
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
