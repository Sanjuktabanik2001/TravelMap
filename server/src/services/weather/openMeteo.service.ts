import axios from 'axios';
import { env } from '../../config/env.js';
import { cache } from '../cache/redis.service.js';
import { coordsCacheKey } from '../../utils/coordsHash.js';
import { WMO_WEATHER_CODES } from '../../config/constants.js';
import type { DailyWeather, WeatherForecast } from '@roamwise/shared';

interface OpenMeteoResponse {
  timezone: string;
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    weathercode: number[];
    windspeed_10m_max?: number[];
    uv_index_max?: number[];
  };
}

export async function getForecast(
  lat: number,
  lng: number,
  days = 7
): Promise<WeatherForecast> {
  const cacheKey = `weather:${coordsCacheKey(lat, lng)}:${days}`;

  return cache.remember(cacheKey, env.CACHE_TTL_WEATHER, async () => {
    const { data } = await axios.get<OpenMeteoResponse>(
      `${env.OPEN_METEO_BASE_URL}/forecast`,
      {
        params: {
          latitude: lat,
          longitude: lng,
          daily: [
            'temperature_2m_max',
            'temperature_2m_min',
            'precipitation_sum',
            'weathercode',
            'windspeed_10m_max',
            'uv_index_max',
          ].join(','),
          timezone: 'Asia/Kolkata',
          forecast_days: Math.min(days, 14),
        },
        timeout: 10000,
      }
    );

    const d = data.daily;
    const dailyWeather: DailyWeather[] = d.time.map((date, i) => {
      const code = d.weathercode[i] ?? 0;
      const wmo = WMO_WEATHER_CODES[code] ?? { label: 'Unknown', icon: '🌡️' };
      return {
        date,
        tempMax: Math.round(d.temperature_2m_max[i] ?? 0),
        tempMin: Math.round(d.temperature_2m_min[i] ?? 0),
        precipitation: Math.round((d.precipitation_sum[i] ?? 0) * 10) / 10,
        weatherCode: code,
        weatherLabel: wmo.label,
        weatherIcon: wmo.icon,
        windSpeed: d.windspeed_10m_max?.[i],
        uvIndex: d.uv_index_max?.[i],
      };
    });

    return {
      lat,
      lng,
      timezone: data.timezone,
      days: dailyWeather,
      fetchedAt: new Date().toISOString(),
    };
  });
}
