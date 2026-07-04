import axios from 'axios';
import { env } from '../../config/env.js';
import { cache } from '../cache/redis.service.js';

interface NominatimResult {
  lat: string;
  lon: string;
  display_name: string;
  type?: string;
  address?: {
    country?: string;
    state?: string;
    city?: string;
  };
}

export async function geocode(query: string): Promise<{ lat: number; lng: number; displayName: string } | null> {
  const key = `geo:nominatim:${query.toLowerCase().replace(/\s+/g, '+')}`;

  return cache.remember(key, env.CACHE_TTL_GEOCODE, async () => {
    const { data } = await axios.get<NominatimResult[]>(
      `${env.NOMINATIM_BASE_URL}/search`,
      {
        params: { q: query, format: 'json', limit: 1, countrycodes: 'in', 'accept-language': 'en' },
        headers: { 'User-Agent': 'RoamWise/1.0 (travel-planner-app)' },
        timeout: 10000,
      }
    );

    if (!data.length) return null;
    return {
      lat: parseFloat(data[0].lat),
      lng: parseFloat(data[0].lon),
      displayName: data[0].display_name,
    };
  });
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const { data } = await axios.get<{ display_name: string }>(
    `${env.NOMINATIM_BASE_URL}/reverse`,
    {
      params: { lat, lon: lng, format: 'json' },
      headers: { 'User-Agent': 'RoamWise/1.0 (travel-planner-app)' },
      timeout: 10000,
    }
  );
  return data.display_name;
}
