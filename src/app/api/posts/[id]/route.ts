import { NextRequest } from 'next/server';
import { postService } from '@/services/post-service';
import { successResponse, errorResponse, getAuthenticatedUser } from '@/utils/api';

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    let userId: string | undefined;
    try {
      const user = await getAuthenticatedUser();
      userId = user.id;
    } catch {
      // public access
    }

    const post = await postService.getById(id, userId);
    if (!post) return errorResponse('Post not found', 404);
    return successResponse(post);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return errorResponse(message, 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const user = await getAuthenticatedUser();
    await postService.delete(id, user.id);
    return successResponse(null);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    if (message === 'Post not found') return errorResponse(message, 404);
    return errorResponse(message, 500);
  }
}
