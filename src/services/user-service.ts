import { userRepository } from '@/repositories/user-repository';
import { followRepository } from '@/repositories/follow-repository';
import { postRepository } from '@/repositories/post-repository';
import { likeRepository } from '@/repositories/like-repository';
import { notificationRepository } from '@/repositories/notification-repository';
import type { UserProfile, DashboardMetrics } from '@/types';
import type { UpdateProfileInput } from '@/schemas/user';

export const userService = {
  async getProfile(userId: string, currentUserId?: string): Promise<UserProfile | null> {
    const user = await userRepository.getProfileWithCounts(userId);
    if (!user) return null;

    const isFollowing =
      currentUserId && currentUserId !== userId
        ? await followRepository.isFollowing(currentUserId, userId)
        : undefined;

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      fullName: user.fullName,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      website: user.website,
      github: user.github,
      twitter: user.twitter,
      createdAt: user.createdAt,
      followersCount: user._count.followers,
      followingCount: user._count.following,
      postsCount: user._count.posts,
      isFollowing,
    };
  },

  async getProfileByUsername(
    username: string,
    currentUserId?: string,
  ): Promise<UserProfile | null> {
    const user = await userRepository.findByUsername(username);
    if (!user) return null;
    return this.getProfile(user.id, currentUserId);
  },

  async updateProfile(userId: string, data: UpdateProfileInput) {
    return userRepository.update(userId, data);
  },

  async updateAvatar(userId: string, avatarUrl: string) {
    return userRepository.update(userId, { avatarUrl });
  },

  async toggleFollow(followerId: string, followingId: string) {
    if (followerId === followingId) throw new Error('Cannot follow yourself');

    const target = await userRepository.findById(followingId);
    if (!target) throw new Error('User not found');

    const isNowFollowing = await followRepository.toggle(followerId, followingId);

    if (isNowFollowing) {
      await notificationRepository.create({
        type: 'FOLLOW',
        userId: followingId,
        actorId: followerId,
      });
    }

    return isNowFollowing;
  },

  async getDashboardMetrics(userId: string): Promise<DashboardMetrics> {
    const [totalPosts, totalLikes, totalFollowers, totalFollowing] = await Promise.all([
      postRepository.countByAuthor(userId),
      likeRepository.totalLikesReceived(userId),
      followRepository.countFollowers(userId),
      followRepository.countFollowing(userId),
    ]);

    return {
      totalPosts,
      totalLikes,
      totalFollowers,
      totalFollowing,
      recentActivity: [],
    };
  },

  async search(query: string, limit: number, cursor?: string) {
    const users = await userRepository.search(query, limit, cursor);
    const hasMore = users.length > limit;
    const items = hasMore ? users.slice(0, -1) : users;
    return {
      data: items,
      nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
      hasMore,
    };
  },
};
