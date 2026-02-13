'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { DEFAULT_WEIGHTS } from '@/lib/constants';

const emptyJob = {
  title: '', slug: '', jd_text: '', must_have_skills: [], nice_to_have_skills: [], tools_required: [],
  location_rule: null, portfolio_required: false, min_years: 0, max_notice_days: null,
  disqualifiers: [], scoring_weights: DEFAULT_WEIGHTS
};

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [job, setJob] = useState<any>(emptyJob);

  const load = () => fetch('/api/admin/jobs').then((r) => r.json()).then(setJobs);
  useEffect(load, []);

  async function save() {
    await fetch('/api/admin/jobs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(job) });
    setJob(emptyJob); load();
  }

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">Manage Jobs</h1>
      <div className="mt-6 grid gap-3 rounded border bg-white p-4">
        <input className="rounded border p-2" placeholder="Title" value={job.title} onChange={(e) => setJob({ ...job, title: e.target.value })} />
        <input className="rounded border p-2" placeholder="Slug" value={job.slug} onChange={(e) => setJob({ ...job, slug: e.target.value })} />
        <textarea className="rounded border p-2" placeholder="JD text" value={job.jd_text} onChange={(e) => setJob({ ...job, jd_text: e.target.value })} />
        <input className="rounded border p-2" placeholder="Must-have skills (comma separated)" onChange={(e) => setJob({ ...job, must_have_skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} />
        <input className="rounded border p-2" placeholder="Nice-to-have skills" onChange={(e) => setJob({ ...job, nice_to_have_skills: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} />
        <input className="rounded border p-2" placeholder="Tools required" onChange={(e) => setJob({ ...job, tools_required: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} />
        <input className="rounded border p-2" type="number" placeholder="Min years" onChange={(e) => setJob({ ...job, min_years: Number(e.target.value) })} />
        <input className="rounded border p-2" type="number" placeholder="Max notice days" onChange={(e) => setJob({ ...job, max_notice_days: e.target.value ? Number(e.target.value) : null })} />
        <label className="flex items-center gap-2"><input type="checkbox" onChange={(e) => setJob({ ...job, portfolio_required: e.target.checked })} /> Portfolio required</label>
        <textarea className="rounded border p-2 font-mono text-xs" value={JSON.stringify(job.scoring_weights)} onChange={(e) => setJob({ ...job, scoring_weights: JSON.parse(e.target.value) })} />
        <button onClick={save} className="rounded bg-blue-600 px-4 py-2 text-white">Save Job</button>
      </div>

      <h2 className="mt-8 text-xl font-semibold">Existing Jobs</h2>
      <ul className="mt-3 space-y-2">
        {jobs.map((j) => (
          <li key={j.id} className="rounded border bg-white p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{j.title}</p>
                <p className="text-sm text-slate-500">/{j.slug}</p>
              </div>
              <Link className="text-blue-600" href={`/admin/jobs/${j.id}/applicants`}>View Applicants</Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
