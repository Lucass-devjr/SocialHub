import { z } from 'zod/v4';

export const createPostSchema = z.object({
  content: z
    .string()
    .min(1, 'Post cannot be empty')
    .max(5000, 'Post must be at most 5000 characters'),
  imageUrl: z.string().nullable().optional(),
});

export const updatePostSchema = z.object({
  content: z
    .string()
    .min(1, 'Post cannot be empty')
    .max(5000, 'Post must be at most 5000 characters')
    .optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;
