import { cache } from '../cache/redis.service.js';
import { searchTrains as railyatriSearch } from './adapters/railyatri.adapter.js';
import { env } from '../../config/env.js';
import type { TrainOption, PriceSearchResult } from '@roamwise/shared';

export async function aggregateTrains(
  from: string,
  to: string,
  date: string,
  bustCache = false
): Promise<PriceSearchResult<TrainOption>> {
  const cacheKey = `prices:train:${from}:${to}:${date}`;

  if (bustCache) await cache.del(cacheKey);

  return cache.remember(cacheKey, env.CACHE_TTL_PRICES, async () => {
    const sources: string[] = [];
    const allResults: TrainOption[] = [];

    const settled = await Promise.allSettled([railyatriSearch(from, to, date)]);

    if (settled[0].status === 'fulfilled' && settled[0].value.length) {
      allResults.push(...settled[0].value);
      sources.push('railyatri');
    }

    allResults.sort((a, b) => (a.price.sleeper ?? 9999) - (b.price.sleeper ?? 9999));

    const now = new Date();
    const expiresAt = new Date(now.getTime() + env.CACHE_TTL_PRICES * 1000);

    return {
      results: allResults,
      cachedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      sources,
      cheapestSource: allResults[0]?.source,
    };
  });
}
