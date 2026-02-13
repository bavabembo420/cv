import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

async function run() {
  const { error } = await supabase.from('jobs').upsert({
    slug: 'senior-fullstack-engineer',
    title: 'Senior Fullstack Engineer',
    jd_text: 'Build full stack products with Next.js, TypeScript, and Postgres.',
    must_have_skills: ['TypeScript', 'Next.js', 'Postgres'],
    nice_to_have_skills: ['Supabase', 'Tailwind CSS'],
    tools_required: ['GitHub', 'Vercel'],
    location_rule: { allowed_cities: ['Bangalore', 'Hyderabad', 'Remote'] },
    portfolio_required: true,
    min_years: 4,
    max_notice_days: 60,
    disqualifiers: ['fake experience', 'plagiarism']
  }, { onConflict: 'slug' });

  if (error) throw error;
  console.log('Seed job created/updated.');
}

run();
