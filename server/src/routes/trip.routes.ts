import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getTrips,
  createTrip,
  getTrip,
  updateTrip,
  deleteTrip,
  generateShareToken,
  getTripByShareToken,
} from '../controllers/trip.controller.js';

const router = Router();

router.get('/share/:token', asyncHandler(getTripByShareToken));

router.use(asyncHandler(authMiddleware));
router.get('/', asyncHandler(getTrips));
router.post('/', asyncHandler(createTrip));
router.get('/:id', asyncHandler(getTrip));
router.put('/:id', asyncHandler(updateTrip));
router.delete('/:id', asyncHandler(deleteTrip));
router.post('/:id/share', asyncHandler(generateShareToken));

export default router;
