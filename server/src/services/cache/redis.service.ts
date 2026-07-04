import { getRedisClient } from '../../config/redis.js';

export class CacheService {
  async get<T>(key: string): Promise<T | null> {
    try {
      const val = await getRedisClient().get(key);
      return val ? (JSON.parse(val) as T) : null;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    try {
      await getRedisClient().setex(key, ttlSeconds, JSON.stringify(value));
    } catch {
      // Cache write failures are non-fatal
    }
  }

  async del(key: string): Promise<void> {
    try {
      await getRedisClient().del(key);
    } catch {
      // ignore
    }
  }

  async remember<T>(key: string, ttlSeconds: number, fn: () => Promise<T>): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) return cached;
    const fresh = await fn();
    await this.set(key, fresh, ttlSeconds);
    return fresh;
  }
}

export const cache = new CacheService();
