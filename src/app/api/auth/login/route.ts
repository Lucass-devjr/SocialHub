import { NextRequest } from 'next/server';
import { loginSchema } from '@/schemas/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { successResponse, errorResponse, withRateLimit } from '@/utils/api';

export async function POST(request: NextRequest) {
  try {
    await withRateLimit('auth/login', 10, 60_000);

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? 'Validation error');
    }

    const { email, password } = parsed.data;
    const supabase = await createServerSupabaseClient();

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return errorResponse('Invalid email or password', 401);
    }

    return successResponse({ user: data.user, session: data.session });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
