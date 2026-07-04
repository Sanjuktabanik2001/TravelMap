import { cache } from '../cache/redis.service.js';
import { searchHotels as amadeusSearchHotels } from './adapters/amadeus.adapter.js';
import { env } from '../../config/env.js';
import type { HotelOption, PriceSearchResult } from '@roamwise/shared';

export async function aggregateHotels(
  cityCode: string,
  checkIn: string,
  checkOut: string,
  adults = 2,
  bustCache = false
): Promise<PriceSearchResult<HotelOption>> {
  const cacheKey = `prices:hotel:${cityCode}:${checkIn}:${checkOut}:${adults}`;

  if (bustCache) await cache.del(cacheKey);

  return cache.remember(cacheKey, env.CACHE_TTL_PRICES, async () => {
    const sources: string[] = [];
    const allResults: HotelOption[] = [];

    const settled = await Promise.allSettled([
      amadeusSearchHotels(cityCode, checkIn, checkOut, adults),
    ]);

    if (settled[0].status === 'fulfilled' && settled[0].value.length) {
      allResults.push(...settled[0].value);
      sources.push('amadeus');
    }

    allResults.sort((a, b) => a.pricePerNight - b.pricePerNight);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + env.CACHE_TTL_PRICES * 1000);

    const averagePrice =
      allResults.length > 0
        ? Math.round(allResults.reduce((s, h) => s + h.pricePerNight, 0) / allResults.length)
        : 0;

    return {
      results: allResults,
      cachedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      sources,
      cheapestSource: allResults[0]?.source,
      averagePrice,
    };
  });
}
