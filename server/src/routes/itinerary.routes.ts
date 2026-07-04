import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getItinerary, upsertItinerary, getPublicItinerary } from '../controllers/itinerary.controller.js';

const router = Router({ mergeParams: true });

router.get('/share/:token', asyncHandler(getPublicItinerary));

router.use(asyncHandler(authMiddleware));
router.get('/:id/itinerary', asyncHandler(getItinerary));
router.post('/:id/itinerary', asyncHandler(upsertItinerary));
router.put('/:id/itinerary', asyncHandler(upsertItinerary));

export default router;
