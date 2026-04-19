import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Check, 
  Info, 
  AlertTriangle, 
  MessageSquare, 
  Send, 
  User, 
  Search, 
  Filter,
  Trash2,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface NotificacoesViewProps {
  notifications: any[];
  setNotifications: React.Dispatch<React.SetStateAction<any[]>>;
}

export function NotificacoesView({ notifications, setNotifications }: NotificacoesViewProps) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const filteredNotifications = notifications.filter(n => {
    const matchesFilter = filter === 'all' || (filter === 'unread' ? !n.isRead : n.isRead);
    const matchesSearch = n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         n.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         n.sender.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleToggleRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: !n.isRead } : n));
  };

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleDelete = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleReply = (id: number) => {
    setSelectedId(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const sendReply = () => {
    if (!replyText.trim()) return;
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setReplyText('');
      // In a real app, we'd save this
      setSelectedId(null);
    }, 1000);
  };

  const selectedNotif = notifications.find(n => n.id === selectedId);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 tracking-tight">Central de Notificações</h1>
          <p className="text-slate-500 text-sm mt-1">Gerencie seus alertas, avisos e mensagens do sistema.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleMarkAllRead}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 hover:border-accent-primary/30 hover:text-accent-primary transition-all flex items-center gap-2 shadow-sm"
          >
            <CheckCircle2 size={14} /> Marcar todas como lidas
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar / Filters */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pesquisar</label>
              <div className="relative">
                <input 
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Título, descrição ou remetente..."
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-accent-primary transition-all pr-10"
                />
                <Search size={14} className="absolute right-3 top-3 text-slate-400" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Filtrar por Status</label>
              <div className="flex flex-col gap-2">
                {[
                  { id: 'all', label: 'Todas as Notificações', icon: Bell },
                  { id: 'unread', label: 'Não Lidas', icon: Clock },
                  { id: 'read', label: 'Lidas', icon: Check }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setFilter(item.id as any)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all",
                      filter === item.id 
                        ? "bg-accent-primary text-white shadow-lg shadow-accent-primary/20" 
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                    )}
                  >
                    <item.icon size={14} />
                    {item.label}
                    {item.id === 'unread' && notifications.filter(n => !n.isRead).length > 0 && (
                      <span className={cn(
                        "ml-auto px-2 py-0.5 rounded-full text-[9px]",
                        filter === 'unread' ? "bg-white/20 text-white" : "bg-accent-primary/10 text-accent-primary"
                      )}>
                        {notifications.filter(n => !n.isRead).length}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-8 space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredNotifications.length > 0 ? (
              filteredNotifications.map((notif, idx) => (
                <motion.div
                  layout
                  key={notif.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05 }}
                  className={cn(
                    "bg-white rounded-3xl p-6 shadow-sm border transition-all group relative",
                    notif.isRead ? "border-slate-100" : "border-accent-primary/20 bg-accent-primary/[0.01]",
                    selectedId === notif.id && "ring-2 ring-accent-primary/30"
                  )}
                >
                  <div className="flex gap-5">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm",
                      notif.type === 'info' ? "bg-blue-50 text-blue-600" :
                      notif.type === 'warning' ? "bg-amber-50 text-amber-600" :
                      "bg-emerald-50 text-emerald-600"
                    )}>
                      {notif.type === 'info' ? <Info size={20} /> :
                       notif.type === 'warning' ? <AlertTriangle size={20} /> :
                       <Check size={20} />}
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">{notif.title}</h3>
                            {!notif.isRead && (
                              <span className="px-2 py-0.5 bg-accent-primary text-white text-[8px] font-black uppercase tracking-widest rounded-full">Novo</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                              <User size={10} /> {notif.sender}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                              <Clock size={10} /> {notif.time}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => handleToggleRead(notif.id)}
                            className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-accent-primary transition-colors"
                            title={notif.isRead ? "Marcar como não lida" : "Marcar como lida"}
                          >
                            <CheckCircle2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(notif.id)}
                            className="p-2 hover:bg-red-50 rounded-xl text-slate-400 hover:text-red-500 transition-colors"
                            title="Excluir"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <p className="text-slate-600 text-sm mt-3 leading-relaxed">{notif.description}</p>

                      <div className="mt-6 flex items-center gap-4">
                        <button 
                          onClick={() => handleReply(notif.id)}
                          className={cn(
                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                            selectedId === notif.id 
                              ? "bg-accent-primary text-white" 
                              : "bg-slate-50 text-slate-600 hover:bg-accent-primary/10 hover:text-accent-primary"
                          )}
                        >
                          <MessageSquare size={14} /> 
                          {selectedId === notif.id ? "Respondendo..." : "Responder"}
                        </button>
                      </div>

                      <AnimatePresence>
                        {selectedId === notif.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 overflow-hidden"
                          >
                            <div className="pt-4 border-t border-slate-100 space-y-3">
                              <textarea 
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Digite sua resposta..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:outline-none focus:border-accent-primary transition-all min-h-[100px] resize-none"
                              />
                              <div className="flex justify-end gap-3">
                                <button 
                                  onClick={() => setSelectedId(null)}
                                  className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600"
                                >
                                  Cancelar
                                </button>
                                <button 
                                  onClick={sendReply}
                                  disabled={isSending || !replyText.trim()}
                                  className="px-6 py-2 bg-accent-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-accent-secondary transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg shadow-accent-primary/20"
                                >
                                  {isSending ? (
                                    <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                  ) : (
                                    <>
                                      <Send size={14} /> Enviar
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-[40px] p-12 text-center border border-dashed border-slate-200"
              >
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                  <Bell size={40} />
                </div>
                <h3 className="text-lg font-display font-bold text-slate-800">Nenhuma notificação encontrada</h3>
                <p className="text-slate-500 text-sm mt-2">Tente ajustar seus filtros ou termos de pesquisa.</p>
                <button 
                  onClick={() => {
                    setFilter('all');
                    setSearchTerm('');
                  }}
                  className="mt-6 text-accent-primary font-bold text-sm hover:underline"
                >
                  Limpar todos os filtros
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
