export type Job = {
  id: string;
  slug: string;
  title: string;
  jd_text: string;
  must_have_skills: string[];
  nice_to_have_skills: string[];
  tools_required: string[];
  location_rule: { allowed_cities?: string[] } | null;
  portfolio_required: boolean;
  min_years: number;
  max_notice_days: number | null;
  disqualifiers: string[];
  scoring_weights: Record<string, number>;
  created_at: string;
};

export type ApplicationStatus = 'New' | 'Shortlisted' | 'Rejected' | 'Called' | 'Interviewed' | 'Hired';
