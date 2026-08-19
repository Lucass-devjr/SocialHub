'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { PostCard } from '@/components/post-card';
import { FollowButton } from '@/components/follow-button';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';
import { useAuth } from '@/hooks/use-auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { PostWithAuthor, UserProfile } from '@/types';
import { formatNumber, generateInitials, formatDate } from '@/utils/format';
import { CalendarDays, Globe, GitBranchIcon as Github } from 'lucide-react';

export default function UserProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/users/${username}`)
      .then((r) => r.json())
      .then((json) => setProfile(json.data))
      .finally(() => setLoading(false));
  }, [username]);

  const fetchPosts = useCallback(
    async (cursor?: string) => {
      const params = new URLSearchParams({ limit: '10' });
      if (cursor) params.set('cursor', cursor);
      const res = await fetch(`/api/users/${username}/posts?${params}`);
      const json = await res.json();
      return json.data;
    },
    [username],
  );

  const { items: posts, sentinelRef } = useInfiniteScroll<PostWithAuthor>(fetchPosts);

  if (loading) {
    return <Skeleton className="h-48 w-full rounded-lg" />;
  }

  if (!profile) {
    return <p className="py-12 text-center text-muted-foreground">Usuário não encontrado</p>;
  }

  const isOwnProfile = user?.id === profile.id;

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
              <div className="flex items-center justify-center gap-3 sm:justify-start">
                <h1 className="text-xl font-bold">{profile.fullName}</h1>
                {!isOwnProfile && user && profile.isFollowing !== undefined && (
                  <FollowButton username={profile.username} initialIsFollowing={profile.isFollowing} />
                )}
              </div>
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
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                    <Globe className="h-3 w-3" />
                    Website
                  </a>
                )}
                {profile.github && (
                  <a href={`https://github.com/${profile.github}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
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
          <PostCard key={post.id} post={post} currentUserId={user?.id} />
        ))}
        {posts.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma publicação ainda</p>
        )}
        <div ref={sentinelRef} />
      </div>
    </div>
  );
}
