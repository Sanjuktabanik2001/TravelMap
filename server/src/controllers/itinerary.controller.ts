import type { Request, Response } from 'express';
import { Itinerary } from '../models/Itinerary.model.js';
import { Trip } from '../models/Trip.model.js';
import { ApiError } from '../utils/ApiError.js';

export async function getItinerary(req: Request, res: Response) {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');

  const itinerary = await Itinerary.findOne({ tripId: req.params.id });
  if (!itinerary) throw ApiError.notFound('Itinerary not found');
  res.json({ success: true, data: itinerary });
}

export async function upsertItinerary(req: Request, res: Response) {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');

  const { days, packingList } = req.body;
  const totalCost = (days ?? []).reduce(
    (sum: number, d: { totalEstimatedCost?: number }) => sum + (d.totalEstimatedCost ?? 0),
    0
  );

  const itinerary = await Itinerary.findOneAndUpdate(
    { tripId: req.params.id },
    { tripId: req.params.id, days, packingList, totalCost },
    { new: true, upsert: true, runValidators: true }
  );

  res.json({ success: true, data: itinerary });
}

export async function getPublicItinerary(req: Request, res: Response) {
  const trip = await Trip.findOne({ shareToken: req.params.token });
  if (!trip) throw ApiError.notFound('Trip not found');

  const itinerary = await Itinerary.findOne({ tripId: trip._id });
  if (!itinerary) throw ApiError.notFound('Itinerary not found');
  res.json({ success: true, data: { trip, itinerary } });
}
