import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';

export async function PATCH(request: Request, { params }: { params: { applicationId: string } }) {
  const { status } = await request.json();
  const supabase = createServiceClient();
  const { error } = await supabase.from('applications').update({ status }).eq('id', params.applicationId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
