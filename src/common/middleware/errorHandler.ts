import { Prisma } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../../config/env';
import { logger } from '../../config/logger';
import { ErrorCodes } from '../constants/error-codes';
import { AppError } from '../errors/AppError';

export function errorHandler(error: unknown, req: Request, res: Response, next: NextFunction) {
  void next;
  let appError: AppError;

  if (error instanceof AppError) {
    appError = error;
  } else if (error instanceof ZodError) {
    appError = new AppError(422, 'Validation failed', ErrorCodes.VALIDATION_ERROR,
      error.errors.map((item) => ({ field: item.path.join('.'), message: item.message })));
  } else if (error instanceof Prisma.PrismaClientKnownRequestError) {
    appError = error.code === 'P2002'
      ? new AppError(409, 'A unique constraint conflict occurred', ErrorCodes.CONFLICT)
      : new AppError(400, 'The database request could not be completed', ErrorCodes.INTERNAL_ERROR);
  } else if (error instanceof Error && error.message.toLowerCase().includes('firestore')) {
    appError = new AppError(503, 'Messaging service is temporarily unavailable', ErrorCodes.EXTERNAL_SERVICE_ERROR);
  } else {
    appError = new AppError(500, 'An internal server error occurred', ErrorCodes.INTERNAL_ERROR);
  }

  logger.error({
    requestId: req.requestId,
    method: req.method,
    route: req.originalUrl,
    status: appError.statusCode,
    error: appError.message,
  }, 'request failed');

  res.status(appError.statusCode).json({
    success: false,
    message: appError.message,
    errors: appError.errors ?? (env.NODE_ENV === 'production' ? [] : [
      { field: 'request', message: error instanceof Error ? error.message : 'Unknown error' },
    ]),
  });
}
