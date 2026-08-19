import { prisma } from '@/lib/prisma';

export const likeRepository = {
  async toggle(postId: string, userId: string): Promise<boolean> {
    const existing = await prisma.like.findUnique({
      where: { postId_userId: { postId, userId } },
    });

    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } });
      return false;
    }

    await prisma.like.create({ data: { postId, userId } });
    return true;
  },

  async isLiked(postId: string, userId: string): Promise<boolean> {
    const like = await prisma.like.findUnique({
      where: { postId_userId: { postId, userId } },
    });
    return !!like;
  },

  async isLikedBatch(postIds: string[], userId: string): Promise<Record<string, boolean>> {
    const likes = await prisma.like.findMany({
      where: { postId: { in: postIds }, userId },
      select: { postId: true },
    });
    const likedSet = new Set(likes.map((l) => l.postId));
    return Object.fromEntries(postIds.map((id) => [id, likedSet.has(id)]));
  },

  async countByUser(userId: string) {
    return prisma.like.count({ where: { userId } });
  },

  async totalLikesReceived(userId: string) {
    return prisma.like.count({
      where: { post: { authorId: userId } },
    });
  },
};
