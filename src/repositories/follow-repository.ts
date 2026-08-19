import { prisma } from '@/lib/prisma';

export const followRepository = {
  async toggle(followerId: string, followingId: string): Promise<boolean> {
    const existing = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId, followingId } },
    });

    if (existing) {
      await prisma.follow.delete({ where: { id: existing.id } });
      return false;
    }

    await prisma.follow.create({ data: { followerId, followingId } });
    return true;
  },

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const follow = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId, followingId } },
    });
    return !!follow;
  },

  async getFollowers(userId: string, limit: number, cursor?: string) {
    return prisma.follow.findMany({
      where: { followingId: userId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        follower: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });
  },

  async getFollowing(userId: string, limit: number, cursor?: string) {
    return prisma.follow.findMany({
      where: { followerId: userId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        following: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatarUrl: true,
          },
        },
      },
    });
  },

  async countFollowers(userId: string) {
    return prisma.follow.count({ where: { followingId: userId } });
  },

  async countFollowing(userId: string) {
    return prisma.follow.count({ where: { followerId: userId } });
  },
};
