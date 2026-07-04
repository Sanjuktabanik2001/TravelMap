export interface DailyWeather {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  weatherCode: number;
  weatherLabel: string;
  weatherIcon: string;
  uvIndex?: number;
  windSpeed?: number;
  humidity?: number;
}

export interface WeatherForecast {
  lat: number;
  lng: number;
  timezone: string;
  days: DailyWeather[];
  fetchedAt: string;
}

export interface WeatherAlert {
  dayNumber: number;
  date: string;
  type: 'rain' | 'heat' | 'cold' | 'storm' | 'uv';
  message: string;
  severity: 'low' | 'medium' | 'high';
}
