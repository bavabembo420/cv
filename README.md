# AI Hiring Intake & Resume Ranking (Next.js 14 + Supabase + OpenAI)

Production-ready hiring intake system where candidates apply from a public job page and admins review ranked applicants.

## Tech stack
- Next.js 14 App Router + TypeScript + Tailwind
- Next.js route handlers for API
- Supabase Postgres + Storage + Auth
- OpenAI chat/completions for parsing & scoring resumes
- Vercel-ready

## Repository tree (key files)
```txt
app/
  admin/
    login/page.tsx
    jobs/page.tsx
    jobs/[jobId]/applicants/page.tsx
    applicants/[applicationId]/page.tsx
  api/
    applications/route.ts
    jobs/[slug]/route.ts
    score/[applicationId]/route.ts
    admin/jobs/route.ts
    admin/jobs/[jobId]/applicants/route.ts
    admin/applicants/[applicationId]/route.ts
    admin/applicants/[applicationId]/status/route.ts
  jobs/[slug]/page.tsx
  jobs/[slug]/apply/page.tsx
  layout.tsx
  page.tsx
lib/
  auth.ts
  constants.ts
  hard-gates.ts
  resume.ts
  scoring.ts
  supabase.ts
supabase/migrations/001_init.sql
scripts/seed.ts
middleware.ts
.env.example
```

## Setup
1. Copy `.env.example` to `.env.local` and set values:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `OPENAI_API_KEY`
2. Install deps: `npm install`
3. Apply SQL migration in Supabase SQL editor.
4. Run seed: `npm run seed`
5. Run app: `npm run dev`

## Supabase SQL (single block)
```sql
create extension if not exists "pgcrypto";

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  jd_text text not null,
  must_have_skills text[] not null default '{}',
  nice_to_have_skills text[] not null default '{}',
  tools_required text[] not null default '{}',
  location_rule jsonb,
  portfolio_required boolean not null default false,
  min_years int not null default 0,
  max_notice_days int,
  disqualifiers text[] not null default '{}',
  scoring_weights jsonb not null default '{"skill_match":0.25,"tool_match":0.15,"role_similarity":0.2,"experience_strength":0.15,"portfolio_relevance":0.1,"clarity":0.15}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  full_name text not null,
  phone text not null,
  email text not null,
  city text not null,
  years_relevant int not null,
  notice_period_days int not null,
  skills_selected text[] not null default '{}',
  portfolio_url text,
  resume_path text not null,
  hard_gate_status text not null default 'PENDING',
  fail_reasons text[] not null default '{}',
  extracted_profile jsonb,
  score_breakdown jsonb,
  composite_score numeric(5,2),
  top_reasons text[] not null default '{}',
  status text not null default 'New',
  created_at timestamptz not null default now()
);

alter table public.jobs enable row level security;
alter table public.applications enable row level security;

create policy "public read jobs" on public.jobs for select using (true);
create policy "authenticated manage jobs" on public.jobs for all to authenticated using (true) with check (true);

create policy "public insert applications" on public.applications for insert with check (true);
create policy "authenticated read applications" on public.applications for select to authenticated using (true);
create policy "authenticated update applications" on public.applications for update to authenticated using (true);

insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;
```

## Cursor-ready task checklist (small commits)
1. Scaffold Next.js 14 + TypeScript + Tailwind baseline.
2. Add Supabase clients + env scaffolding.
3. Create schema migration + RLS + storage bucket.
4. Build public job landing page and apply form.
5. Build application submit API with resume upload.
6. Build scoring API (resume extract + hard gates + OpenAI parse + OpenAI score + idempotent updates).
7. Build admin login, job management, applicants ranking, applicant detail + status update.
8. Add seed script and docs.

## Notes
- Resume file size max 5MB.
- PDF image-only resumes are rejected with clear error.
- `/api/score/[applicationId]` can be safely re-run for idempotent updates.
