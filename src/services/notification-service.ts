import { notificationRepository } from '@/repositories/notification-repository';
import type { NotificationItem, PaginatedResponse } from '@/types';

export const notificationService = {
  async getByUser(
    userId: string,
    limit: number,
    cursor?: string,
  ): Promise<PaginatedResponse<NotificationItem>> {
    const notifications = await notificationRepository.getByUser(userId, limit, cursor);
    const hasMore = notifications.length > limit;
    const items = hasMore ? notifications.slice(0, -1) : notifications;

    return {
      data: items,
      nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
      hasMore,
    };
  },

  async markAsRead(id: string, userId: string) {
    return notificationRepository.markAsRead(id, userId);
  },

  async markAllAsRead(userId: string) {
    return notificationRepository.markAllAsRead(userId);
  },

  async getUnreadCount(userId: string) {
    return notificationRepository.getUnreadCount(userId);
  },
};
