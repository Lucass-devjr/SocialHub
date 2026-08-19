import { prisma } from '@/lib/prisma';
import type { NotificationType } from '@prisma/client';

const notificationSelect = {
  id: true,
  type: true,
  read: true,
  createdAt: true,
  postId: true,
  actor: {
    select: {
      id: true,
      username: true,
      fullName: true,
      avatarUrl: true,
    },
  },
} as const;

export const notificationRepository = {
  async create(data: {
    type: NotificationType;
    userId: string;
    actorId: string;
    postId?: string | null;
  }) {
    if (data.userId === data.actorId) return null;
    return prisma.notification.create({
      data,
      select: notificationSelect,
    });
  },

  async getByUser(userId: string, limit: number, cursor?: string) {
    return prisma.notification.findMany({
      where: { userId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: 'desc' },
      select: notificationSelect,
    });
  },

  async markAsRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });
  },

  async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  },

  async getUnreadCount(userId: string) {
    return prisma.notification.count({
      where: { userId, read: false },
    });
  },
};
