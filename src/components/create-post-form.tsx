'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ImagePlus, Send, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter } from '@/components/ui/card';

export function CreatePostForm() {
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setImageUrl(json.data.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao enviar imagem');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim(), imageUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success('Post publicado!');
      router.push('/feed');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao publicar');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardContent className="pt-6">
          <Textarea
            placeholder="O que está acontecendo?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[120px] resize-none border-0 text-base focus-visible:ring-0"
            maxLength={5000}
          />
          {imageUrl && (
            <div className="relative mt-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt="Preview" className="max-h-64 rounded-lg object-cover" />
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute right-2 top-2 h-6 w-6"
                onClick={() => setImageUrl(null)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          )}
          <div className="mt-2 text-right text-xs text-muted-foreground">
            {content.length}/5000
          </div>
        </CardContent>
        <CardFooter className="justify-between border-t pt-4">
          <label className="cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              disabled={uploading}
            />
            <span className="inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium hover:bg-accent">
              <ImagePlus className="h-4 w-4" />
              {uploading ? 'Enviando...' : 'Imagem'}
            </span>
          </label>
          <Button type="submit" size="sm" disabled={!content.trim() || submitting} className="gap-2">
            <Send className="h-4 w-4" />
            {submitting ? 'Publicando...' : 'Publicar'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
