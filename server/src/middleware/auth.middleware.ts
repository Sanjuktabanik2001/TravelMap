import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/tokenHelper.js';
import { ApiError } from '../utils/ApiError.js';

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    throw ApiError.unauthorized('No token provided');
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.userId, email: payload.email };
    next();
  } catch {
    throw ApiError.unauthorized('Invalid or expired token');
  }
}
