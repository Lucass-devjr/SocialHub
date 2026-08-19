import { CreatePostForm } from '@/components/create-post-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Nova publicação',
};

export default function NewPostPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Nova publicação</h1>
      <CreatePostForm />
    </div>
  );
}
