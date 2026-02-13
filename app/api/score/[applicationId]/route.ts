import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
import { extractResumeText } from '@/lib/resume';
import { runHardGates } from '@/lib/hard-gates';
import { computeComposite, parseResumeWithAI, scoreProfileWithAI } from '@/lib/scoring';

export async function POST(_: Request, { params }: { params: { applicationId: string } }) {
  const supabase = createServiceClient();
  const { data: application, error } = await supabase
    .from('applications')
    .select('*, jobs(*)')
    .eq('id', params.applicationId)
    .single();

  if (error || !application) return NextResponse.json({ error: 'Application not found' }, { status: 404 });

  const { data: fileData, error: fileError } = await supabase.storage.from('resumes').download(application.resume_path);
  if (fileError || !fileData) return NextResponse.json({ error: 'Resume download failed' }, { status: 400 });

  try {
    const arrayBuf = await fileData.arrayBuffer();
    const resumeText = await extractResumeText(application.resume_path, Buffer.from(arrayBuf));
    const searchableText = `${resumeText}\n${application.skills_selected.join(' ')}`;

    const hardGate = runHardGates(application.jobs, application, searchableText);
    if (hardGate.status === 'FAIL') {
      await supabase.from('applications').update({
        hard_gate_status: 'FAIL',
        fail_reasons: hardGate.failReasons,
        composite_score: 0,
        top_reasons: []
      }).eq('id', params.applicationId);
      return NextResponse.json({ status: 'FAIL', reasons: hardGate.failReasons });
    }

    const parsed = await parseResumeWithAI(resumeText);
    const scored = await scoreProfileWithAI(application.jobs, parsed, application.portfolio_url);
    const composite = computeComposite(scored, application.jobs.scoring_weights);

    await supabase.from('applications').update({
      hard_gate_status: 'PASS',
      fail_reasons: [],
      extracted_profile: parsed,
      score_breakdown: scored,
      composite_score: composite,
      top_reasons: scored.top_reasons
    }).eq('id', params.applicationId);

    return NextResponse.json({ status: 'PASS', composite });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Scoring failed';
    await supabase.from('applications').update({ hard_gate_status: 'FAIL', fail_reasons: [message] }).eq('id', params.applicationId);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
