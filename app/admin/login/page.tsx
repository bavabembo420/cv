'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPublicClient } from '@/lib/supabase';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createPublicClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setError(error.message);
    router.push('/admin/jobs');
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">Admin Login</h1>
      <form className="mt-4 grid gap-3" onSubmit={onSubmit}>
        <input type="email" className="rounded border p-2" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" className="rounded border p-2" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="rounded bg-slate-900 px-4 py-2 text-white">Login</button>
      </form>
      {error && <p className="mt-3 text-red-600">{error}</p>}
    </main>
  );
}
