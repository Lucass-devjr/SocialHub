import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { userRepository } from '@/repositories/user-repository';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const redirectTo = searchParams.get('redirectTo') ?? '/feed';

  if (code) {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const existing = await userRepository.findById(data.user.id);
      if (!existing) {
        const metadata = data.user.user_metadata;
        const email = data.user.email ?? '';
        const username =
          (metadata.preferred_username as string) ??
          email.split('@')[0]?.replace(/[^a-zA-Z0-9_]/g, '') ??
          `user_${Date.now()}`;
        const fullName = (metadata.full_name as string) ?? (metadata.name as string) ?? username;

        await userRepository.create({
          id: data.user.id,
          email,
          username,
          fullName,
        });
      }
      return NextResponse.redirect(`${origin}${redirectTo}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
