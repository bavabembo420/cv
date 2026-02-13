import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';

export async function GET(request: Request, { params }: { params: { jobId: string } }) {
  const supabase = createServiceClient();
  const url = new URL(request.url);
  let query = supabase.from('applications').select('*').eq('job_id', params.jobId).order('composite_score', { ascending: false });

  const gate = url.searchParams.get('gate');
  const city = url.searchParams.get('city');
  const minScore = url.searchParams.get('minScore');
  const maxScore = url.searchParams.get('maxScore');

  if (gate) query = query.eq('hard_gate_status', gate);
  if (city) query = query.ilike('city', city);
  if (minScore) query = query.gte('composite_score', Number(minScore));
  if (maxScore) query = query.lte('composite_score', Number(maxScore));

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
