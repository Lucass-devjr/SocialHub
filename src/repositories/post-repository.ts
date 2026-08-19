import { prisma } from '@/lib/prisma';

const postWithAuthorSelect = {
  id: true,
  content: true,
  imageUrl: true,
  authorId: true,
  createdAt: true,
  author: {
    select: {
      id: true,
      username: true,
      fullName: true,
      avatarUrl: true,
    },
  },
  _count: {
    select: {
      likes: true,
      comments: true,
    },
  },
} as const;

export const postRepository = {
  async create(data: { content: string; imageUrl?: string | null; authorId: string }) {
    return prisma.post.create({
      data,
      select: postWithAuthorSelect,
    });
  },

  async findById(id: string) {
    return prisma.post.findUnique({
      where: { id },
      select: postWithAuthorSelect,
    });
  },

  async delete(id: string) {
    return prisma.post.delete({ where: { id } });
  },

  async getFeed(limit: number, cursor?: string) {
    return prisma.post.findMany({
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: postWithAuthorSelect,
    });
  },

  async getByAuthor(authorId: string, limit: number, cursor?: string) {
    return prisma.post.findMany({
      where: { authorId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: postWithAuthorSelect,
    });
  },

  async getFollowingFeed(userId: string, limit: number, cursor?: string) {
    const following = await prisma.follow.findMany({
      where: { followerId: userId },
      select: { followingId: true },
    });
    const followingIds = [...following.map((f) => f.followingId), userId];

    return prisma.post.findMany({
      where: { authorId: { in: followingIds } },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: postWithAuthorSelect,
    });
  },

  async search(query: string, limit: number, cursor?: string) {
    return prisma.post.findMany({
      where: { content: { contains: query, mode: 'insensitive' } },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: postWithAuthorSelect,
    });
  },

  async countByAuthor(authorId: string) {
    return prisma.post.count({ where: { authorId } });
  },
};
