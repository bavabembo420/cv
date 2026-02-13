import Link from 'next/link';

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl p-8">
      <h1 className="text-3xl font-bold">AI Hiring Intake & Resume Ranking</h1>
      <p className="mt-4 text-slate-600">Use /jobs/[slug] for public applications and /admin/login for admin.</p>
      <div className="mt-6 flex gap-4">
        <Link className="rounded bg-slate-900 px-4 py-2 text-white" href="/admin/login">Admin Login</Link>
      </div>
    </main>
  );
}
