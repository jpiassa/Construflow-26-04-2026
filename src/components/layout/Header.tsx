import React, { useState, useRef } from 'react';
import { Bell, CloudSun, X, Check, Info, AlertTriangle, Search, ExternalLink, MessageSquare, Send, User, ArrowLeft } from 'lucide-react';
import { Page } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { WeatherData, fetchWeatherByCity, searchCities } from '@/src/services/weatherService';
import { useClickOutside } from '@/src/hooks/useClickOutside';

interface HeaderProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  weatherData: WeatherData | null;
  setWeatherData: (data: WeatherData) => void;
  notifications: any[];
  setNotifications: React.Dispatch<React.SetStateAction<any[]>>;
  breadcrumbExtra?: string | null;
  onBreadcrumbClick?: (page: any) => void;
}

export function Header({ 
  activePage, 
  setActivePage, 
  weatherData, 
  setWeatherData,
  notifications,
  setNotifications,
  breadcrumbExtra,
  onBreadcrumbClick
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedNotifId, setSelectedNotifId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showWeather, setShowWeather] = useState(false);
  const [isSearchingCity, setIsSearchingCity] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const notificationRef = useRef<HTMLDivElement>(null);
  const weatherRef = useRef<HTMLDivElement>(null);

  useClickOutside(notificationRef as React.RefObject<HTMLElement>, () => setShowNotifications(false));
  useClickOutside(weatherRef as React.RefObject<HTMLElement>, () => setShowWeather(false));

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.length >= 3) {
      const results = await searchCities(query);
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  };

  const handleSelectCity = async (city: any) => {
    setIsLoading(true);
    try {
      const data = await fetchWeatherByCity(`${city.name},${city.country}`);
      setWeatherData(data);
      setIsSearchingCity(false);
      setSearchQuery('');
      setSearchResults([]);
    } catch (error) {
      console.error('Error fetching weather:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: !n.isRead } : n));
  };

  const handleReply = (id: number) => {
    setSelectedNotifId(id);
    // Mark as read when replying
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const sendReply = () => {
    if (!replyText.trim()) return;
    setIsSending(true);
    // Simulate API call
    setTimeout(() => {
      setIsSending(false);
      setReplyText('');
      setSelectedNotifId(null);
      // In a real app, we would add this to a message history
    }, 1000);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const getPageLabel = (page: Page) => {
    switch (page) {
      case 'dashboard': return 'Início';
      case 'planejamento': return 'Planejamento';
      case 'obras': return 'Obras';
      case 'empresas': return 'Empresas';
      case 'colaboradores': return 'Colaboradores';
      case 'notificacoes': return 'Notificações';
      default: return page.charAt(0).toUpperCase() + page.slice(1);
    }
  };

  return (
    <header className="h-[72px] bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center px-8 gap-6 sticky top-0 z-50 shadow-sm">
      <div className="flex-1 flex items-center gap-4">
        <div className="hidden md:flex items-center gap-2 text-[10px] uppercase tracking-[2px] font-bold">
          <span 
            onClick={() => onBreadcrumbClick ? onBreadcrumbClick('dashboard') : setActivePage('dashboard')}
            className="text-blue-300/80 hover:text-accent-primary cursor-pointer transition-colors"
          >
            Início
          </span>
          <span className="text-blue-200/50">/</span>
          <span 
            onClick={() => onBreadcrumbClick ? onBreadcrumbClick(activePage) : setActivePage(activePage)}
            className="text-accent-primary cursor-pointer hover:underline transition-colors"
          >
            {getPageLabel(activePage)}
          </span>
          {breadcrumbExtra && (
            <>
              <span className="text-blue-200/50">/</span>
              <span className="text-accent-primary">
                {breadcrumbExtra}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden lg:flex flex-col items-end mr-2">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status do Sistema</div>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold text-emerald-600">Operacional</span>
          </div>
        </div>

        <div className="h-8 w-[1px] bg-slate-100 mx-2 hidden lg:block" />

        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowWeather(false);
            }}
            title="Notificações"
            className={cn(
              "w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer transition-all relative shadow-sm hover:shadow-md group",
              showNotifications ? "bg-accent-primary border-accent-primary text-white" : "bg-slate-50 border-slate-100 text-slate-500 hover:bg-white hover:border-accent-primary/30 hover:text-accent-primary"
            )}
          >
            <Bell size={18} className={cn("transition-transform", !showNotifications && "group-hover:rotate-12")} />
            {unreadCount > 0 && !showNotifications && (
              <div className="absolute top-2.5 right-2.5 w-2 h-2 bg-accent-primary rounded-full border-2 border-white" />
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-[60]"
              >
                <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-800">Notificações</h3>
                    {unreadCount > 0 && (
                      <span className="bg-accent-primary text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <button onClick={() => {
                    setShowNotifications(false);
                    setSelectedNotifId(null);
                  }} title="Fechar" className="text-slate-400 hover:text-slate-600">
                    <X size={14} />
                  </button>
                </div>
                
                <div className="max-h-[400px] overflow-y-auto scrollbar-thin">
                  <AnimatePresence mode="wait">
                    {selectedNotifId ? (
                      <motion.div 
                        key="reply-view"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="p-4"
                      >
                        <button 
                          onClick={() => setSelectedNotifId(null)}
                          title="Voltar"
                          className="text-[10px] font-bold text-slate-400 hover:text-accent-primary uppercase tracking-widest mb-4 flex items-center gap-1"
                        >
                          <ArrowLeft size={12} /> Voltar
                        </button>
                        
                        {notifications.find(n => n.id === selectedNotifId) && (
                          <div className="space-y-4">
                            <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                              <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 rounded-full bg-accent-primary/10 flex items-center justify-center text-accent-primary">
                                  <User size={12} />
                                </div>
                                <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">
                                  {notifications.find(n => n.id === selectedNotifId)?.sender}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-600 leading-relaxed italic">
                                "{notifications.find(n => n.id === selectedNotifId)?.description}"
                              </p>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Sua Resposta</label>
                              <textarea 
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                placeholder="Digite sua mensagem..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-[11px] focus:outline-none focus:border-accent-primary transition-all min-h-[80px] resize-none"
                              />
                              <button 
                                onClick={sendReply}
                                disabled={isSending || !replyText.trim()}
                                title="Enviar Resposta"
                                className="w-full py-2.5 rounded-xl bg-accent-primary text-white text-[10px] font-black uppercase tracking-widest hover:bg-accent-secondary transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-accent-primary/20"
                              >
                                {isSending ? (
                                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                  <>
                                    <Send size={12} /> Enviar Resposta
                                  </>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="list-view"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        {notifications.map((notif) => (
                          <div 
                            key={notif.id} 
                            className={cn(
                              "p-4 border-b border-slate-50 hover:bg-slate-50 transition-all cursor-pointer group relative",
                              !notif.isRead && "bg-accent-primary/[0.02]"
                            )}
                          >
                            <div className="flex gap-3">
                              <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm",
                                notif.type === 'info' ? "bg-blue-50 text-blue-600" :
                                notif.type === 'warning' ? "bg-amber-50 text-amber-600" :
                                "bg-emerald-50 text-emerald-600"
                              )}>
                                {notif.type === 'info' ? <Info size={14} /> :
                                 notif.type === 'warning' ? <AlertTriangle size={14} /> :
                                 <Check size={14} />}
                              </div>
                              <div className="flex-1">
                                <div className="flex justify-between items-start">
                                  <div className="text-[11px] font-black text-slate-800 group-hover:text-accent-primary transition-colors uppercase tracking-tight">
                                    {notif.title}
                                  </div>
                                  {!notif.isRead && (
                                    <div className="w-2 h-2 bg-accent-primary rounded-full" />
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500 mt-1 leading-relaxed line-clamp-2">{notif.description}</div>
                                <div className="flex items-center justify-between mt-3">
                                  <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{notif.time}</div>
                                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleRead(notif.id);
                                      }}
                                      className="p-1.5 hover:bg-white rounded-lg text-slate-400 hover:text-accent-primary transition-colors shadow-sm"
                                      title={notif.isRead ? "Marcar como não lida" : "Marcar como lida"}
                                    >
                                      <Check size={12} />
                                    </button>
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleReply(notif.id);
                                      }}
                                      className="p-1.5 hover:bg-white rounded-lg text-slate-400 hover:text-accent-primary transition-colors shadow-sm"
                                      title="Responder"
                                    >
                                      <MessageSquare size={12} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="p-3 bg-slate-50 text-center border-t border-slate-100">
                  <button 
                    onClick={() => {
                      setActivePage('notificacoes');
                      setShowNotifications(false);
                    }}
                    className="text-[10px] font-black text-accent-primary hover:underline uppercase tracking-[0.2em]"
                  >
                    Ver Todas
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="relative" ref={weatherRef}>
          <button 
            onClick={() => {
              setShowWeather(!showWeather);
              setShowNotifications(false);
            }}
            title="Clima"
            className={cn(
              "w-10 h-10 rounded-xl border flex items-center justify-center cursor-pointer transition-all shadow-sm hover:shadow-md group",
              showWeather ? "bg-accent-primary border-accent-primary text-white" : "bg-slate-50 border-slate-100 text-slate-500 hover:bg-white hover:border-accent-primary/30 hover:text-accent-primary"
            )}
          >
            <CloudSun size={18} className={cn("transition-transform", !showWeather && "group-hover:scale-110")} />
          </button>

          <AnimatePresence>
            {showWeather && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ type: "spring", damping: 20, stiffness: 300 }}
                className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-[60]"
              >
                <div className="p-6 text-center bg-gradient-to-br from-blue-500 to-cyan-400 text-white relative group">
                  <button 
                    onClick={() => setIsSearchingCity(!isSearchingCity)}
                    className="absolute top-4 right-4 p-1.5 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                  >
                    {isSearchingCity ? <X size={14} /> : <Search size={14} />}
                  </button>
                  
                  {weatherData ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      key={weatherData.name}
                    >
                      <motion.img 
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        src={`https://openweathermap.org/img/wn/${weatherData.icon}@2x.png`} 
                        alt={weatherData.description}
                        className="mx-auto w-16 h-16 drop-shadow-lg"
                        referrerPolicy="no-referrer"
                      />
                      <motion.div 
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-3xl font-display font-bold"
                      >
                        {weatherData.temp}°C
                      </motion.div>
                      <motion.div 
                        initial={{ y: 10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-[11px] font-bold uppercase tracking-widest opacity-80"
                      >
                        {weatherData.description} • {weatherData.name}
                      </motion.div>
                    </motion.div>
                  ) : (
                    <div className="py-8 text-[11px] font-bold uppercase tracking-widest opacity-80 animate-pulse">
                      Carregando clima...
                    </div>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  {isSearchingCity ? (
                    <motion.div 
                      key="search"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-4 bg-slate-50 border-b border-slate-100"
                    >
                      <div className="relative mb-3">
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={handleSearch}
                          placeholder="Pesquisar cidade..."
                          className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-accent-primary transition-all shadow-sm"
                          autoFocus
                        />
                        <Search size={14} className="absolute right-3 top-2.5 text-slate-400" />
                      </div>
                      
                      <div className="space-y-1 max-h-40 overflow-y-auto scrollbar-thin pr-1">
                        {isLoading ? (
                          <div className="text-center py-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest animate-pulse">Buscando...</div>
                        ) : searchResults.length > 0 ? (
                          searchResults.map((city, idx) => (
                            <motion.button
                              key={`${city.lat}-${city.lon}-${idx}`}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              onClick={() => handleSelectCity(city)}
                              className="w-full text-left px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest text-slate-600 hover:bg-slate-200 transition-colors flex items-center justify-between group"
                            >
                              <span>{city.name}, {city.state || city.country}</span>
                              <Check size={12} className="opacity-0 group-hover:opacity-100 text-accent-primary transition-opacity" />
                            </motion.button>
                          ))
                        ) : searchQuery.length >= 3 ? (
                          <div className="text-center py-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">Nenhuma cidade encontrada</div>
                        ) : (
                          <div className="text-center py-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">Digite ao menos 3 letras</div>
                        )}
                      </div>
                    </motion.div>
                  ) : weatherData && (
                    <motion.div 
                      key="stats"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-4 flex justify-between items-center bg-white"
                    >
                      {[
                        { label: "Umidade", value: `${weatherData.humidity}%` },
                        { label: "Vento", value: `${weatherData.wind} km/h` },
                        { label: "Sensação", value: `${weatherData.feelsLike}°C` }
                      ].map((stat, idx) => (
                        <React.Fragment key={idx}>
                          <motion.div 
                            initial={{ y: 10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 + (idx * 0.1) }}
                            className="text-center"
                          >
                            <div className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">{stat.label}</div>
                            <div className="text-xs font-bold text-slate-800">{stat.value}</div>
                          </motion.div>
                          {idx < 2 && <div className="w-[1px] h-8 bg-slate-100" />}
                        </React.Fragment>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="p-3 bg-slate-50 border-t border-slate-100">
                  <button 
                    onClick={() => {
                      setActivePage('clima');
                      setShowWeather(false);
                    }}
                    title="Ver Detalhes Completos"
                    className="w-full flex items-center justify-center gap-2 py-2 text-[10px] font-black uppercase tracking-widest text-accent-primary hover:bg-accent-primary/5 rounded-xl transition-all"
                  >
                    <ExternalLink size={14} /> Ver Detalhes Completos
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
