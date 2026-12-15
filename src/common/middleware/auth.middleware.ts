import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../errors/AppError';
import { ErrorCodes } from '../constants/error-codes';

interface JwtPayload { sub: string; email: string }

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(new AppError(401, 'Authentication required', ErrorCodes.UNAUTHORIZED));
  }
  try {
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET) as JwtPayload;
    req.authUser = { id: payload.sub, email: payload.email };
    return next();
  } catch {
    return next(new AppError(401, 'Invalid or expired access token', ErrorCodes.UNAUTHORIZED));
  }
}
