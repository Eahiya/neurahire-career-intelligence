// What each plan really includes, computed from the credit costs the backend
// charges (src/data/planCredits.json mirrors backend/app/billing_plans.py).
import planCredits from "../data/planCredits.json";

const UNLIMITED = -1;

// Rows of the "What credits buy" table, in the order shown.
export const CREDIT_ACTIONS = [
  { key: "resume_scan", label: "Resume scan" },
  { key: "interview_session", label: "Interview session" },
  { key: "cover_letter", label: "Cover letter" },
  { key: "ai_rewrite", label: "AI rewrite (bullet, paragraph or tone)" },
  { key: "role_optimizer", label: "Role guide" },
  { key: "opportunity_insight", label: "Job match insight" },
  { key: "career_trajectory", label: "Career trajectory" },
  { key: "recruiter_simulation", label: "Recruiter simulation" },
];

export function monthlyCredits(tier) {
  return planCredits.monthly_credits[tier];
}

export function creditCost(tier, action) {
  return planCredits.credit_costs[tier]?.[action];
}

/** How many of one action a full month of credits pays for (null = unlimited). */
export function perMonth(tier, action) {
  const credits = monthlyCredits(tier);
  if (credits === UNLIMITED) return null;
  return Math.floor(credits / creditCost(tier, action));
}

/** Plan card lines (the credit allowance is shown under the price).
 * Only things the backend actually provides or limits. */
export function planFeatures(tier) {
  const credits = monthlyCredits(tier);
  const unlimited = credits === UNLIMITED;
  const recruiterSim = tier !== "free"; // the only plan-gated feature (Pro and up)
  return [
    {
      label: unlimited
        ? "Unlimited resume scans and interview sessions"
        : `Up to ${perMonth(tier, "resume_scan")} resume scans or ${perMonth(tier, "interview_session")} interview sessions / month`,
      included: true,
    },
    { label: "Cover letters, AI rewrites and role guides", included: true },
    { label: "Career dashboard and job matching", included: true },
    { label: "Recruiter simulation", included: recruiterSim },
  ];
}
