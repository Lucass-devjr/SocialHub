import { NextRequest } from 'next/server';
import { createCommentSchema } from '@/schemas/comment';
import { commentService } from '@/services/comment-service';
import {
  successResponse,
  errorResponse,
  getAuthenticatedUser,
  withRateLimit,
} from '@/utils/api';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get('cursor') ?? undefined;
    const limit = Math.min(Number(searchParams.get('limit') ?? 20), 50);

    const result = await commentService.getByPost(id, limit, cursor);
    return successResponse(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return errorResponse(message, 500);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await withRateLimit('comments/create', 20, 60_000);
    const { id } = await params;
    const user = await getAuthenticatedUser();

    const body = await request.json();
    const parsed = createCommentSchema.safeParse({ ...body, postId: id });
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? 'Validation error');
    }

    const comment = await commentService.create(id, user.id, parsed.data.content);
    return successResponse(comment, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    if (message === 'Post not found') return errorResponse(message, 404);
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
