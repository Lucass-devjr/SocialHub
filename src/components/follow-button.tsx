'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { UserPlus, UserMinus } from 'lucide-react';

type FollowButtonProps = {
  username: string;
  initialIsFollowing: boolean;
  onToggle?: (isFollowing: boolean) => void;
};

export function FollowButton({ username, initialIsFollowing, onToggle }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [loading, setLoading] = useState(false);

  async function handleToggle() {
    if (loading) return;
    setLoading(true);

    const was = isFollowing;
    setIsFollowing(!isFollowing);

    try {
      const res = await fetch(`/api/users/${username}/follow`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      onToggle?.(json.data.isFollowing);
    } catch (error) {
      setIsFollowing(was);
      toast.error(error instanceof Error ? error.message : 'Erro ao seguir usuário');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant={isFollowing ? 'outline' : 'default'}
      size="sm"
      onClick={handleToggle}
      disabled={loading}
      className="gap-2"
    >
      {isFollowing ? (
        <>
          <UserMinus className="h-4 w-4" />
          Seguindo
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4" />
          Seguir
        </>
      )}
    </Button>
  );
}
