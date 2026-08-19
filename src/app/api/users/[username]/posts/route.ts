import { NextRequest } from 'next/server';
import { userRepository } from '@/repositories/user-repository';
import { postService } from '@/services/post-service';
import { successResponse, errorResponse, getAuthenticatedUser } from '@/utils/api';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> },
) {
  try {
    const { username } = await params;
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get('cursor') ?? undefined;
    const limit = Math.min(Number(searchParams.get('limit') ?? 20), 50);

    const user = await userRepository.findByUsername(username);
    if (!user) return errorResponse('User not found', 404);

    let currentUserId: string | undefined;
    try {
      const authUser = await getAuthenticatedUser();
      currentUserId = authUser.id;
    } catch {
      // public
    }

    const result = await postService.getUserPosts(user.id, limit, cursor, currentUserId);
    return successResponse(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return errorResponse(message, 500);
  }
}
