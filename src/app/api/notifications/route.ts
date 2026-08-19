import { NextRequest } from 'next/server';
import { notificationService } from '@/services/notification-service';
import { successResponse, errorResponse, getAuthenticatedUser } from '@/utils/api';

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get('cursor') ?? undefined;
    const limit = Math.min(Number(searchParams.get('limit') ?? 20), 50);

    const result = await notificationService.getByUser(user.id, limit, cursor);
    return successResponse(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    return errorResponse(message, 500);
  }
}

export async function PATCH() {
  try {
    const user = await getAuthenticatedUser();
    await notificationService.markAllAsRead(user.id);
    return successResponse(null);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    return errorResponse(message, 500);
  }
}
