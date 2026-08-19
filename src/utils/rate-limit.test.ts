import { describe, it, expect } from 'vitest';
import { rateLimit, getRateLimitKey } from './rate-limit';

describe('rateLimit', () => {
  it('allows requests within limit', () => {
    const key = `test-${Date.now()}-1`;
    const result = rateLimit(key, 3, 10_000);
    expect(result.success).toBe(true);
    expect(result.remaining).toBe(2);
  });

  it('blocks requests exceeding limit', () => {
    const key = `test-${Date.now()}-2`;
    rateLimit(key, 2, 10_000);
    rateLimit(key, 2, 10_000);
    const result = rateLimit(key, 2, 10_000);
    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it('decrements remaining count', () => {
    const key = `test-${Date.now()}-3`;
    const r1 = rateLimit(key, 5, 10_000);
    const r2 = rateLimit(key, 5, 10_000);
    const r3 = rateLimit(key, 5, 10_000);
    expect(r1.remaining).toBe(4);
    expect(r2.remaining).toBe(3);
    expect(r3.remaining).toBe(2);
  });

  it('provides resetAt timestamp', () => {
    const key = `test-${Date.now()}-4`;
    const result = rateLimit(key, 3, 10_000);
    expect(result.resetAt).toBeGreaterThan(Date.now());
  });
});

describe('getRateLimitKey', () => {
  it('combines ip and route', () => {
    expect(getRateLimitKey('127.0.0.1', '/api/posts')).toBe('127.0.0.1:/api/posts');
  });
});
