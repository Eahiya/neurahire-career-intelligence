import { describe, it, expect } from 'vitest';
import { planFeatures, perMonth, creditCost } from '../utils/planFeatures';

describe('planFeatures', () => {
  it('derives the free plan from its credits', () => {
    // 50 credits: scans cost 5, interviews 15.
    expect(perMonth('free', 'resume_scan')).toBe(10);
    expect(perMonth('free', 'interview_session')).toBe(3);
    const labels = planFeatures('free').map((f) => f.label);
    expect(labels).toContain('Up to 10 resume scans or 3 interview sessions / month');
  });

  it('gates recruiter simulation to Pro and up', () => {
    const sim = (tier) => planFeatures(tier).find((f) => f.label === 'Recruiter simulation').included;
    expect(sim('free')).toBe(false);
    expect(sim('pro')).toBe(true);
    expect(sim('premium')).toBe(true);
  });

  it('shows Premium as unlimited', () => {
    expect(perMonth('premium', 'resume_scan')).toBeNull();
    expect(planFeatures('premium')[0].label).toBe('Unlimited resume scans and interview sessions');
    expect(creditCost('pro', 'ai_rewrite')).toBe(2);
  });
});
