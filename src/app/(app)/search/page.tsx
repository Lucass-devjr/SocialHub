'use client';

import { useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { PostCard } from '@/components/post-card';
import { UserCard } from '@/components/user-card';
import { useAuth } from '@/hooks/use-auth';
import type { PostWithAuthor } from '@/types';
import { cn } from '@/lib/utils';

type SearchTab = 'all' | 'users' | 'posts';
type SearchUser = { id: string; username: string; fullName: string; avatarUrl: string | null; bio?: string | null };

export default function SearchPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<SearchTab>('all');
  const [users, setUsers] = useState<SearchUser[]>([]);
  const [posts, setPosts] = useState<PostWithAuthor[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!query.trim()) return;

      setLoading(true);
      setSearched(true);
      try {
        const params = new URLSearchParams({ q: query.trim(), type: tab });
        const res = await fetch(`/api/search?${params}`);
        const json = await res.json();

        if (tab === 'all') {
          setUsers(json.data?.users?.data ?? []);
          setPosts(json.data?.posts?.data ?? []);
        } else if (tab === 'users') {
          setUsers(json.data?.data ?? []);
          setPosts([]);
        } else {
          setUsers([]);
          setPosts(json.data?.data ?? []);
        }
      } catch {
        setUsers([]);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    },
    [query, tab],
  );

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar usuários e posts..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button type="submit" disabled={loading}>
          Buscar
        </Button>
      </form>

      <div className="flex gap-2">
        {(['all', 'users', 'posts'] as const).map((t) => (
          <Button
            key={t}
            variant="ghost"
            size="sm"
            onClick={() => setTab(t)}
            className={cn(tab === t && 'bg-accent')}
          >
            {t === 'all' ? 'Todos' : t === 'users' ? 'Usuários' : 'Posts'}
          </Button>
        ))}
      </div>

      {loading && <p className="text-center text-sm text-muted-foreground">Buscando...</p>}

      {!loading && searched && users.length === 0 && posts.length === 0 && (
        <p className="py-12 text-center text-muted-foreground">Nenhum resultado encontrado</p>
      )}

      {users.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Usuários</h2>
          <div className="space-y-1 rounded-lg border">
            {users.map((u) => (
              <UserCard key={u.id} user={u} />
            ))}
          </div>
        </div>
      )}

      {posts.length > 0 && (
        <div>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Posts</h2>
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} currentUserId={user?.id} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
