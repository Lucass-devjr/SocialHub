import { describe, it, expect } from 'vitest';
import { createPostSchema } from './post';

describe('createPostSchema', () => {
  it('accepts valid post', () => {
    const result = createPostSchema.safeParse({ content: 'Hello world!' });
    expect(result.success).toBe(true);
  });

  it('rejects empty content', () => {
    const result = createPostSchema.safeParse({ content: '' });
    expect(result.success).toBe(false);
  });

  it('rejects content exceeding 5000 characters', () => {
    const result = createPostSchema.safeParse({ content: 'a'.repeat(5001) });
    expect(result.success).toBe(false);
  });

  it('accepts content with imageUrl', () => {
    const result = createPostSchema.safeParse({
      content: 'Check this out!',
      imageUrl: 'https://example.com/image.jpg',
    });
    expect(result.success).toBe(true);
  });

  it('accepts null imageUrl', () => {
    const result = createPostSchema.safeParse({
      content: 'Post without image',
      imageUrl: null,
    });
    expect(result.success).toBe(true);
  });
});
