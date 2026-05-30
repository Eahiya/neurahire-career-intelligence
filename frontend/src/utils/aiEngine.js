// =========================================
// src/utils/aiEngine.js — ✅ Fixed Export Version
// Local AI Resume Generator (mock-based)
// =========================================

// Helper delay function
const delay = (ms) => new Promise((res) => setTimeout(res, ms));

// === Resume Summary Generator
export const getAISummary = async ({ name, role, tone, level }) => {
  await delay(1200);

  const toneMap = {
    professional: "structured and result-oriented",
    creative: "imaginative and story-driven",
    impactful: "assertive and data-backed",
  };
  const toneDesc = toneMap[tone] || "professional";
  const intro = name ? `${name} — ` : "";
  const roleText = role || "Software Engineer";

  const summary = `${intro}${roleText} who takes a ${toneDesc} approach to solving challenges.`;
  let detail = "";

  switch (level) {
    case "Student / Fresher":
      detail =
        "A passionate learner with strong fundamentals and academic projects demonstrating curiosity, discipline, and hands-on exploration.";
      break;
    case "Junior":
      detail =
        "An early-career professional who’s contributed to small teams, enhanced features, and delivered reliable results with mentorship guidance.";
      break;
    case "Mid-Level":
      detail =
        "A proven contributor capable of owning end-to-end modules, improving performance, and mentoring peers for delivery excellence.";
      break;
    default:
      detail =
        "An experienced professional driving innovation, technical excellence, and impactful business outcomes at scale.";
  }

  return `${summary} ${detail}`;
};

// === Skill Generator
export const getAISkills = async (role) => {
  await delay(1000);
  const r = (role || "").toLowerCase();
  if (r.includes("frontend"))
    return ["HTML", "CSS", "JavaScript", "React", "Next.js", "Tailwind", "Git"];
  if (r.includes("backend"))
    return ["Node.js", "Express", "MongoDB", "SQL", "REST APIs", "Authentication"];
  if (r.includes("data"))
    return ["Python", "SQL", "Pandas", "Power BI", "Data Cleaning", "Statistics"];
  if (r.includes("ml") || r.includes("ai"))
    return ["Python", "TensorFlow", "Scikit-learn", "Deep Learning", "NumPy"];
  return ["Problem Solving", "Teamwork", "Communication", "Adaptability", "Git"];
};

// === Experience Generator
export const getAIExperience = async (role, level) => {
  await delay(800);
  const base = role || "Software Developer";
  if (level === "Student / Fresher")
    return [
      `Developed academic ${base} projects applying core concepts.`,
      "Built a portfolio demonstrating analytical and coding skills.",
    ];
  if (level === "Junior")
    return [
      `Contributed to ${base} projects with clear deliverables.`,
      "Collaborated in agile sprints, ensuring on-time feature delivery.",
    ];
  if (level === "Mid-Level")
    return [
      `Owned ${base} modules and optimized performance for scalability.`,
      "Refactored key components reducing bug count by 30%.",
    ];
  return [
    `Led ${base} teams to deliver robust solutions and mentor developers.`,
    "Architected and deployed production-ready systems improving reliability by 25%.",
  ];
};

// === Achievements Generator
export const getAIAchievements = async (role, level) => {
  await delay(600);
  const list = [];
  const r = (role || "").toLowerCase();
  if (r.includes("frontend"))
    list.push("Improved UI load times by 40% via code optimization.");
  if (r.includes("data"))
    list.push("Created dashboards uncovering key business insights.");
  if (r.includes("backend"))
    list.push("Built REST APIs serving 10k+ monthly users.");
  if (r.includes("ai"))
    list.push("Trained ML models achieving 90% accuracy on test datasets.");
  if (level === "Student / Fresher")
    list.push("Secured top rank in university-level coding hackathon.");
  return list.length
    ? list
    : ["Recognized for leadership and consistent project delivery."];
};

// === ✅ Full AI Resume Generator (main export)
export const generateFullAIResume = async (params) => {
  const [summary, skills, experience, achievements] = await Promise.all([
    getAISummary(params),
    getAISkills(params.role),
    getAIExperience(params.role, params.level),
    getAIAchievements(params.role, params.level),
  ]);
  return { summary, skills, experience, achievements };
};
