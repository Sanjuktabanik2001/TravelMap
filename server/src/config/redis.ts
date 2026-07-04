import Redis from 'ioredis';
import { env } from './env.js';

let client: Redis | null = null;

export function getRedisClient(): Redis {
  if (!client) {
    client = new Redis(env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 3,
      retryStrategy: (times) => (times > 5 ? null : Math.min(times * 200, 2000)),
    });

    client.on('error', (err) => console.error('Redis error:', err.message));
    client.on('connect', () => console.log('✅ Redis connected'));
    client.on('reconnecting', () => console.log('⚡ Redis reconnecting...'));
  }
  return client;
}

export async function connectRedis(): Promise<void> {
  try {
    await getRedisClient().connect();
  } catch (err) {
    console.warn('⚠️  Redis unavailable — caching disabled:', (err as Error).message);
  }
}
