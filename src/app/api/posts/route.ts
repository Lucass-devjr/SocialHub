import { NextRequest } from 'next/server';
import { createPostSchema } from '@/schemas/post';
import { postService } from '@/services/post-service';
import {
  successResponse,
  errorResponse,
  getAuthenticatedUser,
  withRateLimit,
} from '@/utils/api';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get('cursor') ?? undefined;
    const limit = Math.min(Number(searchParams.get('limit') ?? 20), 50);
    const feed = searchParams.get('feed');

    let userId: string | undefined;
    try {
      const user = await getAuthenticatedUser();
      userId = user.id;
    } catch {
      // Public feed — no user
    }

    const result =
      feed === 'following' && userId
        ? await postService.getFollowingFeed(userId, limit, cursor)
        : await postService.getFeed(limit, cursor, userId);

    return successResponse(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    return errorResponse(message, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    await withRateLimit('posts/create', 10, 60_000);
    const user = await getAuthenticatedUser();

    const body = await request.json();
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? 'Validation error');
    }

    const post = await postService.create(user.id, parsed.data.content, parsed.data.imageUrl);
    return successResponse(post, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
