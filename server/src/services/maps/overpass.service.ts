import axios from 'axios';
import { env } from '../../config/env.js';
import { cache } from '../cache/redis.service.js';
import { buildOverpassQuery } from '../../utils/overpassBuilder.js';
import { coordsCacheKey } from '../../utils/coordsHash.js';
import type { Place } from '@roamwise/shared';

interface OverpassElement {
  type: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

export async function queryNearby(
  lat: number,
  lng: number,
  category: string,
  radiusMeters = 5000
): Promise<Place[]> {
  const cacheKey = `places:${category}:${coordsCacheKey(lat, lng)}:${radiusMeters}`;

  return cache.remember(cacheKey, env.CACHE_TTL_PLACES, async () => {
    const query = buildOverpassQuery(lat, lng, category, radiusMeters);

    const { data } = await axios.post<{ elements: OverpassElement[] }>(
      `${env.OVERPASS_BASE_URL}/interpreter`,
      query,
      {
        headers: { 'Content-Type': 'text/plain' },
        timeout: 30000,
      }
    );

    return data.elements
      .filter((el) => el.tags?.name)
      .map((el) => normalizeElement(el, category));
  });
}

function normalizeElement(el: OverpassElement, category: string): Place {
  const lat = el.lat ?? el.center?.lat ?? 0;
  const lng = el.lon ?? el.center?.lon ?? 0;
  const tags = el.tags ?? {};

  return {
    osmId: `${el.type}/${el.id}`,
    name: tags.name ?? 'Unknown',
    lat,
    lng,
    category: mapCategory(category, tags) as Place['category'],
    address: [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', ') || undefined,
    phone: tags.phone ?? tags['contact:phone'],
    website: tags.website ?? tags['contact:website'],
    openingHours: tags.opening_hours,
    cuisine: tags.cuisine,
    stars: tags.stars ? Number(tags.stars) : undefined,
    tags,
  };
}

function mapCategory(
  queryType: string,
  tags: Record<string, string>
): string {
  if (tags.tourism === 'hotel' || tags.tourism === 'hostel') return 'hotel';
  if (tags.amenity === 'restaurant') return 'restaurant';
  if (tags.amenity === 'cafe') return 'cafe';
  if (tags.amenity === 'place_of_worship') return 'temple';
  if (tags.tourism === 'museum') return 'museum';
  if (tags.tourism === 'attraction' || tags.tourism === 'viewpoint') return 'attraction';
  if (tags.historic) return 'hidden_gem';
  if (tags.amenity === 'atm' || tags.amenity === 'bank') return 'atm';
  if (tags.amenity === 'hospital') return 'hospital';
  return queryType;
}
