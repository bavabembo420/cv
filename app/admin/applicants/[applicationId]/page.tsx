'use client';

import { useEffect, useState } from 'react';

const statuses = ['New', 'Shortlisted', 'Rejected', 'Called', 'Interviewed', 'Hired'];

export default function ApplicantDetailPage({ params }: { params: { applicationId: string } }) {
  const [data, setData] = useState<any>(null);

  const load = () => fetch(`/api/admin/applicants/${params.applicationId}`).then((r) => r.json()).then(setData);
  useEffect(load, [params.applicationId]);

  async function setStatus(status: string) {
    await fetch(`/api/admin/applicants/${params.applicationId}/status`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status }) });
    load();
  }

  if (!data) return <main className="p-8">Loading...</main>;

  return (
    <main className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">{data.full_name}</h1>
      <p className="mt-1">Composite Score: <strong>{data.composite_score ?? '-'}</strong></p>
      {data.resume_url && <a href={data.resume_url} target="_blank" className="mt-3 inline-block text-blue-600">Download Resume</a>}

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <article className="rounded border bg-white p-4"><h2 className="font-semibold">Extracted Profile</h2><pre className="mt-2 whitespace-pre-wrap text-xs">{JSON.stringify(data.extracted_profile, null, 2)}</pre></article>
        <article className="rounded border bg-white p-4"><h2 className="font-semibold">Score Breakdown</h2><pre className="mt-2 whitespace-pre-wrap text-xs">{JSON.stringify(data.score_breakdown, null, 2)}</pre></article>
      </section>

      <section className="mt-6 rounded border bg-white p-4">
        <h2 className="font-semibold">Status</h2>
        <div className="mt-2 flex gap-2">
          {statuses.map((s) => <button key={s} onClick={() => setStatus(s)} className={`rounded px-3 py-1 ${data.status === s ? 'bg-slate-900 text-white' : 'border'}`}>{s}</button>)}
        </div>
      </section>
    </main>
  );
}
