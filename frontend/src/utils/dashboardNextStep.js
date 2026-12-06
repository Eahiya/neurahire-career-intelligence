// Picks the latest result and the single most useful next step for the dashboard.
// `recent` is the history list, newest first.

const STRONG_ATS = 75;

const round = (v) => (typeof v === "number" ? Math.round(v) : null);

export function latestSummary(recent) {
  const latest = recent?.[0];
  if (!latest) return null;
  const previous = recent[1];
  const ats = round(latest.ats_score);
  const prevAts = previous ? round(previous.ats_score) : null;
  return {
    name: latest.resume_name || "Your resume",
    ats,
    final: round(latest.final_score),
    change: ats !== null && prevAts !== null ? ats - prevAts : null,
    date: latest.created_at || null,
    role: (latest.recommended_roles || [])[0] || null,
  };
}

export function nextStep(recent) {
  const latest = recent?.[0];
  if (!latest) {
    return {
      kind: "first",
      title: "Check your first resume",
      body: "Upload a PDF to get your ATS score, the skills a job asks for that your resume doesn't show, and what to change first.",
      cta: "Upload a resume",
      to: "/#analyzer",
    };
  }
  const missing = (latest.missing_skills || []).filter((s) => typeof s === "string" && s.trim());
  if (missing.length > 0) {
    const shown = missing.slice(0, 3).join(", ");
    const more = missing.length > 3 ? ` and ${missing.length - 3} more` : "";
    return {
      kind: "skills",
      title: `Show ${shown}${more}, if you have them`,
      body: "Your last analysis found skills the job asks for that your resume doesn't mention. Add the ones you've really used, then check again.",
      cta: "Check an updated resume",
      to: "/#analyzer",
    };
  }
  if (round(latest.ats_score) !== null && round(latest.ats_score) < STRONG_ATS) {
    return {
      kind: "ats",
      title: "Work through your report's suggestions",
      body: `Your ATS score is ${round(latest.ats_score)}. The suggestions in your last report are the quickest way to raise it.`,
      cta: "Open your reports",
      to: "/my-reports",
    };
  }
  const role = (latest.recommended_roles || [])[0];
  return {
    kind: "interview",
    title: role ? `Practise an interview for ${role}` : "Practise an interview",
    body: "Your resume is in good shape. Practising answers out loud is the next best use of your time.",
    cta: "Start a practice interview",
    to: "/ai-interview",
  };
}
