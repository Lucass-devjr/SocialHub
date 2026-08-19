import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getUser } from '@/lib/supabase/server';
import { rateLimit, getRateLimitKey } from '@/utils/rate-limit';
import type { ApiResponse } from '@/types';

export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json<ApiResponse<T>>({ success: true, data }, { status });
}

export function errorResponse(error: string, status = 400) {
  return NextResponse.json<ApiResponse>({ success: false, error }, { status });
}

export async function getAuthenticatedUser() {
  const user = await getUser();
  if (!user) throw new Error('Unauthorized');
  return user;
}

export async function withRateLimit(route: string, limit = 30, windowMs = 60_000) {
  const headersList = await headers();
  const ip = headersList.get('x-forwarded-for') ?? headersList.get('x-real-ip') ?? 'anonymous';
  const key = getRateLimitKey(ip, route);
  const result = rateLimit(key, limit, windowMs);
  if (!result.success) {
    throw new Error('Too many requests');
  }
}
