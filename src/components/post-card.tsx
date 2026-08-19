'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import type { PostWithAuthor } from '@/types';
import { formatRelativeTime, formatNumber, generateInitials } from '@/utils/format';
import { cn } from '@/lib/utils';

type PostCardProps = {
  post: PostWithAuthor;
  currentUserId?: string;
  onDelete?: (postId: string) => void;
};

export function PostCard({ post, currentUserId, onDelete }: PostCardProps) {
  const [liked, setLiked] = useState(post.isLiked ?? false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [isLiking, setIsLiking] = useState(false);

  async function handleLike() {
    if (!currentUserId || isLiking) return;
    setIsLiking(true);

    const wasLiked = liked;
    setLiked(!liked);
    setLikesCount((c) => (liked ? c - 1 : c + 1));

    try {
      const res = await fetch(`/api/posts/${post.id}/like`, { method: 'POST' });
      if (!res.ok) throw new Error();
    } catch {
      setLiked(wasLiked);
      setLikesCount((c) => (wasLiked ? c + 1 : c - 1));
      toast.error('Erro ao curtir post');
    } finally {
      setIsLiking(false);
    }
  }

  async function handleDelete() {
    if (!onDelete) return;
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      onDelete(post.id);
      toast.success('Post deletado');
    } catch {
      toast.error('Erro ao deletar post');
    }
  }

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="flex-row items-center gap-3 space-y-0 pb-3">
        <Link href={`/u/${post.author.username}`}>
          <Avatar className="h-10 w-10">
            <AvatarImage src={post.author.avatarUrl ?? undefined} />
            <AvatarFallback>{generateInitials(post.author.fullName)}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="flex-1">
          <Link
            href={`/u/${post.author.username}`}
            className="text-sm font-semibold hover:underline"
          >
            {post.author.fullName}
          </Link>
          <p className="text-xs text-muted-foreground">
            @{post.author.username} · {formatRelativeTime(post.createdAt)}
          </p>
        </div>
        {currentUserId === post.authorId && onDelete && (
          <Button variant="ghost" size="icon" onClick={handleDelete} className="h-8 w-8 text-muted-foreground hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="pb-3">
        <p className="whitespace-pre-wrap text-sm leading-relaxed">{post.content}</p>
        {post.imageUrl && (
          <div className="relative mt-3 overflow-hidden rounded-lg">
            <Image
              src={post.imageUrl}
              alt="Post image"
              width={600}
              height={400}
              className="w-full object-cover"
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="gap-4 border-t pt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLike}
          disabled={!currentUserId}
          className={cn('gap-2', liked && 'text-red-500')}
        >
          <Heart className={cn('h-4 w-4', liked && 'fill-current')} />
          {formatNumber(likesCount)}
        </Button>
        <Link href={`/post/${post.id}`}>
          <Button variant="ghost" size="sm" className="gap-2">
            <MessageCircle className="h-4 w-4" />
            {formatNumber(post.commentsCount)}
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
