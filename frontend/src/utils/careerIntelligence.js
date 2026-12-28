/**
 * Opportunity summaries built only from data the backend computed:
 * match_score (the user's skills against the job's listed skills) and
 * missing_skills. Nothing here is guessed; unknown stays unknown (null).
 */

const scoreOf = (opp) =>
  typeof opp?.match_score === "number" && Number.isFinite(opp.match_score) ? Math.round(opp.match_score) : null;

export const matchLabel = (score) => {
  if (score === null) return "Unknown";
  if (score >= 80) return "Strong";
  if (score >= 60) return "Partial";
  return "Stretch";
};

/** Per-job summary for an opportunity card. */
export const calculateOpportunityIntelligence = (opportunity) => {
  const score = scoreOf(opportunity);
  const missingSkills = Array.isArray(opportunity?.missing_skills) ? opportunity.missing_skills : [];
  return {
    composedMatchScore: score,
    matchLabel: matchLabel(score),
    missingSkills,
  };
};

/** Feed-wide summary for the sidebar: average match and the most common missing skill. */
export const calculateGlobalIntelligence = (opportunities) => {
  const list = Array.isArray(opportunities) ? opportunities : [];
  const scores = list.map(scoreOf).filter((s) => s !== null);
  const counts = new Map();
  for (const opp of list) {
    const seen = new Set();
    for (const skill of opp?.missing_skills || []) {
      if (typeof skill !== "string" || !skill.trim()) continue;
      const name = skill.trim();
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const entry = counts.get(key) || { name, n: 0 };
      entry.n += 1;
      counts.set(key, entry);
    }
  }
  let primaryGap = null;
  let gapCount = 0;
  for (const { name, n } of counts.values()) {
    if (n > gapCount) { primaryGap = name; gapCount = n; }
  }
  return {
    averageMatch: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
    totalTracked: list.length,
    primaryGap,
    gapCount,
  };
};
