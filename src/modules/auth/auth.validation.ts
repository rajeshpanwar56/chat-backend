import { z } from 'zod';

export const emailSchema = z.string().trim().email('A valid email is required').max(255);
export const passwordSchema = z.string().min(8, 'Password must be at least 8 characters').max(72);
export const uuidSchema = z.string().uuid('A valid UUID is required');

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(100),
    email: emailSchema,
    password: passwordSchema,
  }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});

export const loginSchema = z.object({
  body: z.object({ email: emailSchema, password: z.string().min(1) }),
  params: z.object({}).optional(),
  query: z.object({}).optional(),
});
