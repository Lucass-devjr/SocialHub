import { NextRequest } from 'next/server';
import { postService } from '@/services/post-service';
import { successResponse, errorResponse, getAuthenticatedUser, withRateLimit } from '@/utils/api';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await withRateLimit('posts/like', 60, 60_000);
    const { id } = await params;
    const user = await getAuthenticatedUser();
    const liked = await postService.toggleLike(id, user.id);
    return successResponse({ liked });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    if (message === 'Post not found') return errorResponse(message, 404);
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
