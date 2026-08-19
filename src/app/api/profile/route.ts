import { NextRequest } from 'next/server';
import { updateProfileSchema } from '@/schemas/user';
import { userService } from '@/services/user-service';
import { successResponse, errorResponse, getAuthenticatedUser, withRateLimit } from '@/utils/api';

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    const profile = await userService.getProfile(user.id);
    if (!profile) return errorResponse('Profile not found', 404);
    return successResponse(profile);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    return errorResponse(message, 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await withRateLimit('profile/update', 10, 60_000);
    const user = await getAuthenticatedUser();

    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? 'Validation error');
    }

    const updated = await userService.updateProfile(user.id, parsed.data);
    return successResponse(updated);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
