import { Request, Response } from 'express';
import { AppError } from '../errors/AppError';
import { ErrorCodes } from '../constants/error-codes';

export function notFoundMiddleware(req: Request, _res: Response, next: (error: AppError) => void) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`, ErrorCodes.NOT_FOUND));
}
