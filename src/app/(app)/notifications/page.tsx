'use client';

import { useCallback } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle, UserPlus, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useInfiniteScroll } from '@/hooks/use-infinite-scroll';
import type { NotificationItem } from '@/types';
import { formatRelativeTime, generateInitials } from '@/utils/format';
import { cn } from '@/lib/utils';

const typeConfig = {
  FOLLOW: { icon: UserPlus, label: 'começou a seguir você', color: 'text-blue-500' },
  LIKE: { icon: Heart, label: 'curtiu seu post', color: 'text-red-500' },
  COMMENT: { icon: MessageCircle, label: 'comentou no seu post', color: 'text-green-500' },
} as const;

export default function NotificationsPage() {
  const fetchNotifications = useCallback(async (cursor?: string) => {
    const params = new URLSearchParams({ limit: '20' });
    if (cursor) params.set('cursor', cursor);
    const res = await fetch(`/api/notifications?${params}`);
    const json = await res.json();
    return json.data;
  }, []);

  const { items: notifications, loading, sentinelRef } =
    useInfiniteScroll<NotificationItem>(fetchNotifications);

  async function handleMarkAllRead() {
    try {
      await fetch('/api/notifications', { method: 'PATCH' });
      toast.success('Notificações marcadas como lidas');
    } catch {
      toast.error('Erro ao marcar notificações');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Notificações</h1>
        <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
          Marcar todas como lidas
        </Button>
      </div>

      {notifications.map((n) => {
        const config = typeConfig[n.type];
        const Icon = config.icon;

        return (
          <Card key={n.id} className={cn(!n.read && 'border-primary/20 bg-primary/5')}>
            <CardContent className="flex items-center gap-3 py-3">
              <Link href={`/u/${n.actor.username}`}>
                <Avatar className="h-10 w-10">
                  <AvatarImage src={n.actor.avatarUrl ?? undefined} />
                  <AvatarFallback>{generateInitials(n.actor.fullName)}</AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1">
                <p className="text-sm">
                  <Link href={`/u/${n.actor.username}`} className="font-semibold hover:underline">
                    {n.actor.fullName}
                  </Link>{' '}
                  {config.label}
                </p>
                <p className="text-xs text-muted-foreground">{formatRelativeTime(n.createdAt)}</p>
              </div>
              <Icon className={cn('h-5 w-5', config.color)} />
            </CardContent>
          </Card>
        );
      })}

      {!loading && notifications.length === 0 && (
        <div className="flex flex-col items-center py-12 text-muted-foreground">
          <Bell className="mb-2 h-8 w-8" />
          <p>Nenhuma notificação</p>
        </div>
      )}

      {loading && <p className="text-center text-sm text-muted-foreground">Carregando...</p>}
      <div ref={sentinelRef} />
    </div>
  );
}
