import { commentRepository } from '@/repositories/comment-repository';
import { postRepository } from '@/repositories/post-repository';
import { notificationRepository } from '@/repositories/notification-repository';
import type { CommentWithAuthor, PaginatedResponse } from '@/types';
import { sanitizeHtml } from '@/utils/format';

export const commentService = {
  async create(postId: string, authorId: string, content: string): Promise<CommentWithAuthor> {
    const post = await postRepository.findById(postId);
    if (!post) throw new Error('Post not found');

    const sanitized = sanitizeHtml(content);
    const comment = await commentRepository.create({
      content: sanitized,
      postId,
      authorId,
    });

    await notificationRepository.create({
      type: 'COMMENT',
      userId: post.authorId,
      actorId: authorId,
      postId,
    });

    return comment;
  },

  async delete(commentId: string, userId: string) {
    const comment = await commentRepository.findById(commentId);
    if (!comment) throw new Error('Comment not found');
    if (comment.authorId !== userId) throw new Error('Unauthorized');
    await commentRepository.delete(commentId);
  },

  async getByPost(
    postId: string,
    limit: number,
    cursor?: string,
  ): Promise<PaginatedResponse<CommentWithAuthor>> {
    const comments = await commentRepository.getByPost(postId, limit, cursor);
    const hasMore = comments.length > limit;
    const items = hasMore ? comments.slice(0, -1) : comments;

    return {
      data: items,
      nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
      hasMore,
    };
  },
};
