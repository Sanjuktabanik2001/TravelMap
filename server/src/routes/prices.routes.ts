import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { aggregateFlights } from '../services/prices/flightAggregator.service.js';
import { aggregateTrains } from '../services/prices/trainAggregator.service.js';
import { aggregateHotels } from '../services/prices/hotelAggregator.service.js';
import { ApiError } from '../utils/ApiError.js';

const router = Router();
router.use(asyncHandler(authMiddleware));

router.get('/flights', asyncHandler(async (req, res) => {
  const { from, to, date, adults = '1', force } = req.query as Record<string, string>;
  if (!from || !to || !date) throw ApiError.badRequest('from, to and date are required');
  const result = await aggregateFlights(from, to, date, Number(adults), force === 'true');
  res.json({ success: true, data: result });
}));

router.get('/trains', asyncHandler(async (req, res) => {
  const { from, to, date, force } = req.query as Record<string, string>;
  if (!from || !to || !date) throw ApiError.badRequest('from, to and date are required');
  const result = await aggregateTrains(from, to, date, force === 'true');
  res.json({ success: true, data: result });
}));

router.get('/hotels', asyncHandler(async (req, res) => {
  const { city, checkin, checkout, adults = '2', force } = req.query as Record<string, string>;
  if (!city || !checkin || !checkout) throw ApiError.badRequest('city, checkin and checkout are required');
  const result = await aggregateHotels(city, checkin, checkout, Number(adults), force === 'true');
  res.json({ success: true, data: result });
}));

export default router;
