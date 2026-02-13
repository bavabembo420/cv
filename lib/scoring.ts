import OpenAI from 'openai';
import { DEFAULT_WEIGHTS } from './constants';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export type ParsedProfile = {
  skills: string[];
  tools: string[];
  relevant_roles: string[];
  years_relevant_estimate: number;
  project_types: string[];
  summary: string;
  red_flags: string[];
  interview_questions: string[];
};

export type ScoreBreakdown = {
  skill_match: number;
  tool_match: number;
  role_similarity: number;
  experience_strength: number;
  portfolio_relevance: number;
  clarity: number;
  top_reasons: string[];
};

export async function parseResumeWithAI(resumeText: string): Promise<ParsedProfile> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: 'Extract structured profile JSON from resume text.' },
      { role: 'user', content: `Return JSON with keys: skills, tools, relevant_roles, years_relevant_estimate, project_types, summary, red_flags, interview_questions.\nResume:\n${resumeText}` }
    ]
  });
  return JSON.parse(completion.choices[0].message.content || '{}');
}

export async function scoreProfileWithAI(jobSpec: object, profile: ParsedProfile, portfolioUrl?: string | null): Promise<ScoreBreakdown> {
  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0,
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: 'Score candidate-job fit and return strict JSON with requested fields.' },
      { role: 'user', content: `Job: ${JSON.stringify(jobSpec)}\nProfile: ${JSON.stringify(profile)}\nPortfolio URL: ${portfolioUrl || ''}\nReturn keys: skill_match, tool_match, role_similarity, experience_strength, portfolio_relevance, clarity, top_reasons (exactly 3).` }
    ]
  });
  return JSON.parse(completion.choices[0].message.content || '{}');
}

export function computeComposite(score: ScoreBreakdown, weights?: Record<string, number>) {
  const useWeights = { ...DEFAULT_WEIGHTS, ...(weights || {}) };
  const total =
    score.skill_match * useWeights.skill_match +
    score.tool_match * useWeights.tool_match +
    score.role_similarity * useWeights.role_similarity +
    score.experience_strength * useWeights.experience_strength +
    score.portfolio_relevance * useWeights.portfolio_relevance +
    score.clarity * useWeights.clarity;
  return Number(total.toFixed(2));
}
