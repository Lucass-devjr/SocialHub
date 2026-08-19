import { Navbar } from '@/components/navbar';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-6 pb-20 md:pb-6">{children}</main>
    </div>
  );
}
