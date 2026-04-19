const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

export interface WeatherData {
  name: string;
  temp: number;
  condition: string;
  humidity: number;
  wind: number;
  uv?: number; // UV is a separate API call in OpenWeather, but I'll mock it or omit if not available in free tier
  feelsLike: number;
  icon: string;
  description: string;
}

export interface ForecastDay {
  day: string;
  temp: number;
  icon: string;
  description: string;
}

export const fetchWeatherByCity = async (city: string): Promise<WeatherData> => {
  if (!API_KEY) {
    // Return mock data if API key is missing to avoid errors in dev
    return {
      name: city,
      temp: 22,
      condition: 'Clear',
      description: 'Céu limpo (Simulado)',
      humidity: 50,
      wind: 10,
      feelsLike: 22,
      icon: '01d'
    };
  }

  try {
    const response = await fetch(`${BASE_URL}/weather?q=${city}&units=metric&lang=pt_br&appid=${API_KEY}`);
    if (!response.ok) {
      throw new Error('Cidade não encontrada ou erro na API.');
    }

    const data = await response.json();
    return {
      name: data.name,
      temp: Math.round(data.main.temp),
      condition: data.weather[0].main,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      wind: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
      feelsLike: Math.round(data.main.feels_like),
      icon: data.weather[0].icon,
    };
  } catch (error) {
    console.warn('Weather data unavailable (using fallback):', error instanceof Error ? error.message : error);
    // Fallback to mock data on network error
    return {
      name: city,
      temp: 22,
      condition: 'Clear',
      description: 'Céu limpo (Simulado)',
      humidity: 50,
      wind: 10,
      feelsLike: 22,
      icon: '01d'
    };
  }
};

export const fetchForecastByCity = async (city: string): Promise<ForecastDay[]> => {
  if (!API_KEY) {
    // Return mock forecast
    const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    return days.map((day, i) => ({
      day,
      temp: 20 + i,
      icon: '01d',
      description: 'Céu limpo'
    }));
  }

  try {
    const response = await fetch(`${BASE_URL}/forecast?q=${city}&units=metric&lang=pt_br&appid=${API_KEY}`);
    if (!response.ok) return [];

    const data = await response.json();
    
    // OpenWeather forecast gives data every 3 hours. We want one per day.
    const dailyForecast: ForecastDay[] = [];
    const seenDays = new Set();

    for (const item of data.list) {
      const date = new Date(item.dt * 1000);
      const dayName = date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
      
      if (!seenDays.has(dayName) && dailyForecast.length < 7) {
        seenDays.add(dayName);
        dailyForecast.push({
          day: dayName.charAt(0).toUpperCase() + dayName.slice(1),
          temp: Math.round(item.main.temp),
          icon: item.weather[0].icon,
          description: item.weather[0].description,
        });
      }
    }

    return dailyForecast;
  } catch (error) {
    console.warn('Forecast data unavailable:', error instanceof Error ? error.message : error);
    return [];
  }
};

export const searchCities = async (query: string) => {
  if (!API_KEY || query.length < 3) return [];

  const response = await fetch(`${GEO_URL}/direct?q=${query}&limit=5&appid=${API_KEY}`);
  if (!response.ok) return [];

  return await response.json();
};
