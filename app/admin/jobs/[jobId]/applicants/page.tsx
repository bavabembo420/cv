'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function ApplicantsPage({ params }: { params: { jobId: string } }) {
  const [items, setItems] = useState<any[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    fetch(`/api/admin/jobs/${params.jobId}/applicants${query ? `?${query}` : ''}`).then((r) => r.json()).then(setItems);
  }, [params.jobId, query]);

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Ranked Applicants</h1>
      <div className="mt-4 flex gap-2">
        <button className="rounded border px-3 py-1" onClick={() => setQuery('gate=PASS')}>PASS only</button>
        <button className="rounded border px-3 py-1" onClick={() => setQuery('gate=FAIL')}>FAIL only</button>
        <button className="rounded border px-3 py-1" onClick={() => setQuery('')}>Clear</button>
      </div>
      <table className="mt-4 w-full border-collapse bg-white">
        <thead><tr className="border-b text-left"><th>#</th><th>Name</th><th>Score</th><th>Gate</th><th>Reasons</th><th>Status</th><th>Date</th></tr></thead>
        <tbody>
          {items.map((a, idx) => (
            <tr key={a.id} className="border-b align-top">
              <td>{idx + 1}</td>
              <td><Link className="text-blue-600" href={`/admin/applicants/${a.id}`}>{a.full_name}</Link></td>
              <td>{a.composite_score ?? '-'}</td>
              <td>{a.hard_gate_status}</td>
              <td>{(a.fail_reasons || a.top_reasons || []).join(' • ')}</td>
              <td>{a.status}</td>
              <td>{new Date(a.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
