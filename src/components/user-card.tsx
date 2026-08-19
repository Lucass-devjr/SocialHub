'use client';

import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { generateInitials } from '@/utils/format';

type UserCardProps = {
  user: {
    id: string;
    username: string;
    fullName: string;
    avatarUrl: string | null;
    bio?: string | null;
  };
};

export function UserCard({ user }: UserCardProps) {
  return (
    <Link
      href={`/u/${user.username}`}
      className="flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-accent"
    >
      <Avatar className="h-10 w-10">
        <AvatarImage src={user.avatarUrl ?? undefined} />
        <AvatarFallback>{generateInitials(user.fullName)}</AvatarFallback>
      </Avatar>
      <div className="flex-1 overflow-hidden">
        <p className="text-sm font-semibold">{user.fullName}</p>
        <p className="text-xs text-muted-foreground">@{user.username}</p>
        {user.bio && (
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{user.bio}</p>
        )}
      </div>
    </Link>
  );
}
