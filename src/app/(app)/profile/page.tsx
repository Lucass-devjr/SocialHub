'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { PostCard } from '@/components/post-card';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { PostWithAuthor, UserProfile } from '@/types';
import { formatNumber, generateInitials, formatDate } from '@/utils/format';
import { CalendarDays, Globe, GitBranchIcon as Github } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch('/api/profile')
      .then((r) => r.json())
      .then((json) => setProfile(json.data))
      .finally(() => setLoading(false));
  }, [user]);

  const fetchPosts = useCallback(
    async (cursor?: string) => {
      if (!profile) return { data: [], nextCursor: null, hasMore: false };
      const params = new URLSearchParams({ limit: '10' });
      if (cursor) params.set('cursor', cursor);
      const res = await fetch(`/api/users/${profile.username}/posts?${params}`);
      const json = await res.json();
      return json.data;
    },
    [profile],
  );

  const { items: posts, sentinelRef, setItems } = useInfiniteScroll<PostWithAuthor>(fetchPosts);

  if (loading || !profile) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <Avatar className="h-20 w-20">
              <AvatarImage src={profile.avatarUrl ?? undefined} />
              <AvatarFallback className="text-2xl">
                {generateInitials(profile.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-xl font-bold">{profile.fullName}</h1>
              <p className="text-muted-foreground">@{profile.username}</p>
              {profile.bio && <p className="mt-2 text-sm">{profile.bio}</p>}
              <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground sm:justify-start">
                <span>
                  <strong className="text-foreground">{formatNumber(profile.postsCount)}</strong>{' '}
                  posts
                </span>
                <span>
                  <strong className="text-foreground">
                    {formatNumber(profile.followersCount)}
                  </strong>{' '}
                  seguidores
                </span>
                <span>
                  <strong className="text-foreground">
                    {formatNumber(profile.followingCount)}
                  </strong>{' '}
                  seguindo
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground sm:justify-start">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" />
                  Entrou em {formatDate(profile.createdAt)}
                </span>
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-primary"
                  >
                    <Globe className="h-3 w-3" />
                    Website
                  </a>
                )}
                {profile.github && (
                  <a
                    href={`https://github.com/${profile.github}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-primary"
                  >
                    <Github className="h-3 w-3" />
                    {profile.github}
                  </a>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="font-semibold">Publicações</h2>
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUserId={user?.id}
            onDelete={(id) => setItems((prev) => prev.filter((p) => p.id !== id))}
          />
        ))}
        {posts.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma publicação ainda</p>
        )}
        <div ref={sentinelRef} />
      </div>
    </div>
  );
}
