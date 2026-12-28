// What the Role Optimizer sends about the user's resume.

const MAX_PROFILE_SKILLS = 60;

/** The parts of a resume analysis the optimizer uses to tailor its guide. */
export function profileFromAnalysis(data) {
  const a = data?.data || data;
  if (!a) return null;
  const list = (v) => (Array.isArray(v) ? v.filter((s) => typeof s === "string" && s.trim()).slice(0, MAX_PROFILE_SKILLS) : []);
  const profile = {
    detected_role: typeof a.detected_role === "string" ? a.detected_role.slice(0, 200) : null,
    matched_skills: list(a.matched_skills),
    missing_skills: list(a.missing_skills),
  };
  return profile.detected_role || profile.matched_skills.length || profile.missing_skills.length ? profile : null;
}
