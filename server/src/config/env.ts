import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),

  REDIS_URL: z.string().default('redis://localhost:6379'),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 chars'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 chars'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  OLLAMA_BASE_URL: z.string().default('http://localhost:11434'),
  OLLAMA_DEFAULT_MODEL: z.string().default('mistral'),
  OLLAMA_INTENT_MODEL: z.string().default('qwen3'),
  OLLAMA_VISION_MODEL: z.string().default('llava'),

  AMADEUS_API_KEY: z.string().optional(),
  AMADEUS_API_SECRET: z.string().optional(),
  AMADEUS_HOSTNAME: z.enum(['test', 'production']).default('test'),

  OPEN_METEO_BASE_URL: z.string().default('https://api.open-meteo.com/v1'),
  NOMINATIM_BASE_URL: z.string().default('https://nominatim.openstreetmap.org'),
  PHOTON_BASE_URL: z.string().default('https://photon.komoot.io'),
  OVERPASS_BASE_URL: z.string().default('https://overpass-api.de/api'),
  RAILYATRI_BASE_URL: z.string().default('https://www.railyatri.in'),
  CONFIRMTKT_BASE_URL: z.string().default('https://confirmtkt.com'),

  CACHE_TTL_GEOCODE: z.coerce.number().default(86400),
  CACHE_TTL_PLACES: z.coerce.number().default(1800),
  CACHE_TTL_WEATHER: z.coerce.number().default(3600),
  CACHE_TTL_PRICES: z.coerce.number().default(900),

  ENABLE_SCRAPING: z.string().transform((v) => v === 'true').default('false'),
  ENABLE_AI_MEMORY: z.string().transform((v) => v === 'true').default('true'),
  ENABLE_PRICE_COMPARISON: z.string().transform((v) => v === 'true').default('true'),

  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(900000),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  CHAT_RATE_LIMIT_MAX: z.coerce.number().default(20),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
