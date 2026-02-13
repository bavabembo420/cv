import { Job } from '@/types';

type AppInput = {
  years_relevant: number;
  skills_selected: string[];
  portfolio_url: string | null;
  notice_period_days: number;
  city: string;
};

export function runHardGates(job: Job, application: AppInput, searchableText: string) {
  const failReasons: string[] = [];

  if (application.years_relevant < job.min_years) failReasons.push('Experience below minimum requirement');

  const normalizedSkills = new Set(application.skills_selected.map((s) => s.toLowerCase()));
  const missingMustHaves = (job.must_have_skills || []).filter((s) => !normalizedSkills.has(s.toLowerCase()));
  if (missingMustHaves.length) failReasons.push(`Missing must-have skills: ${missingMustHaves.join(', ')}`);

  if (job.portfolio_required && !application.portfolio_url) failReasons.push('Portfolio URL is required');

  if (job.max_notice_days && application.notice_period_days > job.max_notice_days) failReasons.push('Notice period exceeds maximum allowed');

  const allowedCities = job.location_rule?.allowed_cities?.map((c) => c.toLowerCase()) || [];
  if (allowedCities.length && !allowedCities.includes(application.city.toLowerCase())) {
    failReasons.push('City does not match location requirement');
  }

  const loweredText = searchableText.toLowerCase();
  const disqualifierHit = (job.disqualifiers || []).find((keyword) => loweredText.includes(keyword.toLowerCase()));
  if (disqualifierHit) failReasons.push(`Disqualifier keyword found: ${disqualifierHit}`);

  return {
    status: failReasons.length ? 'FAIL' : 'PASS',
    failReasons
  };
}
