import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { checkOllamaHealth } from './services/ai/ollama.service.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { defaultRateLimit } from './middleware/rateLimit.middleware.js';

import authRoutes from './routes/auth.routes.js';
import tripRoutes from './routes/trip.routes.js';
import itineraryRoutes from './routes/itinerary.routes.js';
import chatRoutes from './routes/chat.routes.js';
import placesRoutes from './routes/places.routes.js';
import pricesRoutes from './routes/prices.routes.js';
import weatherRoutes from './routes/weather.routes.js';
import userRoutes from './routes/user.routes.js';
import expenseRoutes from './routes/expense.routes.js';

async function bootstrap() {
  await connectDB();
  await connectRedis();

  const ollamaUp = await checkOllamaHealth();
  if (!ollamaUp) {
    console.warn('⚠️  Ollama not reachable at', env.OLLAMA_BASE_URL);
    console.warn('   Install from https://ollama.com/download and run: ollama serve');
    console.warn('   AI chat features will be unavailable until Ollama is running.');
  } else {
    console.log('✅ Ollama connected at', env.OLLAMA_BASE_URL);
  }

  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(defaultRateLimit);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', env: env.NODE_ENV, ollama: ollamaUp });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/trips', tripRoutes);
  app.use('/api/trips', itineraryRoutes);
  app.use('/api/trips', expenseRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/places', placesRoutes);
  app.use('/api/prices', pricesRoutes);
  app.use('/api/weather', weatherRoutes);
  app.use('/api/user', userRoutes);

  app.use(errorMiddleware);

  app.listen(env.PORT, () => {
    console.log(`🚀 RoamWise server running on http://localhost:${env.PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
