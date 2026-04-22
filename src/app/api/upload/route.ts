import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { supabase } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  // 1. Check if user is logged in
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return Response.json({ error: 'Unauthorized. Please login with Discord first.' }, { status: 401 });
  }

  const userId = (session.user as { id?: string }).id;

  // 2. Parse the form data
  const formData = await request.formData();
  const file = formData.get('file') as File;
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;

  if (!file || !title) {
    return Response.json({ error: 'Missing file or title.' }, { status: 400 });
  }

  // 3. Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return Response.json({ error: 'Invalid file type. Only JPG, PNG, WEBP, GIF allowed.' }, { status: 400 });
  }

  // 4. Upload to Supabase Storage bucket "wallpapers"
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${Date.now()}.${fileExt}`;
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const { error: uploadError } = await supabase.storage
    .from('wallpapers')
    .upload(fileName, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return Response.json({ error: `Upload failed: ${uploadError.message}` }, { status: 500 });
  }

  // 5. Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from('wallpapers')
    .getPublicUrl(fileName);

  // 6. Save metadata to "wallpapers" table in Supabase DB
  const { error: dbError } = await supabase
    .from('wallpapers')
    .insert({
      user_id: userId,
      user_name: session.user.name,
      user_avatar: session.user.image,
      title,
      description,
      image_url: publicUrl,
      file_name: fileName,
    });

  if (dbError) {
    return Response.json({ error: `Database error: ${dbError.message}` }, { status: 500 });
  }

  return Response.json({ success: true, url: publicUrl }, { status: 200 });
}
