import { cache } from '../cache/redis.service.js';
import { searchFlights as amadeusSearchFlights } from './adapters/amadeus.adapter.js';
import { env } from '../../config/env.js';
import type { FlightOption, PriceSearchResult } from '@roamwise/shared';

export async function aggregateFlights(
  from: string,
  to: string,
  date: string,
  adults = 1,
  bustCache = false
): Promise<PriceSearchResult<FlightOption>> {
  const cacheKey = `prices:flight:${from}:${to}:${date}:${adults}`;

  if (bustCache) await cache.del(cacheKey);

  return cache.remember(cacheKey, env.CACHE_TTL_PRICES, async () => {
    const sources: string[] = [];
    const allResults: FlightOption[] = [];

    const settled = await Promise.allSettled([
      amadeusSearchFlights(from, to, date, adults),
    ]);

    if (settled[0].status === 'fulfilled') {
      allResults.push(...settled[0].value);
      sources.push('amadeus');
    }

    allResults.sort((a, b) => a.price - b.price);

    const now = new Date();
    const expiresAt = new Date(now.getTime() + env.CACHE_TTL_PRICES * 1000);

    const averagePrice =
      allResults.length > 0
        ? Math.round(allResults.reduce((s, f) => s + f.price, 0) / allResults.length)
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
