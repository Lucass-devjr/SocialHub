'use client';

import { useCallback, useState } from 'react';
import { PostCard } from '@/components/post-card';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { PostWithAuthor } from '@/types';
import { cn } from '@/lib/utils';

type FeedType = 'all' | 'following';

export default function FeedPage() {
  const { user } = useAuth();
  const [feedType, setFeedType] = useState<FeedType>('all');

  const fetchPosts = useCallback(
    async (cursor?: string) => {
      const params = new URLSearchParams({ limit: '10' });
      if (cursor) params.set('cursor', cursor);
      if (feedType === 'following') params.set('feed', 'following');
      const res = await fetch(`/api/posts?${params}`);
      const json = await res.json();
      return json.data;
    },
    [feedType],
  );

  const { items: posts, loading, sentinelRef, setItems } = useInfiniteScroll<PostWithAuthor>(fetchPosts);

  function handleDelete(postId: string) {
    setItems((prev) => prev.filter((p) => p.id !== postId));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setFeedType('all')}
          className={cn(feedType === 'all' && 'bg-accent')}
        >
          Para você
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setFeedType('following')}
          className={cn(feedType === 'following' && 'bg-accent')}
        >
          Seguindo
        </Button>
      </div>

      <div className="space-y-4">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUserId={user?.id}
            onDelete={handleDelete}
          />
        ))}

        {loading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-16 w-full" />
            </div>
          ))}

        {!loading && posts.length === 0 && (
          <p className="py-12 text-center text-muted-foreground">
            {feedType === 'following'
              ? 'Siga pessoas para ver posts aqui'
              : 'Nenhum post ainda. Seja o primeiro!'}
          </p>
        )}

        <div ref={sentinelRef} />
      </div>
    </div>
  );
}
