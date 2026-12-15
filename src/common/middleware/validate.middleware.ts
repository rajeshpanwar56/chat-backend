import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { AppError } from '../errors/AppError';
import { ErrorCodes } from '../constants/error-codes';

export function validate(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse({ body: req.body, params: req.params, query: req.query });
    if (!result.success) {
      const errors = result.error.errors.map((issue) => ({
        field: issue.path.join('.').replace(/^(body|params|query)\./, ''),
        message: issue.message,
      }));
      return next(new AppError(422, 'Validation failed', ErrorCodes.VALIDATION_ERROR, errors));
    }
    req.body = result.data.body ?? req.body;
    Object.assign(req.params, result.data.params ?? {});
    Object.assign(req.query, result.data.query ?? {});
    return next();
  };
}
