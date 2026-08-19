import { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { successResponse, errorResponse, getAuthenticatedUser, withRateLimit } from '@/utils/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export async function POST(request: NextRequest) {
  try {
    await withRateLimit('upload', 10, 60_000);
    const user = await getAuthenticatedUser();

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) return errorResponse('No file provided');
    if (file.size > MAX_FILE_SIZE) return errorResponse('File too large (max 5MB)');
    if (!ALLOWED_TYPES.includes(file.type)) return errorResponse('Invalid file type');

    const ext = file.name.split('.').pop() ?? 'jpg';
    const path = `${user.id}/${Date.now()}.${ext}`;

    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.storage.from('uploads').upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

    if (error) return errorResponse(`Upload failed: ${error.message}`);

    const {
      data: { publicUrl },
    } = supabase.storage.from('uploads').getPublicUrl(path);

    return successResponse({ url: publicUrl }, 201);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error';
    if (message === 'Unauthorized') return errorResponse(message, 401);
    if (message === 'Too many requests') return errorResponse(message, 429);
    return errorResponse(message, 500);
  }
}
