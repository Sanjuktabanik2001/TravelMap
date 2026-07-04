import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getProfile, updateProfile, getPreferences, updatePreferences } from '../controllers/user.controller.js';

const router = Router();
router.use(asyncHandler(authMiddleware));

router.get('/profile', asyncHandler(getProfile));
router.put('/profile', asyncHandler(updateProfile));
router.get('/preferences', asyncHandler(getPreferences));
router.put('/preferences', asyncHandler(updatePreferences));

export default router;
