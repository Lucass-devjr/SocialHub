'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Send } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';
import type { CommentWithAuthor } from '@/types';
import { formatRelativeTime, generateInitials } from '@/utils/format';

type CommentListProps = {
  postId: string;
  isAuthenticated: boolean;
};

export function CommentList({ postId, isAuthenticated }: CommentListProps) {
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(
    async (cursor?: string) => {
      const params = new URLSearchParams({ limit: '20' });
      if (cursor) params.set('cursor', cursor);
      const res = await fetch(`/api/posts/${postId}/comments?${params}`);
      const json = await res.json();
      return json.data;
    },
    [postId],
  );

  const { items: comments, loading, sentinelRef, setItems } = useInfiniteScroll<CommentWithAuthor>(fetchComments);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment.trim() }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setItems((prev) => [...prev, json.data]);
      setNewComment('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao comentar');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold">Comentários</h3>

      {isAuthenticated && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Textarea
            placeholder="Escreva um comentário..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="min-h-[60px] resize-none"
            maxLength={1000}
          />
          <Button type="submit" size="icon" disabled={!newComment.trim() || submitting}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      )}

      <div className="space-y-3">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3">
            <Link href={`/u/${comment.author.username}`}>
              <Avatar className="h-8 w-8">
                <AvatarImage src={comment.author.avatarUrl ?? undefined} />
                <AvatarFallback className="text-xs">
                  {generateInitials(comment.author.fullName)}
                </AvatarFallback>
              </Avatar>
            </Link>
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <Link href={`/u/${comment.author.username}`} className="text-sm font-semibold hover:underline">
                  {comment.author.fullName}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(comment.createdAt)}
                </span>
              </div>
              <p className="mt-1 text-sm">{comment.content}</p>
            </div>
          </div>
        ))}
      </div>

      {loading && <p className="text-center text-sm text-muted-foreground">Carregando...</p>}
      <div ref={sentinelRef} />
    </div>
  );
}
