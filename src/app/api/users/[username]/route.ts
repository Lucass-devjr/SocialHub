import { NextRequest } from 'next/server';
import { userService } from '@/services/user-service';
import { successResponse, errorResponse, getAuthenticatedUser } from '@/utils/api';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> },
) {
  try {
    const { username } = await params;
    let currentUserId: string | undefined;
    try {
      const user = await getAuthenticatedUser();
      currentUserId = user.id;
    } catch {
      // public access
    }

    const profile = await userService.getProfileByUsername(username, currentUserId);
    if (!profile) return errorResponse('User not found', 404);
    return successResponse(profile);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return errorResponse(message, 500);
  }
}
