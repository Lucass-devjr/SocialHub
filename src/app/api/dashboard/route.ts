import { userService } from '@/services/user-service';
import { successResponse, errorResponse, getAuthenticatedUser } from '@/utils/api';

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    const metrics = await userService.getDashboardMetrics(user.id);
    return successResponse(metrics);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    return errorResponse(message, 500);
  }
}
