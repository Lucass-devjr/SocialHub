import { z } from 'zod/v4';

export const updateProfileSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  bio: z.string().max(500).optional(),
  website: z.url().or(z.literal('')).optional(),
  github: z.string().max(100).optional(),
  twitter: z.string().max(100).optional(),
});

export const searchSchema = z.object({
  query: z.string().min(1).max(100),
  cursor: z.string().optional(),
  limit: z.number().int().min(1).max(50).optional().default(20),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
