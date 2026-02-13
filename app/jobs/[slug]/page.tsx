import Link from 'next/link';
import { createPublicClient } from '@/lib/supabase';

export default async function JobPage({ params }: { params: { slug: string } }) {
  const supabase = createPublicClient();
  const { data: job } = await supabase.from('jobs').select('*').eq('slug', params.slug).single();

  if (!job) return <main className="p-8">Job not found.</main>;

  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-bold">{job.title}</h1>
      <p className="mt-4 whitespace-pre-wrap">{job.jd_text}</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div>
          <h2 className="font-semibold">Must-have Skills</h2>
          <ul className="list-disc pl-5">{job.must_have_skills.map((s: string) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div>
          <h2 className="font-semibold">Nice-to-have Skills</h2>
          <ul className="list-disc pl-5">{job.nice_to_have_skills.map((s: string) => <li key={s}>{s}</li>)}</ul>
        </div>
      </div>
      <p className="mt-4">Location Rule: {JSON.stringify(job.location_rule) || 'Any'}</p>
      <Link href={`/jobs/${params.slug}/apply`} className="mt-6 inline-block rounded bg-blue-600 px-4 py-2 text-white">Apply Now</Link>
    </main>
  );
}
