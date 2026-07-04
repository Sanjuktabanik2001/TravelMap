import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { chatRateLimit } from '../middleware/rateLimit.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { chatHandler } from '../controllers/chat.controller.js';

const router = Router();

router.post('/', asyncHandler(authMiddleware), chatRateLimit, chatHandler);

export default router;
