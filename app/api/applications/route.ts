import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
import { MAX_RESUME_BYTES } from '@/lib/constants';

export async function POST(request: Request) {
  const supabase = createServiceClient();
  const formData = await request.formData();
  const resume = formData.get('resume_file') as File;

  if (!resume) return NextResponse.json({ error: 'Resume file is required' }, { status: 400 });
  if (resume.size > MAX_RESUME_BYTES) return NextResponse.json({ error: 'File exceeds 5MB limit' }, { status: 400 });
  if (!['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(resume.type)) {
    return NextResponse.json({ error: 'Only PDF or DOCX allowed' }, { status: 400 });
  }

  const jobId = String(formData.get('job_id'));
  const payload = {
    job_id: jobId,
    full_name: String(formData.get('full_name')),
    phone: String(formData.get('phone')),
    email: String(formData.get('email')),
    city: String(formData.get('city')),
    years_relevant: Number(formData.get('years_relevant')),
    notice_period_days: Number(formData.get('notice_period_days')),
    skills_selected: JSON.parse(String(formData.get('skills_selected') || '[]')),
    portfolio_url: String(formData.get('portfolio_url') || '') || null,
    hard_gate_status: 'PENDING',
    fail_reasons: [],
    status: 'New'
  };

  const ext = resume.name.split('.').pop();
  const filePath = `resumes/${jobId}/${crypto.randomUUID()}.${ext}`;
  const bytes = Buffer.from(await resume.arrayBuffer());
  const { error: uploadError } = await supabase.storage.from('resumes').upload(filePath, bytes, {
    contentType: resume.type,
    upsert: false
  });
  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 400 });

  const { data: appData, error } = await supabase.from('applications').insert({ ...payload, resume_path: filePath }).select('id').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  fetch(`${new URL(request.url).origin}/api/score/${appData.id}`, { method: 'POST' }).catch(() => null);

  return NextResponse.json({ id: appData.id, message: 'Application submitted successfully' });
}
