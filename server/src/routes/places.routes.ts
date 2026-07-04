import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { queryNearby } from '../services/maps/overpass.service.js';
import { autocomplete } from '../services/maps/photon.service.js';
import { SavedPlace } from '../models/SavedPlace.model.js';
import { ApiError } from '../utils/ApiError.js';

const router = Router();

router.get('/nearby', asyncHandler(async (req, res) => {
  const { lat, lng, category = 'tourism', radius = '5000' } = req.query as Record<string, string>;
  if (!lat || !lng) throw ApiError.badRequest('lat and lng are required');
  const places = await queryNearby(Number(lat), Number(lng), category, Number(radius));
  res.json({ success: true, data: places });
}));

router.get('/search', asyncHandler(async (req, res) => {
  const { q } = req.query as Record<string, string>;
  if (!q) throw ApiError.badRequest('q is required');
  const results = await autocomplete(q);
  res.json({ success: true, data: results });
}));

router.post('/save', asyncHandler(authMiddleware), asyncHandler(async (req, res) => {
  const place = await SavedPlace.create({ ...req.body, userId: req.user.id });
  res.status(201).json({ success: true, data: place });
}));

router.get('/saved', asyncHandler(authMiddleware), asyncHandler(async (req, res) => {
  const places = await SavedPlace.find({ userId: req.user.id }).sort({ savedAt: -1 });
  res.json({ success: true, data: places });
}));

router.delete('/saved/:osmId', asyncHandler(authMiddleware), asyncHandler(async (req, res) => {
  await SavedPlace.findOneAndDelete({ userId: req.user.id, osmId: req.params.osmId });
  res.json({ success: true, data: null });
}));

export default router;
