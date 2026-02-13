import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';

export async function GET(_: Request, { params }: { params: { applicationId: string } }) {
  const supabase = createServiceClient();
  const { data, error } = await supabase.from('applications').select('*, jobs(*)').eq('id', params.applicationId).single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });

  const { data: signed } = await supabase.storage.from('resumes').createSignedUrl(data.resume_path, 60 * 10);
  return NextResponse.json({ ...data, resume_url: signed?.signedUrl || null });
}
