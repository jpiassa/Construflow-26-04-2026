import React, { useState } from 'react';
import { X, Save, User, Briefcase, Phone, CreditCard, Calendar } from 'lucide-react';
import { Colaborador } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';
import { maskCPF, maskPhone, maskDate } from '@/src/lib/masks';

interface ColaboradorFormProps {
  onClose: () => void;
  onSave: (data: Partial<Colaborador>) => void;
  empresaDefault?: string;
}

export function ColaboradorForm({ onClose, onSave, empresaDefault }: ColaboradorFormProps) {
  const [formData, setFormData] = useState<Partial<Colaborador>>({
    nome: '',
    cargo: '',
    codigo: '',
    cpf: '',
    telefone: '',
    dataNascimento: '',
    status: 'Ativo',
    empresa: empresaDefault || '',
  });

  const handleInputChange = (field: keyof Colaborador, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-[32px] shadow-2xl w-full max-w-lg overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-500">
              <User size={20} />
            </div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">Novo Colaborador</h2>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Cadastro rápido de profissional</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto max-h-[70vh] custom-scrollbar">
          <form id="colaborador-form" onSubmit={handleSubmit} className="space-y-6">
            {/* Nome */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Nome Completo</label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" size={16} />
                <input 
                  type="text"
                  required
                  value={formData.nome}
                  onChange={(e) => handleInputChange('nome', e.target.value)}
                  placeholder="Ex: João Silva"
                  className="w-full pl-12 pr-4 h-12 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/20 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Cargo */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Cargo / Função</label>
                <div className="relative group">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" size={16} />
                  <input 
                    type="text"
                    required
                    value={formData.cargo}
                    onChange={(e) => handleInputChange('cargo', e.target.value)}
                    placeholder="Ex: Engenheiro"
                    className="w-full pl-12 pr-4 h-12 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Registro/Código */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Registro (CREA/CAU)</label>
                <div className="relative group">
                  <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" size={16} />
                  <input 
                    type="text"
                    value={formData.codigo}
                    onChange={(e) => handleInputChange('codigo', e.target.value)}
                    placeholder="Ex: 123456"
                    className="w-full pl-12 pr-4 h-12 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/20 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* CPF */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">CPF</label>
                <div className="relative group">
                  <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" size={16} />
                  <input 
                    type="text"
                    value={formData.cpf}
                    onChange={(e) => handleInputChange('cpf', maskCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full pl-12 pr-4 h-12 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/20 transition-all"
                  />
                </div>
              </div>

              {/* Telefone */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Telefone</label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" size={16} />
                  <input 
                    type="text"
                    value={formData.telefone}
                    onChange={(e) => handleInputChange('telefone', maskPhone(e.target.value))}
                    placeholder="(00) 00000-0000"
                    className="w-full pl-12 pr-4 h-12 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/20 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Data Nascimento */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 ml-1">Data de Nascimento</label>
              <div className="relative group">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors" size={16} />
                <input 
                  type="text"
                  value={formData.dataNascimento}
                  onChange={(e) => handleInputChange('dataNascimento', maskDate(e.target.value))}
                  placeholder="DD/MM/AAAA"
                  className="w-full pl-12 pr-4 h-12 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500/20 transition-all"
                />
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-4">
          <button 
            type="button" 
            onClick={onClose}
            className="px-8 h-12 rounded-2xl bg-white border border-slate-200 text-slate-600 font-bold text-[11px] uppercase tracking-wider hover:bg-slate-50 transition-all shadow-sm"
          >
            Cancelar
          </button>
          <button 
            form="colaborador-form"
            type="submit"
            className="px-10 h-12 rounded-2xl bg-amber-500 text-white font-bold text-[11px] uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:bg-amber-600 transition-all flex items-center gap-2"
          >
            <Save size={16} /> Cadastrar
          </button>
        </div>
      </motion.div>
    </div>
  );
}
