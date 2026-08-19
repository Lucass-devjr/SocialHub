import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema } from './auth';

describe('loginSchema', () => {
  it('accepts valid credentials', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'password123',
    });
    expect(result.success).toBe(false);
  });

  it('rejects short password', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: '123',
    });
    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('accepts valid registration data', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      username: 'testuser',
      fullName: 'Test User',
    });
    expect(result.success).toBe(true);
  });

  it('rejects username with special characters', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      username: 'test@user!',
      fullName: 'Test User',
    });
    expect(result.success).toBe(false);
  });

  it('rejects short username', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      username: 'ab',
      fullName: 'Test User',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty full name', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      username: 'testuser',
      fullName: 'A',
    });
    expect(result.success).toBe(false);
  });

  it('accepts username with underscores and numbers', () => {
    const result = registerSchema.safeParse({
      email: 'test@example.com',
      password: 'password123',
      username: 'test_user_123',
      fullName: 'Test User',
    });
    expect(result.success).toBe(true);
  });
});
