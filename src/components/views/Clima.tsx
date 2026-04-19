import React, { useState, useEffect } from 'react';
import { Wind, Droplets, Sun, Thermometer, MapPin, Calendar, ArrowLeft, Search, Check, ChevronDown, X, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WeatherData, fetchWeatherByCity, fetchForecastByCity, searchCities, ForecastDay } from '@/src/services/weatherService';
import { cn } from '@/src/lib/utils';

interface ClimaViewProps {
  setActivePage: (page: any) => void;
  weatherData: WeatherData | null;
  setWeatherData: (data: WeatherData) => void;
}

export function ClimaView({ setActivePage, weatherData, setWeatherData }: ClimaViewProps) {
  const [isChangingCity, setIsChangingCity] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);

  useEffect(() => {
    const getForecast = async () => {
      if (weatherData) {
        const data = await fetchForecastByCity(weatherData.name);
        setForecast(data);
      }
    };
    getForecast();
  }, [weatherData]);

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
      setIsChangingCity(false);
      setSearchQuery('');
      setSearchResults([]);
    } catch (error) {
      console.error('Error fetching weather:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!weatherData) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="rounded-full h-12 w-12 border-b-2 border-accent-primary mb-4" 
        />
        <p className="text-sm font-bold uppercase tracking-widest animate-pulse">Carregando dados climáticos...</p>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    }
  } as const;

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setActivePage('dashboard')}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-accent-primary transition-all shadow-sm hover:scale-110 active:scale-95"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-800">Monitoramento Climático</h1>
            <p className="text-sm text-slate-500">Informações detalhadas para planejamento de obras</p>
          </div>
        </div>

        <div className="relative">
          <button 
            onClick={() => setIsChangingCity(!isChangingCity)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-accent-primary/30 transition-all group hover:shadow-md"
          >
            <MapPin size={16} className="text-accent-primary" />
            <span className="text-sm font-bold text-slate-700">{weatherData.name}</span>
            <ChevronDown size={14} className={cn("text-slate-400 transition-transform duration-300", isChangingCity && "rotate-180")} />
          </button>

          <AnimatePresence>
            {isChangingCity && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ type: "spring", damping: 20, stiffness: 300 }}
                className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-[60] p-4"
              >
                <div className="relative mb-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearch}
                    placeholder="Pesquisar cidade..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-accent-primary transition-all"
                    autoFocus
                  />
                  <Search size={14} className="absolute right-3 top-2.5 text-slate-400" />
                </div>

                <div className="space-y-1 max-h-60 overflow-y-auto scrollbar-thin">
                  {isLoading ? (
                    <div className="text-center py-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest animate-pulse">Buscando...</div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((city, idx) => (
                      <button
                        key={`${city.lat}-${city.lon}-${idx}`}
                        onClick={() => handleSelectCity(city)}
                        className="w-full text-left px-3 py-2 rounded-lg text-[11px] font-bold uppercase tracking-widest text-slate-600 hover:bg-slate-50 transition-colors flex items-center justify-between group"
                      >
                        <span>{city.name}, {city.state || city.country}</span>
                        <Check size={12} className="opacity-0 group-hover:opacity-100 text-accent-primary transition-opacity" />
                      </button>
                    ))
                  ) : searchQuery.length >= 3 ? (
                    <div className="text-center py-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest">Nenhuma cidade encontrada</div>
                  ) : (
                    <div className="text-center py-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">Digite ao menos 3 letras</div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Card */}
        <motion.div 
          variants={itemVariants}
          key={weatherData.name}
          className="lg:col-span-2 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-[32px] p-8 text-white shadow-xl relative overflow-hidden group"
        >
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="relative z-10"
          >
            <div className="flex justify-between items-start">
              <div>
                <div className="text-lg font-bold opacity-80">Hoje, {new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</div>
                <motion.div 
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="text-6xl font-display font-bold mt-2"
                >
                  {weatherData.temp}°C
                </motion.div>
                <div className="text-xl font-bold mt-1 capitalize">{weatherData.description}</div>
              </div>
              <motion.img 
                initial={{ scale: 0.5, opacity: 0, rotate: -20 }}
                animate={{ scale: 1, opacity: 0.8, rotate: 0 }}
                transition={{ type: "spring", damping: 12 }}
                src={`https://openweathermap.org/img/wn/${weatherData.icon}@4x.png`} 
                alt={weatherData.description}
                className="w-32 h-32 group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-12">
              {[
                { icon: <Wind size={14} />, label: "Vento", value: `${weatherData.wind} km/h` },
                { icon: <Droplets size={14} />, label: "Umidade", value: `${weatherData.humidity}%` },
                { icon: <Thermometer size={14} />, label: "Sensação", value: `${weatherData.feelsLike}°C` },
                { icon: <Calendar size={14} />, label: "Data", value: new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) }
              ].map((stat, idx) => (
                <motion.div 
                  key={idx}
                  whileHover={{ y: -5, backgroundColor: "rgba(255, 255, 255, 0.15)" }}
                  className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 transition-colors"
                >
                  <div className="flex items-center gap-2 opacity-80 text-[10px] uppercase font-bold tracking-widest mb-2">
                    {stat.icon} {stat.label}
                  </div>
                  <div className="text-lg font-bold">{stat.value}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-3xl" 
          />
        </motion.div>

        {/* Forecast Card */}
        <motion.div 
          variants={itemVariants}
          className="bg-white rounded-[32px] p-8 border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-800">Próximos Dias</h3>
            <Calendar size={16} className="text-slate-400" />
          </div>
          <div className="space-y-4">
            {forecast.length > 0 ? (
              forecast.map((item, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + (idx * 0.1) }}
                  whileHover={{ x: 5, backgroundColor: "rgba(248, 250, 252, 1)" }}
                  className="flex items-center justify-between p-3 rounded-2xl transition-colors group cursor-default"
                >
                  <div className="text-sm font-bold text-slate-600 w-12">{item.day}</div>
                  <div className="flex-1 flex justify-center">
                    <img 
                      src={`https://openweathermap.org/img/wn/${item.icon}.png`} 
                      alt={item.description}
                      className="w-10 h-10 group-hover:scale-125 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="text-sm font-black text-slate-800">{item.temp}°</div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs font-bold uppercase tracking-widest">Carregando previsão...</div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recommendations */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-emerald-50 border border-emerald-100 rounded-[24px] p-6 shadow-sm"
        >
          <h4 className="text-emerald-800 font-bold mb-2 flex items-center gap-2">
            <Sun size={18} /> Recomendações de Obra
          </h4>
          <p className="text-emerald-700 text-sm leading-relaxed">
            Condições ideais para concretagem e pintura externa. Baixa probabilidade de chuva nas próximas 48 horas.
          </p>
        </motion.div>
        <motion.div 
          whileHover={{ y: -5 }}
          className="bg-amber-50 border border-amber-100 rounded-[24px] p-6 shadow-sm"
        >
          <h4 className="text-amber-800 font-bold mb-2 flex items-center gap-2">
            <Wind size={18} /> Alerta de Segurança
          </h4>
          <p className="text-amber-700 text-sm leading-relaxed">
            Ventos moderados previstos para o período da tarde. Reforçar sinalização e verificar estabilidade de andaimes.
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
