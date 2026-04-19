import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  BarChart3, 
  HelpCircle, 
  CheckCircle2, 
  FileText, 
  Cloud, 
  Droplets, 
  Wind, 
  CloudRain, 
  Users, 
  Wrench, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  Save, 
  CheckSquare, 
  Clock,
  ChevronDown,
  Info,
  Camera
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Modal } from '@/src/components/common/Modal';
import { Page } from '@/src/types';
import { NumberInput } from '@/src/components/common/NumberInput';

interface RDOEntryProps {
  setActivePage: (page: Page) => void;
  editingRdo?: any;
  setEditingRdo: (rdo: any) => void;
}

export function RDOEntryView({ setActivePage, editingRdo, setEditingRdo }: RDOEntryProps) {
  const [date, setDate] = useState(editingRdo?.data || '2026-03-28');
  const [progress, setProgress] = useState(editingRdo?.progresso || 100);
  const [hrFunctions, setHrFunctions] = useState([
    { id: '1', name: 'Engenheiro Civil', count: editingRdo?.efetivo ? Math.floor(editingRdo.efetivo * 0.1) : 1 },
    { id: '2', name: 'Pedreiros', count: editingRdo?.efetivo ? Math.floor(editingRdo.efetivo * 0.5) : 5 },
    { id: '3', name: 'Serventes', count: editingRdo?.efetivo ? Math.floor(editingRdo.efetivo * 0.4) : 3 },
  ]);
  const [assets, setAssets] = useState([
    { id: '1', name: 'Retroescavadeira', type: 'Locado', qty: 1 },
  ]);

  // Weather Override State
  const [weatherCondition, setWeatherCondition] = useState(editingRdo?.clima || '');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [weatherPeriods, setWeatherPeriods] = useState<{ condition: string, start: string, end: string }[]>([]);

  // Photos State
  const [photos, setPhotos] = useState<{ id: number, url: string | null, caption: string }[]>([
    { id: 1, url: null, caption: '' },
    { id: 2, url: null, caption: '' },
    { id: 3, url: null, caption: '' },
    { id: 4, url: null, caption: '' },
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [newFunctionName, setNewFunctionName] = useState('');

  const handleRegisterWeatherPeriod = () => {
    if (!weatherCondition || !startTime || !endTime) return;
    setWeatherPeriods([...weatherPeriods, { condition: weatherCondition, start: startTime, end: endTime }]);
    setWeatherCondition('');
    setStartTime('');
    setEndTime('');
  };

  const handleAddHrFunction = () => {
    setIsPromptOpen(true);
  };

  const confirmAddHrFunction = () => {
    if (newFunctionName) {
      setHrFunctions([...hrFunctions, { id: Math.random().toString(), name: newFunctionName, count: 0 }]);
      setNewFunctionName('');
      setIsPromptOpen(false);
    }
  };

  const handlePhotoUpload = (id: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotos(photos.map(p => p.id === id ? { ...p, url: reader.result as string } : p));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveDraft = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => {
        setEditingRdo(null);
        setActivePage('rdo');
      }, 2000);
    }, 1000);
  };

  const handleFinalize = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => {
        setEditingRdo(null);
        setActivePage('rdo');
      }, 2000);
    }, 1500);
  };

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setActivePage('rdo')}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-accent-primary hover:border-accent-primary/40 transition-all shadow-sm"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-accent-primary flex items-center justify-center text-white shadow-lg shadow-accent-primary/20">
                <FileText size={18} />
              </div>
              <h1 className="font-display text-2xl tracking-[2px] text-text-primary uppercase">Lançamento de Atividade Diária</h1>
            </div>
            <p className="text-sm text-text-muted font-medium ml-10">Projeto: <span className="text-text-primary">Piazza D'Itália</span></p>
          </div>
        </div>
        <div className="relative">
          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-accent-primary" size={18} />
          <input 
            type="date" 
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl pl-12 pr-4 h-12 font-bold text-sm text-text-primary shadow-sm focus:ring-2 focus:ring-accent-primary/20 focus:border-accent-primary outline-none transition-all"
          />
        </div>
      </div>

      <div className="space-y-6">
        {/* PROGRESSO FÍSICO */}
        <SectionCard 
          icon={<BarChart3 size={18} />} 
          title="PROGRESSO FÍSICO" 
          headerRight={
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-[10px] text-text-muted font-medium italic">
                <HelpCircle size={14} className="text-slate-400" />
                Etapas e Subetapas com 100% de conclusão são automaticamente ocultadas da lista de lançamentos.
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-bold uppercase tracking-wider">
                <CheckCircle2 size={12} /> CONCLUÍDA
              </div>
            </div>
          }
        >
          <div className="grid grid-cols-12 gap-6 items-end">
            <div className="col-span-1 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Cód. Etapa</label>
              <div className="relative">
                <input type="text" value="10" readOnly className="form-input bg-slate-50 text-slate-400 cursor-not-allowed pr-8" />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300">
                  <Save size={12} />
                </div>
              </div>
            </div>
            <div className="col-span-4 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Descrição da Etapa</label>
              <div className="relative">
                <select className="form-input appearance-none pr-10 font-bold text-emerald-600 border-emerald-100 bg-emerald-50/30">
                  <option>Alvenaria</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600" size={16} />
                <div className="absolute right-10 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-emerald-500 text-white text-[8px] font-bold uppercase">CONCLUÍDA</div>
              </div>
            </div>
            <div className="col-span-1 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Cód. Sub</label>
              <div className="relative">
                <input type="text" value="10.2" readOnly className="form-input bg-slate-50 text-slate-400 cursor-not-allowed pr-8" />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300">
                  <Save size={12} />
                </div>
              </div>
            </div>
            <div className="col-span-4 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Descrição da Subetapa</label>
              <div className="relative">
                <select className="form-input appearance-none pr-10 font-bold text-emerald-600 border-emerald-100 bg-emerald-50/30">
                  <option>Segunda Fiada</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-600" size={16} />
                <div className="absolute right-10 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded bg-emerald-500 text-white text-[8px] font-bold uppercase">CONCLUÍDA</div>
              </div>
            </div>
            <div className="col-span-2 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">% CONCLUÍDO</label>
              <div className="relative">
                <NumberInput 
                  value={progress} 
                  onChange={(val) => setProgress(val)}
                  className="form-input text-center font-display text-lg text-text-primary" 
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500 font-bold">%</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600">
                <CheckCircle2 size={18} />
                <span className="text-[11px] font-bold uppercase tracking-wider">Atividade em estado de sucesso - Sincronização Pendente</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-text-muted font-medium italic">
                <Info size={14} className="text-slate-400" />
                Este item será removido da visão ativa após o salvamento.
              </div>
            </div>
            
            <div className="relative w-20 h-20">
              <svg className="w-full h-full" viewBox="0 0 36 36">
                <path
                  className="text-slate-100 stroke-current"
                  strokeWidth="3"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-500 stroke-current"
                  strokeWidth="3"
                  strokeDasharray={`${progress}, 100`}
                  strokeLinecap="round"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <text x="18" y="20.35" className="font-display text-[8px] font-bold fill-text-primary" textAnchor="middle">
                  {progress}%
                </text>
              </svg>
              <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
            </div>
          </div>
        </SectionCard>

        {/* NARRATIVA TÉCNICA */}
        <SectionCard icon={<FileText size={18} />} title="NARRATIVA TÉCNICA">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">DESCRIÇÃO DAS ATIVIDADES REALIZADAS</label>
              <textarea 
                className="form-input min-h-[100px] py-4 resize-none" 
                placeholder="Descreva as frentes de trabalho do dia..."
              ></textarea>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">OCORRÊNCIAS / OBSERVAÇÕES</label>
              <textarea 
                className="form-input min-h-[100px] py-4 resize-none" 
                placeholder="Relate imprevistos, atrasos ou notas importantes..."
              ></textarea>
            </div>
          </div>
        </SectionCard>

        {/* CONDIÇÕES CLIMÁTICAS */}
        <SectionCard 
          icon={<Cloud size={18} />} 
          title="CONDIÇÕES CLIMÁTICAS"
          headerRight={
            <div className="flex items-center gap-2 text-[10px] text-text-muted font-medium italic">
              <Info size={14} className="text-slate-400" />
              DADOS METEOROLÓGICOS TORNAR-SE-ÃO ESTÁTICOS APÓS A FINALIZAÇÃO DO RELATÓRIO.
            </div>
          }
        >
          <div className="bg-[#0f172a] rounded-[32px] p-8 text-white mb-8 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent-primary/10 blur-[100px] rounded-full -mr-32 -mt-32" />
            
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10">
                  <CloudRain className="text-blue-400" size={24} />
                </div>
                <div>
                  <h3 className="font-display text-lg tracking-[1.5px] uppercase">Painel de Previsão do Tempo</h3>
                  <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Sincronizado via OpenWeather API • Piazza D'Itália</p>
                </div>
              </div>
              <div className="px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVESYNC: 24.5°C
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 relative z-10">
              <WeatherStatDark icon={<Droplets size={20} />} label="Umidade Relativa" value="78%" />
              <WeatherStatDark icon={<CloudRain size={20} />} label="Precipitação" value="12.4mm" />
              <WeatherStatDark icon={<CloudRain size={20} />} label="Prob. de Chuva" value="65%" />
              <WeatherStatDark icon={<Wind size={20} />} label="Vento" value="18 km/h" />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6 items-end">
            <div className="col-span-6 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">SOBREESCRITA MANUAL DO TEMPO (OCORRÊNCIA LOCAL)</label>
              <div className="relative">
                <select 
                  value={weatherCondition}
                  onChange={(e) => setWeatherCondition(e.target.value)}
                  className="form-input appearance-none pr-10"
                >
                  <option value="">Selecione a condição observada...</option>
                  <option value="Sol">Sol</option>
                  <option value="Nublado">Nublado</option>
                  <option value="Chuva Leve">Chuva Leve</option>
                  <option value="Chuva Forte">Chuva Forte</option>
                  <option value="Tempestade">Tempestade</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <CloudRain className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
              </div>
            </div>
            <div className="col-span-2 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">HORÁRIO INÍCIO</label>
              <div className="relative">
                <input 
                  type="time" 
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="form-input text-center" 
                />
                <Clock className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
              </div>
            </div>
            <div className="col-span-2 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">HORÁRIO FIM</label>
              <div className="relative">
                <input 
                  type="time" 
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="form-input text-center" 
                />
                <Clock className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
              </div>
            </div>
            <div className="col-span-2">
              <button 
                onClick={handleRegisterWeatherPeriod}
                className="w-full h-12 rounded-xl bg-slate-100 text-slate-600 font-bold text-[10px] uppercase tracking-wider border border-slate-200 hover:bg-slate-200 transition-all"
              >
                Registrar Período
              </button>
            </div>
          </div>

          {weatherPeriods.length > 0 && (
            <div className="mt-6 space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">PERÍODOS REGISTRADOS</label>
              <div className="flex flex-wrap gap-3">
                {weatherPeriods.map((p, idx) => (
                  <div key={idx} className="flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
                    <CloudRain size={14} className="text-accent-primary" />
                    <span className="text-[11px] font-bold text-text-primary uppercase">{p.condition}</span>
                    <span className="text-[11px] text-text-muted font-mono">{p.start} - {p.end}</span>
                    <button 
                      onClick={() => setWeatherPeriods(weatherPeriods.filter((_, i) => i !== idx))}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* RECURSOS HUMANOS */}
          <SectionCard icon={<Users size={18} />} title="RECURSOS HUMANOS">
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">EMPRESAS</label>
                <NumberInput value={3} onChange={() => {}} className="form-input text-center font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">DIRETOS</label>
                <NumberInput value={6} onChange={() => {}} className="form-input text-center font-bold" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">INDIRETOS</label>
                <NumberInput value={9} onChange={() => {}} className="form-input text-center font-bold" />
              </div>
            </div>

            <div className="space-y-3 mb-6">
              {hrFunctions.map(fn => (
                <div key={fn.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100 group hover:border-accent-primary/30 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-accent-primary transition-colors">
                      <Users size={14} />
                    </div>
                    <span className="text-xs font-bold text-text-secondary">{fn.name}</span>
                  </div>
                  <NumberInput 
                    value={fn.count} 
                    onChange={(val) => {
                      const newFunctions = [...hrFunctions];
                      const index = newFunctions.findIndex(f => f.id === fn.id);
                      newFunctions[index].count = val;
                      setHrFunctions(newFunctions);
                    }}
                    className="w-16 h-10 bg-white border border-slate-200 rounded-xl text-center font-bold text-xs focus:border-accent-primary outline-none" 
                  />
                </div>
              ))}
            </div>

            <button 
              onClick={handleAddHrFunction}
              className="w-full py-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:border-accent-primary hover:text-accent-primary transition-all"
            >
              <Plus size={14} /> Adicionar Função
            </button>
          </SectionCard>

          {/* ATIVOS OPERACIONAIS */}
          <SectionCard icon={<Wrench size={18} />} title="ATIVOS OPERACIONAIS">
            <div className="grid grid-cols-12 gap-4 mb-6">
              <div className="col-span-3 space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">CÓD/ID</label>
                <input type="text" placeholder="EQP-001" className="form-input text-xs" />
              </div>
              <div className="col-span-6 space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">EQUIPAMENTO</label>
                <input type="text" placeholder="Nome" className="form-input text-xs" />
              </div>
              <div className="col-span-2 space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">QTD</label>
                <NumberInput value={1} onChange={() => {}} className="form-input text-center text-xs" />
              </div>
              <div className="col-span-1 pt-6">
                <button className="w-full h-10 rounded-xl bg-[#1e3a8a] text-white flex items-center justify-center shadow-lg shadow-blue-900/20">
                  <Plus size={18} />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-6 mb-8">
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">PROPRIEDADE:</span>
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="w-4 h-4 rounded-full border-2 border-slate-200 flex items-center justify-center group-hover:border-accent-primary transition-all">
                  <div className="w-2 h-2 rounded-full bg-accent-primary scale-0 transition-transform" />
                </div>
                <span className="text-[11px] font-bold text-text-secondary">Próprio</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group">
                <div className="w-4 h-4 rounded-full border-2 border-accent-primary flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-accent-primary scale-100 transition-transform" />
                </div>
                <span className="text-[11px] font-bold text-text-secondary">Locado</span>
                <input type="radio" name="propriedade" className="hidden" defaultChecked />
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-text-muted border-b border-slate-100">
                <span>EQUIPAMENTO</span>
                <div className="flex gap-12">
                  <span>QTD</span>
                  <span>AÇÃO</span>
                </div>
              </div>
              {assets.map(asset => (
                <div key={asset.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/50 border border-slate-100">
                  <span className="text-xs font-bold text-text-secondary">{asset.name} ({asset.type})</span>
                  <div className="flex items-center gap-12">
                    <span className="text-xs font-bold text-text-primary font-mono">{asset.qty.toString().padStart(2, '0')}</span>
                    <button className="text-red-400 hover:text-red-600 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        {/* GALERIA DE FOTOS */}
        <SectionCard icon={<ImageIcon size={18} />} title="GALERIA DE FOTOS (MÁX. 4)">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {photos.map(photo => (
              <div key={photo.id} className="space-y-4">
                <div 
                  onClick={() => document.getElementById(`photo-upload-${photo.id}`)?.click()}
                  className={cn(
                    "aspect-[4/3] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center gap-3 group transition-all cursor-pointer overflow-hidden relative",
                    photo.url ? "border-accent-primary bg-white" : "border-slate-200 bg-slate-50 hover:border-accent-primary hover:bg-white"
                  )}
                >
                  {photo.url ? (
                    <>
                      <img src={photo.url} alt={`Foto ${photo.id}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Camera className="text-white" size={32} />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-300 group-hover:text-accent-primary group-hover:scale-110 transition-all">
                        <ImageIcon size={24} />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 group-hover:text-accent-primary transition-colors">UPLOAD FOTO {photo.id}</span>
                    </>
                  )}
                  <input 
                    id={`photo-upload-${photo.id}`}
                    type="file" 
                    accept="image/*"
                    className="hidden" 
                    onChange={(e) => handlePhotoUpload(photo.id, e)}
                  />
                </div>
                <div className="relative">
                  <input 
                    type="text" 
                    value={photo.caption}
                    onChange={(e) => {
                      setPhotos(photos.map(p => p.id === photo.id ? { ...p, caption: e.target.value } : p));
                    }}
                    placeholder="Legenda da foto..." 
                    className="form-input text-[11px] h-10 italic" 
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-slate-200 p-4 z-50">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-[10px] text-text-muted font-medium">
            <Cloud className={cn("text-slate-400", isSaving && "animate-pulse text-accent-primary")} size={14} />
            {isSaving ? 'Salvando alterações...' : 'Última alteração salva agora'}
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleSaveDraft}
              disabled={isSaving}
              className="px-8 h-12 rounded-xl border border-slate-200 font-bold text-[11px] uppercase tracking-widest text-text-secondary hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              Salvar Rascunho
            </button>
            <button 
              onClick={handleFinalize}
              disabled={isSaving}
              className="px-10 h-12 rounded-xl bg-[#1e3a8a] text-white font-bold text-[11px] uppercase tracking-widest shadow-xl shadow-blue-900/20 flex items-center gap-3 hover:scale-105 transition-all disabled:opacity-50"
            >
              {isSaving ? <Clock className="animate-spin" size={16} /> : <CheckSquare size={16} />}
              Finalizar e Gerar Relatório
            </button>
          </div>
        </div>
      </div>

      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-[40px] p-12 text-center shadow-2xl scale-in-center animate-in zoom-in-95 duration-300 max-w-md mx-4">
            <div className="w-24 h-24 rounded-full bg-emerald-100 text-emerald-500 flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="font-display text-3xl text-text-primary uppercase tracking-wider mb-4">{editingRdo ? 'RDO Atualizado!' : 'Relatório Finalizado!'}</h2>
            <p className="text-text-secondary font-medium mb-8">O Diário de Obra foi registrado com sucesso e o relatório PDF está sendo gerado.</p>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 animate-[progress_2s_ease-in-out]" style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      )}

      <Modal 
        isOpen={isPromptOpen} 
        onClose={() => setIsPromptOpen(false)} 
        title="Adicionar Nova Função"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Nome da Função</label>
            <input 
              type="text" 
              value={newFunctionName}
              onChange={(e) => setNewFunctionName(e.target.value)}
              className="form-input" 
              placeholder="Ex: Armador, Carpinteiro..."
              autoFocus
            />
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsPromptOpen(false)}
              className="flex-1 h-12 rounded-xl border border-slate-200 font-bold text-[10px] uppercase tracking-wider text-slate-500 hover:bg-slate-50 transition-all"
            >
              Cancelar
            </button>
            <button 
              onClick={confirmAddHrFunction}
              className="flex-1 h-12 rounded-xl bg-accent-primary text-white font-bold text-[10px] uppercase tracking-wider shadow-lg shadow-accent-primary/20 hover:bg-accent-primary/90 transition-all"
            >
              Adicionar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function SectionCard({ icon, title, children, headerRight }: { icon: React.ReactNode, title: string, children: React.ReactNode, headerRight?: React.ReactNode }) {
  return (
    <div className="bg-white border border-slate-200 rounded-[32px] overflow-hidden shadow-sm">
      <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
        <div className="flex items-center gap-3">
          <div className="text-accent-primary">{icon}</div>
          <h2 className="text-xs font-bold tracking-[2px] uppercase text-text-primary">{title}</h2>
        </div>
        {headerRight}
      </div>
      <div className="p-8">
        {children}
      </div>
    </div>
  );
}

function WeatherStatDark({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 flex flex-col gap-3 group hover:bg-white/10 transition-all">
      <div className="w-10 h-10 rounded-xl bg-accent-primary/20 flex items-center justify-center text-accent-primary group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <div className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mb-1">{label}</div>
        <div className="text-xl font-display tracking-wider">{value}</div>
      </div>
    </div>
  );
}
