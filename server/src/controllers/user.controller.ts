import type { Request, Response } from 'express';
import { User } from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';

export async function getProfile(req: Request, res: Response) {
  const user = await User.findById(req.user.id);
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: user });
}

export async function updateProfile(req: Request, res: Response) {
  const { name } = req.body;
  const user = await User.findByIdAndUpdate(req.user.id, { name }, { new: true });
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: user });
}

export async function getPreferences(req: Request, res: Response) {
  const user = await User.findById(req.user.id).select('preferences');
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: user.preferences });
}

export async function updatePreferences(req: Request, res: Response) {
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { preferences: req.body },
    { new: true, runValidators: true }
  );
  if (!user) throw ApiError.notFound('User not found');
  res.json({ success: true, data: user.preferences });
}
