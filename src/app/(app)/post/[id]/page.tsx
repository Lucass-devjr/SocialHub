'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PostCard } from '@/components/post-card';
import { CommentList } from '@/components/comment-list';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import type { PostWithAuthor } from '@/types';

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [post, setPost] = useState<PostWithAuthor | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/posts/${id}`)
      .then((r) => r.json())
      .then((json) => setPost(json.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-48 w-full rounded-lg" />
        <Skeleton className="h-32 w-full rounded-lg" />
      </div>
    );
  }

  if (!post) {
    return <p className="py-12 text-center text-muted-foreground">Post não encontrado</p>;
  }

  return (
    <div className="space-y-6">
      <PostCard post={post} currentUserId={user?.id} />
      <CommentList postId={post.id} isAuthenticated={!!user} />
    </div>
  );
}
