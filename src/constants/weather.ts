export interface CityWeather {
  name: string;
  temp: string;
  condition: string;
  humidity: string;
  wind: string;
  uv: string;
  feelsLike: string;
}

export const CITIES: CityWeather[] = [
  { name: 'Curitiba', temp: '28°C', condition: 'Ensolarado', humidity: '45%', wind: '12 km/h', uv: 'Alto (7)', feelsLike: '30°C' },
  { name: 'São Paulo', temp: '26°C', condition: 'Nublado', humidity: '60%', wind: '15 km/h', uv: 'Moderado (5)', feelsLike: '27°C' },
  { name: 'Rio de Janeiro', temp: '32°C', condition: 'Céu Limpo', humidity: '55%', wind: '10 km/h', uv: 'Muito Alto (10)', feelsLike: '35°C' },
  { name: 'Belo Horizonte', temp: '27°C', condition: 'Parcialmente Nublado', humidity: '50%', wind: '8 km/h', uv: 'Alto (6)', feelsLike: '29°C' },
];
