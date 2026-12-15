import { z } from 'zod';
import { uuidSchema } from '../auth/auth.validation';

export const messageTextSchema = z.string().trim().min(1, 'Message cannot be empty').max(4000, 'Message cannot exceed 4000 characters');

export const sendMessageSchema = z.object({
  body: z.object({ text: messageTextSchema }),
  params: z.object({ chatId: uuidSchema }),
  query: z.object({}).optional(),
});

export const getMessagesSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ chatId: uuidSchema }),
  query: z.object({
    limit: z.coerce.number().int().min(1).max(100).default(50),
    cursor: z.string().min(1).max(128).optional(),
  }),
});

export const editMessageSchema = z.object({
  body: z.object({ text: messageTextSchema }),
  params: z.object({ chatId: uuidSchema, messageId: z.string().min(1).max(128) }),
  query: z.object({}).optional(),
});

export const messageActionSchema = z.object({
  body: z.object({}).optional(),
  params: z.object({ chatId: uuidSchema, messageId: z.string().min(1).max(128) }),
  query: z.object({}).optional(),
});
