import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const defaultRateLimit = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

export const chatRateLimit = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.CHAT_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Chat rate limit exceeded, please wait before sending more messages.' },
  keyGenerator: (req) => req.user?.id ?? req.ip ?? 'unknown',
});
