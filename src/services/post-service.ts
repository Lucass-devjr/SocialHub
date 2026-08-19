import { postRepository } from '@/repositories/post-repository';
import { likeRepository } from '@/repositories/like-repository';
import { notificationRepository } from '@/repositories/notification-repository';
import type { PostWithAuthor, PaginatedResponse } from '@/types';
import { sanitizeHtml } from '@/utils/format';

function mapPost(
  raw: Awaited<ReturnType<typeof postRepository.findById>>,
  isLiked = false,
): PostWithAuthor | null {
  if (!raw) return null;
  return {
    id: raw.id,
    content: raw.content,
    imageUrl: raw.imageUrl,
    authorId: raw.authorId,
    createdAt: raw.createdAt,
    author: raw.author,
    likesCount: raw._count.likes,
    commentsCount: raw._count.comments,
    isLiked,
  };
}

export const postService = {
  async create(authorId: string, content: string, imageUrl?: string | null) {
    const sanitized = sanitizeHtml(content);
    const raw = await postRepository.create({
      content: sanitized,
      imageUrl: imageUrl ?? null,
      authorId,
    });
    return mapPost(raw)!;
  },

  async getById(postId: string, currentUserId?: string) {
    const raw = await postRepository.findById(postId);
    if (!raw) return null;
    const isLiked = currentUserId ? await likeRepository.isLiked(postId, currentUserId) : false;
    return mapPost(raw, isLiked);
  },

  async delete(postId: string, userId: string) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');
    if (post.authorId !== userId) throw new Error('Unauthorized');
    await postRepository.delete(postId);
  },

  async getFeed(
    limit: number,
    cursor?: string,
    currentUserId?: string,
  ): Promise<PaginatedResponse<PostWithAuthor>> {
    const posts = await postRepository.getFeed(limit, cursor);
    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, -1) : posts;

    let likedMap: Record<string, boolean> = {};
    if (currentUserId && items.length > 0) {
      likedMap = await likeRepository.isLikedBatch(
        items.map((p) => p.id),
        currentUserId,
      );
    }

    return {
      data: items.map((p) => mapPost(p, likedMap[p.id] ?? false)!),
      nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
      hasMore,
    };
  },

  async getFollowingFeed(
    userId: string,
    limit: number,
    cursor?: string,
  ): Promise<PaginatedResponse<PostWithAuthor>> {
    const posts = await postRepository.getFollowingFeed(userId, limit, cursor);
    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, -1) : posts;

    const likedMap = await likeRepository.isLikedBatch(
      items.map((p) => p.id),
      userId,
    );

    return {
      data: items.map((p) => mapPost(p, likedMap[p.id] ?? false)!),
      nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
      hasMore,
    };
  },

  async getUserPosts(
    authorId: string,
    limit: number,
    cursor?: string,
    currentUserId?: string,
  ): Promise<PaginatedResponse<PostWithAuthor>> {
    const posts = await postRepository.getByAuthor(authorId, limit, cursor);
    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, -1) : posts;

    let likedMap: Record<string, boolean> = {};
    if (currentUserId && items.length > 0) {
      likedMap = await likeRepository.isLikedBatch(
        items.map((p) => p.id),
        currentUserId,
      );
    }

    return {
      data: items.map((p) => mapPost(p, likedMap[p.id] ?? false)!),
      nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
      hasMore,
    };
  },

  async toggleLike(postId: string, userId: string) {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');

    const liked = await likeRepository.toggle(postId, userId);

    if (liked) {
      await notificationRepository.create({
        type: 'LIKE',
        userId: post.authorId,
        actorId: userId,
        postId,
      });
    }

    return liked;
  },

  async search(query: string, limit: number, cursor?: string, currentUserId?: string) {
    const posts = await postRepository.search(query, limit, cursor);
    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, -1) : posts;

    let likedMap: Record<string, boolean> = {};
    if (currentUserId && items.length > 0) {
      likedMap = await likeRepository.isLikedBatch(
        items.map((p) => p.id),
        currentUserId,
      );
    }

    return {
      data: items.map((p) => mapPost(p, likedMap[p.id] ?? false)!),
      nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
      hasMore,
    };
  },
};
