import { NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase';

export async function GET(_: Request, { params }: { params: { slug: string } }) {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from('jobs').select('*').eq('slug', params.slug).single();
  if (error || !data) return NextResponse.json({ error: 'Job not found' }, { status: 404 });
  return NextResponse.json(data);
}
