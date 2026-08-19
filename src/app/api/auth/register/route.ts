import { NextRequest } from 'next/server';
import { registerSchema } from '@/schemas/auth';
import { userRepository } from '@/repositories/user-repository';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { successResponse, errorResponse, withRateLimit } from '@/utils/api';

export async function POST(request: NextRequest) {
  try {
    await withRateLimit('auth/register', 5, 60_000);

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? 'Validation error');
    }

    const { email, password, username, fullName } = parsed.data;

    const isAvailable = await userRepository.isUsernameAvailable(username);
    if (!isAvailable) {
      return errorResponse('Username already taken');
    }

    const supabase = await createServerSupabaseClient();
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username, full_name: fullName } },
    });

    if (authError) {
      return errorResponse(authError.message);
    }

    if (authData.user) {
      await userRepository.create({
        id: authData.user.id,
        email,
        username,
        fullName,
      });
    }

    return successResponse({ user: authData.user }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
