import { prisma } from '@/lib/prisma';
import type { UpdateProfileInput } from '@/schemas/user';
import type { Prisma } from '@prisma/client';

export const userRepository = {
  async findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  },

  async findByUsername(username: string) {
    return prisma.user.findUnique({ where: { username } });
  },

  async findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  async create(data: { id: string; email: string; username: string; fullName: string }) {
    return prisma.user.create({ data });
  },

  async update(id: string, data: UpdateProfileInput & { avatarUrl?: string }) {
    return prisma.user.update({ where: { id }, data });
  },

  async search(query: string, limit: number, cursor?: string) {
    const where: Prisma.UserWhereInput = {
      OR: [
        { username: { contains: query, mode: 'insensitive' } },
        { fullName: { contains: query, mode: 'insensitive' } },
      ],
    };

    return prisma.user.findMany({
      where,
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        fullName: true,
        avatarUrl: true,
        bio: true,
      },
    });
  },

  async getProfileWithCounts(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: {
            posts: true,
            followers: true,
            following: true,
          },
        },
      },
    });
  },

  async isUsernameAvailable(username: string, excludeId?: string) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return true;
    return excludeId ? user.id === excludeId : false;
  },
};
