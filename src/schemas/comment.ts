import { z } from 'zod/v4';

export const createCommentSchema = z.object({
  content: z
    .string()
    .min(1, 'Comment cannot be empty')
    .max(1000, 'Comment must be at most 1000 characters'),
  postId: z.uuid('Invalid post ID'),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
