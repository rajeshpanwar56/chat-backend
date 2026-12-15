import { z } from 'zod';
import { uuidSchema } from '../auth/auth.validation';

export const createChatSchema = z.object({
  body: z.object({ userAId: uuidSchema, userBId: uuidSchema }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const chatIdParamSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ chatId: uuidSchema }),
  query: z.object({}).optional(),
});

export const messagePaginationSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ chatId: uuidSchema }),
  query: z.object({
    limit: z.coerce.number().int().min(1).max(100).default(50),
    cursor: z.string().min(1).optional(),
  }),
});
