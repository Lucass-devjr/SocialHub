import { NextRequest } from 'next/server';
import { userRepository } from '@/repositories/user-repository';
import { userService } from '@/services/user-service';
import { successResponse, errorResponse, getAuthenticatedUser, withRateLimit } from '@/utils/api';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> },
) {
  try {
    await withRateLimit('users/follow', 30, 60_000);
    const { username } = await params;
    const currentUser = await getAuthenticatedUser();

    const targetUser = await userRepository.findByUsername(username);
    if (!targetUser) return errorResponse('User not found', 404);

    const isFollowing = await userService.toggleFollow(currentUser.id, targetUser.id);
    return successResponse({ isFollowing });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    if (message === 'Cannot follow yourself') return errorResponse(message, 400);
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
