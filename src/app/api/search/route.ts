import { NextRequest } from 'next/server';
import { userService } from '@/services/user-service';
import { postService } from '@/services/post-service';
import { successResponse, errorResponse, withRateLimit } from '@/utils/api';
import { getUser } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    await withRateLimit('search', 30, 60_000);

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const type = searchParams.get('type') ?? 'all';
    const cursor = searchParams.get('cursor') ?? undefined;
    const limit = Math.min(Number(searchParams.get('limit') ?? 10), 50);

    if (!query || query.length < 1) {
      return errorResponse('Query is required');
    }

    const user = await getUser();

    if (type === 'users') {
      const users = await userService.search(query, limit, cursor);
      return successResponse(users);
    }

    if (type === 'posts') {
      const posts = await postService.search(query, limit, cursor, user?.id);
      return successResponse(posts);
    }

    const [users, posts] = await Promise.all([
      userService.search(query, 5),
      postService.search(query, 10, undefined, user?.id),
    ]);

    return successResponse({ users, posts });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
