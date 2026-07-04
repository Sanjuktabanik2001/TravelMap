import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getForecast } from '../services/weather/openMeteo.service.js';
import { ApiError } from '../utils/ApiError.js';

const router = Router();

router.get('/', asyncHandler(async (req, res) => {
  const { lat, lng, days = '7' } = req.query as Record<string, string>;
  if (!lat || !lng) throw ApiError.badRequest('lat and lng are required');
  const forecast = await getForecast(Number(lat), Number(lng), Number(days));
  res.json({ success: true, data: forecast });
}));

export default router;
