import React from 'react';
import { useAuth } from '@/src/contexts/AuthContext';
import { LogIn, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export function Login() {
  const { login, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-4 relative overflow-hidden">
      {/* Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent-primary/5 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent-primary/5 rounded-full blur-[120px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[40px] p-10 shadow-2xl border border-slate-100 relative z-10"
      >
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-20 h-20 bg-accent-primary/10 rounded-3xl flex items-center justify-center text-accent-primary mb-6 shadow-sm">
            <ShieldCheck size={40} />
          </div>
          <h1 className="text-3xl font-display font-bold text-text-primary tracking-tight mb-2">
            Evolution <span className="text-accent-primary">Empreendimentos</span>
          </h1>
          <p className="text-text-muted text-sm max-w-[280px]">
            Sistema de Gestão de Engenharia e Planejamento de Obras.
          </p>
        </div>

        <div className="space-y-6">
          <button
            onClick={login}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-accent-primary text-white rounded-2xl font-bold hover:bg-accent-primary/90 transition-all shadow-lg shadow-accent-primary/20 group"
          >
            <LogIn size={20} className="group-hover:translate-x-1 transition-transform" />
            Entrar com Google
          </button>
          
          <div className="text-center">
            <p className="text-[10px] font-black text-text-muted uppercase tracking-[0.2em]">
              Acesso Restrito a Colaboradores
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-50 flex flex-col items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Servidor Online</span>
          </div>
          <p className="text-[9px] text-slate-300 font-medium">© 2026 Evolution Empreendimentos. Todos os direitos reservados.</p>
        </div>
      </motion.div>
    </div>
  );
}
