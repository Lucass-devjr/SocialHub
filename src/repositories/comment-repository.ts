import { prisma } from '@/lib/prisma';

const commentWithAuthorSelect = {
  id: true,
  content: true,
  createdAt: true,
  author: {
    select: {
      id: true,
      username: true,
      fullName: true,
      avatarUrl: true,
    },
  },
} as const;

export const commentRepository = {
  async create(data: { content: string; postId: string; authorId: string }) {
    return prisma.comment.create({
      data,
      select: commentWithAuthorSelect,
    });
  },

  async findById(id: string) {
    return prisma.comment.findUnique({
      where: { id },
      select: { ...commentWithAuthorSelect, postId: true, authorId: true },
    });
  },

  async delete(id: string) {
    return prisma.comment.delete({ where: { id } });
  },

  async getByPost(postId: string, limit: number, cursor?: string) {
    return prisma.comment.findMany({
      where: { postId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'asc' },
      select: commentWithAuthorSelect,
    });
  },

  async countByPost(postId: string) {
    return prisma.comment.count({ where: { postId } });
  },
};
