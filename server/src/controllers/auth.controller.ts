import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/tokenHelper.js';
import { env } from '../config/env.js';

const REFRESH_COOKIE = 'refreshToken';
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export async function register(req: Request, res: Response) {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    throw ApiError.badRequest('email, password and name are required');
  }

  const existing = await User.findOne({ email });
  if (existing) throw ApiError.conflict('Email already registered');

  const hashed = await bcrypt.hash(password, 12);
  const user = await User.create({ email, password: hashed, name });

  const payload = { userId: user._id.toString(), email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await User.findByIdAndUpdate(user._id, { refreshToken });
  res.cookie(REFRESH_COOKIE, refreshToken, COOKIE_OPTIONS);

  res.status(201).json({
    success: true,
    data: { accessToken, user: { id: user._id, email: user.email, name: user.name } },
  });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;
  if (!email || !password) throw ApiError.badRequest('email and password are required');

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw ApiError.unauthorized('Invalid credentials');

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw ApiError.unauthorized('Invalid credentials');

  const payload = { userId: user._id.toString(), email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await User.findByIdAndUpdate(user._id, { refreshToken });
  res.cookie(REFRESH_COOKIE, refreshToken, COOKIE_OPTIONS);

  res.json({
    success: true,
    data: {
      accessToken,
      user: { id: user._id, email: user.email, name: user.name, preferences: user.preferences },
    },
  });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw ApiError.unauthorized('No refresh token');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Invalid refresh token');
  }

  const user = await User.findById(payload.userId).select('+refreshToken');
  if (!user || user.refreshToken !== token) {
    throw ApiError.unauthorized('Refresh token revoked');
  }

  const newPayload = { userId: user._id.toString(), email: user.email };
  const accessToken = signAccessToken(newPayload);
  const newRefresh = signRefreshToken(newPayload);

  await User.findByIdAndUpdate(user._id, { refreshToken: newRefresh });
  res.cookie(REFRESH_COOKIE, newRefresh, COOKIE_OPTIONS);

  res.json({ success: true, data: { accessToken } });
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await User.findByIdAndUpdate(payload.userId, { refreshToken: null });
    } catch {
      // Token already invalid — proceed
    }
  }
  res.clearCookie(REFRESH_COOKIE);
  res.json({ success: true, data: null, message: 'Logged out' });
}
