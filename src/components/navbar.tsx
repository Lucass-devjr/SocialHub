'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Bell, User, PlusSquare, BarChart3, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/feed', label: 'Feed', icon: Home },
  { href: '/search', label: 'Buscar', icon: Search },
  { href: '/notifications', label: 'Notificações', icon: Bell },
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/feed" className="text-xl font-bold tracking-tight">
          Social<span className="text-primary">Hub</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent',
                pathname === href ? 'bg-accent text-accent-foreground' : 'text-muted-foreground',
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href="/new-post">
            <Button size="sm" className="gap-2">
              <PlusSquare className="h-4 w-4" />
              <span className="hidden sm:inline">Publicar</span>
            </Button>
          </Link>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.user_metadata?.avatar_url} />
                  <AvatarFallback>
                    {(user.user_metadata?.full_name ?? user.email ?? 'U')[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onSelect={() => (window.location.href = '/profile')}
                className="flex cursor-pointer items-center gap-2"
              >
                <User className="h-4 w-4" />
                Meu Perfil
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => (window.location.href = '/dashboard')}
                className="flex cursor-pointer items-center gap-2"
              >
                <BarChart3 className="h-4 w-4" />
                Dashboard
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={signOut}
                className="flex cursor-pointer items-center gap-2 text-destructive"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card md:hidden">
        <div className="flex items-center justify-around py-2">
          {navLinks.map(({ href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'rounded-lg p-2 transition-colors',
                pathname === href ? 'text-primary' : 'text-muted-foreground',
              )}
            >
              <Icon className="h-5 w-5" />
            </Link>
          ))}
          <Link href="/profile" className="rounded-lg p-2 text-muted-foreground">
            <User className="h-5 w-5" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
