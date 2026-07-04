import type { Request, Response } from 'express';
import crypto from 'crypto';
import { Trip } from '../models/Trip.model.js';
import { ApiError } from '../utils/ApiError.js';

export async function getTrips(req: Request, res: Response) {
  const { status, page = '1', limit = '10' } = req.query;
  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));

  const filter: Record<string, unknown> = { userId: req.user.id };
  if (status) filter.status = status;

  const [trips, total] = await Promise.all([
    Trip.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Trip.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: trips,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
      hasNext: pageNum * limitNum < total,
      hasPrev: pageNum > 1,
    },
  });
}

export async function createTrip(req: Request, res: Response) {
  const trip = await Trip.create({ ...req.body, userId: req.user.id });
  res.status(201).json({ success: true, data: trip });
}

export async function getTrip(req: Request, res: Response) {
  const trip = await Trip.findOne({ _id: req.params.id, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');
  res.json({ success: true, data: trip });
}

export async function updateTrip(req: Request, res: Response) {
  const trip = await Trip.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!trip) throw ApiError.notFound('Trip not found');
  res.json({ success: true, data: trip });
}

export async function deleteTrip(req: Request, res: Response) {
  const trip = await Trip.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!trip) throw ApiError.notFound('Trip not found');
  res.json({ success: true, data: null, message: 'Trip deleted' });
}

export async function generateShareToken(req: Request, res: Response) {
  const token = crypto.randomBytes(16).toString('hex');
  const trip = await Trip.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { shareToken: token },
    { new: true }
  );
  if (!trip) throw ApiError.notFound('Trip not found');
  res.json({ success: true, data: { shareToken: token } });
}

export async function getTripByShareToken(req: Request, res: Response) {
  const trip = await Trip.findOne({ shareToken: req.params.token });
  if (!trip) throw ApiError.notFound('Trip not found');
  res.json({ success: true, data: trip });
}
