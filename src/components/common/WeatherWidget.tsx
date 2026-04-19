import React, { useState, useEffect } from 'react';
import { Cloud, Droplets, Wind, CloudRain, Sun, CloudLightning } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface WeatherData {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  rainProb: number;
  precipitation: number;
  description: string;
  icon: string;
  visibility: number;
  sunrise: string;
  sunset: string;
  pressure: number;
}

export function WeatherWidget({ city = 'Maringá', variant = 'card' }: { city?: string, variant?: 'card' | 'header' }) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWeather = async () => {
      const apiKey = (import.meta as any).env.VITE_OPENWEATHER_API_KEY;
      if (!apiKey) {
        // Fallback mock data if no API key
        setWeather({
          temp: 24,
          feelsLike: 26,
          humidity: 65,
          windSpeed: 12,
          rainProb: 15,
          precipitation: 2.5,
          description: 'Céu limpo',
          icon: '01d',
          visibility: 10,
          sunrise: '06:15',
          sunset: '18:30',
          pressure: 1012,
        });
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&lang=pt_br&appid=${apiKey}`
        );
        if (!response.ok) throw new Error('Falha ao carregar clima');
        const data = await response.json();
        
        const formatTime = (timestamp: number) => {
          const date = new Date(timestamp * 1000);
          return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        };

        setWeather({
          temp: Math.round(data.main.temp),
          feelsLike: Math.round(data.main.feels_like),
          humidity: data.main.humidity,
          windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
          rainProb: data.pop ? Math.round(data.pop * 100) : (data.rain ? 100 : 0),
          precipitation: data.rain ? (data.rain['1h'] || data.rain['3h'] || 0) : 0,
          description: data.weather[0].description,
          icon: data.weather[0].icon,
          visibility: Math.round(data.visibility / 1000), // Convert m to km
          sunrise: formatTime(data.sys.sunrise),
          sunset: formatTime(data.sys.sunset),
          pressure: data.main.pressure,
        });
      } catch (err) {
        setError('Erro ao carregar clima');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [city]);

  if (loading) {
    if (variant === 'header') return <div className="h-16 w-full max-w-5xl bg-slate-50 rounded-xl animate-pulse mx-auto" />;
    return <div className="h-32 bg-white border border-slate-200 rounded-2xl animate-pulse" />;
  }
  if (error || !weather) return null;

  const WeatherIcon = ({ size = 32 }: { size?: number }) => {
    const icon = weather.icon;
    if (icon.includes('01')) return <Sun className="text-amber-400" size={size} />;
    if (icon.includes('02') || icon.includes('03') || icon.includes('04')) return <Cloud className="text-slate-400" size={size} />;
    if (icon.includes('09') || icon.includes('10')) return <CloudRain className="text-blue-400" size={size} />;
    if (icon.includes('11')) return <CloudLightning className="text-indigo-400" size={size} />;
    return <Cloud className="text-slate-400" size={size} />;
  };

  if (variant === 'header') {
    return (
      <div className="flex items-center justify-between gap-4 md:gap-8 px-8 py-3 bg-white border border-slate-200 rounded-[32px] shadow-sm w-full max-w-5xl mx-auto">
        <div className="flex items-center gap-4 shrink-0">
          <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner">
            <WeatherIcon size={28} />
          </div>
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-display text-text-primary leading-none">{weather.temp}°C</span>
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-tighter">Sensação {weather.feelsLike}°</span>
            </div>
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">{weather.description}</span>
          </div>
        </div>
        
        <div className="h-10 w-px bg-slate-100 hidden sm:block" />

        <div className="flex-1 flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
          <HeaderStat icon={<Droplets size={14} />} label="Umidade" value={`${weather.humidity}%`} />
          <HeaderStat icon={<Wind size={14} />} label="Vento" value={`${weather.windSpeed}km/h`} />
          <HeaderStat icon={<CloudRain size={14} />} label="Chuva" value={`${weather.rainProb}%`} />
          <HeaderStat icon={<CloudRain size={14} />} label="Precip." value={`${weather.precipitation}mm`} />
          <HeaderStat icon={<Sun size={14} />} label="Visib." value={`${weather.visibility}km`} />
          <HeaderStat icon={<Wind size={14} />} label="Pressão" value={`${weather.pressure}hPa`} />
          
          <div className="h-10 w-px bg-slate-100 hidden lg:block" />
          
          <div className="hidden lg:flex items-center gap-6">
            <HeaderStat icon={<Sun size={14} />} label="Nascer" value={weather.sunrise} />
            <HeaderStat icon={<Sun size={14} />} label="Ocaso" value={weather.sunset} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between group hover:border-accent-primary/40 transition-all">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:scale-110 transition-transform">
          <WeatherIcon />
        </div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-text-muted mb-0.5">Previsão do Tempo · {city}</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-display text-text-primary">{weather.temp}°C</span>
            <span className="text-xs font-bold text-text-secondary capitalize">{weather.description}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <WeatherStat icon={<Droplets size={14} />} label="Umidade" value={`${weather.humidity}%`} />
        <WeatherStat icon={<CloudRain size={14} />} label="Chuva" value={`${weather.rainProb}%`} />
        <WeatherStat icon={<Wind size={14} />} label="Vento" value={`${weather.windSpeed} km/h`} />
        <WeatherStat icon={<CloudRain size={14} />} label="Precip." value={`${weather.precipitation}mm`} />
      </div>
    </div>
  );
}

function HeaderStat({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-widest text-text-muted mb-0.5">
        <span className="text-accent-primary">{icon}</span>
        {label}
      </div>
      <div className="text-[11px] font-bold text-text-primary">{value}</div>
    </div>
  );
}

function WeatherStat({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-text-muted">
        <span className="text-accent-primary">{icon}</span>
        {label}
      </div>
      <div className="text-xs font-bold text-text-primary">{value}</div>
    </div>
  );
}
