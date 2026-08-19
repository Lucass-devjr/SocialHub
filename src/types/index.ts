export type UserProfile = {
  id: string;
  email: string;
  username: string;
  fullName: string;
  bio: string | null;
  avatarUrl: string | null;
  website: string | null;
  github: string | null;
  twitter: string | null;
  createdAt: Date;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isFollowing?: boolean;
};

export type PostWithAuthor = {
  id: string;
  content: string;
  imageUrl: string | null;
  authorId: string;
  createdAt: Date;
  author: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl: string | null;
  };
  likesCount: number;
  commentsCount: number;
  isLiked?: boolean;
};

export type CommentWithAuthor = {
  id: string;
  content: string;
  createdAt: Date;
  author: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl: string | null;
  };
};

export type NotificationItem = {
  id: string;
  type: 'FOLLOW' | 'LIKE' | 'COMMENT';
  read: boolean;
  createdAt: Date;
  actor: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl: string | null;
  };
  postId: string | null;
};

export type DashboardMetrics = {
  totalPosts: number;
  totalLikes: number;
  totalFollowers: number;
  totalFollowing: number;
  recentActivity: {
    date: string;
    posts: number;
    likes: number;
  }[];
};

export type PaginatedResponse<T> = {
  data: T[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ApiResponse<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
};
