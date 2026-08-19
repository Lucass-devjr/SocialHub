import Link from 'next/link';
import { ArrowRight, Users, MessageSquare, Heart, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  { icon: Users, title: 'Conecte-se', description: 'Siga desenvolvedores e construa sua rede' },
  {
    icon: MessageSquare,
    title: 'Compartilhe',
    description: 'Publique ideias, código e projetos',
  },
  { icon: Heart, title: 'Interaja', description: 'Curta e comente nas publicações' },
  { icon: Zap, title: 'Tempo Real', description: 'Notificações instantâneas de atividade' },
];

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <span className="text-xl font-bold tracking-tight">
            Social<span className="text-primary">Hub</span>
          </span>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Entrar
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Criar conta</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
          A rede social para{' '}
          <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            desenvolvedores
          </span>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-muted-foreground">
          Compartilhe projetos, conecte-se com outros devs e construa sua presenca na comunidade.
        </p>
        <div className="mt-10 flex gap-4">
          <Link href="/register">
            <Button size="lg" className="gap-2">
              Comece agora <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <section className="border-t bg-muted/50 px-4 py-20">
        <div className="mx-auto grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, description }) => (
            <div key={title} className="flex flex-col items-center text-center">
              <div className="mb-4 rounded-lg bg-primary/10 p-3">
                <Icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t px-4 py-8 text-center text-sm text-muted-foreground">
        <p>SocialHub &copy; {new Date().getFullYear()} &mdash; Projeto de portfólio</p>
      </footer>
    </main>
  );
}
