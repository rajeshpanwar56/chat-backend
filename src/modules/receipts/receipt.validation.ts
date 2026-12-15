import { z } from 'zod';
import { uuidSchema } from '../auth/auth.validation';

export const markReadSchema = z.object({
  body: z.object({ userId: uuidSchema.optional() }).optional(),
  params: z.object({ chatId: uuidSchema, messageId: z.string().min(1).max(128) }),
  query: z.object({}).optional(),
});

export const lastSeenSchema = z.object({
  body: z.object({ messageId: z.string().min(1).max(128) }),
  params: z.object({ chatId: uuidSchema }),
  query: z.object({}).optional(),
});
