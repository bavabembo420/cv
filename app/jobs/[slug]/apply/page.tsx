'use client';

import { FormEvent, useEffect, useState } from 'react';

export default function ApplyPage({ params }: { params: { slug: string } }) {
  const [job, setJob] = useState<any>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch(`/api/jobs/${params.slug}`).then((r) => r.json()).then(setJob);
  }, [params.slug]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const selectedSkills = Array.from((e.currentTarget.querySelectorAll('input[name="skills"]:checked') as NodeListOf<HTMLInputElement>)).map((el) => el.value);
    formData.set('skills_selected', JSON.stringify(selectedSkills));
    formData.set('job_id', job.id);

    const res = await fetch('/api/applications', { method: 'POST', body: formData });
    const json = await res.json();
    setMessage(json.message || json.error);
    if (res.ok) e.currentTarget.reset();
  }

  if (!job) return <main className="p-8">Loading...</main>;

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-bold">Apply for {job.title}</h1>
      <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
        <input name="full_name" required placeholder="Full Name" className="rounded border p-2" />
        <input name="phone" required placeholder="Phone" className="rounded border p-2" />
        <input type="email" name="email" required placeholder="Email" className="rounded border p-2" />
        <input name="city" required placeholder="City" className="rounded border p-2" />
        <select name="years_relevant" required className="rounded border p-2">{[0,1,2,3,4,5,6,7,8,9,10,12,15].map((y) => <option key={y} value={y}>{y} years</option>)}</select>
        <select name="notice_period_days" required className="rounded border p-2">{[0,15,30,45,60,90].map((d) => <option key={d} value={d}>{d} days</option>)}</select>
        <fieldset className="rounded border p-3">
          <legend className="font-medium">Skills checklist</legend>
          <div className="grid grid-cols-2 gap-2">
            {job.must_have_skills.concat(job.nice_to_have_skills).map((skill: string) => (
              <label key={skill} className="flex items-center gap-2"><input type="checkbox" name="skills" value={skill} />{skill}</label>
            ))}
          </div>
        </fieldset>
        <input name="portfolio_url" placeholder={job.portfolio_required ? 'Portfolio URL (required)' : 'Portfolio URL (optional)'} required={job.portfolio_required} className="rounded border p-2" />
        <input type="file" name="resume_file" required accept=".pdf,.docx" className="rounded border p-2" />
        <button className="rounded bg-blue-600 px-4 py-2 text-white" type="submit">Submit Application</button>
      </form>
      {message && <p className="mt-4">{message}</p>}
    </main>
  );
}
