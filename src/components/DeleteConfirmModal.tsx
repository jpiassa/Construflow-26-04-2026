import React from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

export function DeleteConfirmModal({ isOpen, onClose, onConfirm, title, message }: DeleteConfirmModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden flex flex-col"
          >
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                  <AlertTriangle size={20} />
                </div>
                <h2 className="font-display text-xl tracking-wider text-slate-800 uppercase font-black">
                  {title}
                </h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
                <X size={20} />
              </button>
            </div>

            <div className="p-8">
              <p className="text-slate-600 text-sm leading-relaxed">
                {message}
              </p>
              <div className="mt-4 p-4 bg-red-50 rounded-2xl border border-red-100">
                <p className="text-red-700 text-[10px] font-bold uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle size={14} /> Esta ação não pode ser desfeita.
                </p>
              </div>
            </div>

            <div className="px-8 py-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-4">
              <button 
                type="button" 
                onClick={onClose}
                className="px-8 h-12 rounded-2xl bg-white border border-slate-200 text-slate-600 font-bold text-[11px] uppercase tracking-wider hover:bg-slate-50 transition-all shadow-sm"
              >
                Cancelar
              </button>
              <button 
                onClick={() => { onConfirm(); onClose(); }}
                className="px-10 h-12 rounded-2xl bg-red-600 text-white font-bold text-[11px] uppercase tracking-wider shadow-lg shadow-red-600/20 hover:bg-red-700 transition-all flex items-center gap-2"
              >
                <Trash2 size={16} /> Confirmar Exclusão
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
