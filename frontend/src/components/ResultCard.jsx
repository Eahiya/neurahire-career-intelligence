// ============================================
// ResultCard.jsx — Premium Career Dashboard View
// Industry-Grade tabbed view with advanced parsing
// ============================================
import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart2, ShieldAlert, Zap, Layers, Activity, FileText, Briefcase, Eye, ShieldCheck, Download, Code, Award, Info, CheckCircle2, RotateCcw, AlertTriangle, Sparkles, User2, MessageSquare, Target, ChevronRight, Plus, Minus, Check, Lock } from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import AIFallbackState from "./AIFallbackState";

const BLACKLIST = new Set([
  "and", "with", "from", "this", "that", "will", "have", "your",
  "we", "you", "our", "job", "description", "looking", "preferred",
  "skills", "responsibilities", "requirements", "team", "company",
  "experience", "ability", "knowledge", "apply", "hands-on", "student",
  "role", "candidate", "position", "work", "duties", "collaborate",
  "teamwork", "flexible", "motivated", "the", "for", "a", "an", "of", "to", "in"
]);

function parseGuidance(s, index) {
  let clean = s.replace(/^[\u{1F300}-\u{1FFFF}✅🚀💡]/u, "").trim();
  const boldMatch = clean.match(/^\*\*(.*?)\*\*/);
  let title = `Action Recommendation ${index + 1}`;
  let desc = clean;
  
  if (boldMatch) {
    title = boldMatch[1].replace(/:$/, "").trim();
    desc = clean.replace(/^\*\*(.*?)\*\*/, "").replace(/^:\s*/, "").trim();
  }
  
  let impact = "High";
  const descLower = desc.toLowerCase();
  if (descLower.includes("dashboard") || descLower.includes("project") || descLower.includes("system") || descLower.includes("model")) {
    impact = "High";
  } else if (descLower.includes("cert") || descLower.includes("course") || descLower.includes("degree") || descLower.includes("impact")) {
    impact = "Medium";
  } else if (descLower.includes("keyword") || descLower.includes("align") || descLower.includes("format") || descLower.includes("font")) {
    impact = "High";
  } else if (descLower.includes("python") || descLower.includes("sql") || descLower.includes("api")) {
    impact = "High";
  }
  
  return { title, desc, impact, action: "Optimize" };
}

function categorizeGap(skill) {
  const s = skill.toLowerCase().trim();
  const criticalList = ["python", "sql", "react", "javascript", "typescript", "aws", "docker", "kubernetes", "machine learning", "c++", "java", "go", "golang", "rust"];
  const recommendedList = ["fastapi", "postgres", "postgresql", "mongodb", "git", "pandas", "numpy", "power bi", "tableau", "scikit-learn", "tensorflow", "pytorch", "flask", "django", "next.js", "tailwind", "css", "html", "rest api"];

  if (criticalList.some(kw => s.includes(kw))) return "Critical";
  if (recommendedList.some(kw => s.includes(kw))) return "Recommended";
  return "Optional";
}

function filterSkills(skills) {
  if (!Array.isArray(skills)) return [];
  const unique = [];
  const seen = new Set();

  skills.forEach(s => {
    if (!s) return;
    const clean = s.trim().replace(/[.,;:*]/g, '');
    const lower = clean.toLowerCase();

    // Filter out low-confidence, short, or blacklisted tokens
    if (clean.length < 2 || BLACKLIST.has(lower) || /^\d+$/.test(clean)) {
      return;
    }

    if (!seen.has(lower)) {
      seen.add(lower);
      unique.push(clean);
    }
  });

  return unique;
}

function parseSuggestion(s) {
  let cleanStr = s.replace(/\*\*/g, '');

  // Extract first emoji
  const emojiMatch = cleanStr.match(/^([\uD800-\uDBFF][\uDC00-\uDFFF]|\p{Emoji_Presentation}|\p{Emoji}\uFE0F|\p{Emoji})/u);
  const emoji = emojiMatch ? emojiMatch[0] : "💡";

  let text = cleanStr.replace(emoji, '').trim();

  let category = "General Strategy";
  let description = text;

  const colonIdx = text.indexOf(":");
  if (colonIdx !== -1) {
    category = text.substring(0, colonIdx).trim();
    description = text.substring(colonIdx + 1).trim();
  }

  let impact = "Medium";
  let time = "1–2 days";
  let priority = "Recommended";

  const lowerDesc = description.toLowerCase();
  if (lowerDesc.includes("missing") || lowerDesc.includes("gap") || lowerDesc.includes("critical")) {
    impact = "High";
    time = "2–3 days";
    priority = "Critical";
  } else if (lowerDesc.includes("dashboard") || lowerDesc.includes("model") || lowerDesc.includes("backend") || lowerDesc.includes("service")) {
    impact = "High";
    time = "3–5 days";
    priority = "High";
  } else if (lowerDesc.includes("quantify") || lowerDesc.includes("star") || lowerDesc.includes("enhancement") || lowerDesc.includes("bullet")) {
    impact = "High";
    time = "1 day";
    priority = "High";
  } else if (lowerDesc.includes("general strategy")) {
    impact = "Medium";
    time = "2 hours";
    priority = "Recommended";
  }

  let title = category;
  const lowerCat = category.toLowerCase();
  if (lowerCat.includes("data/analytics") || lowerCat.includes("analytics")) title = "Dashboard Project";
  else if (lowerCat.includes("ai/ml") || lowerCat.includes("ai")) title = "AI/ML Model Project";
  else if (lowerCat.includes("backend")) title = "Backend Service";
  else if (lowerCat.includes("frontend")) title = "Frontend Interface";
  else if (lowerCat.includes("evidence")) title = "Evidence Project";
  else if (lowerCat.includes("profile") || lowerCat.includes("enhancement")) title = "Resume Refinement";
  else if (lowerCat.includes("skill")) title = "Skill Integration";
  else if (lowerCat.includes("general")) title = "Impact Metrics";

  return {
    emoji,
    title,
    category,
    description,
    impact,
    time,
    priority
  };
}

// --- HEURISTIC ENGINES (PREMIUM FEATURES) ---

function generateRadarData(ats, sim, conf, missingSkills) {
  const penalty = Math.min(missingSkills.length * 5, 20);
  return [
    { subject: 'Technical Depth', A: Math.max(sim - penalty, 40), fullMark: 100 },
    { subject: 'Problem Solving', A: Math.max((conf + ats) / 2, 50), fullMark: 100 },
    { subject: 'Communication', A: ats, fullMark: 100 },
    { subject: 'Domain Expertise', A: conf, fullMark: 100 },
    { subject: 'Leadership', A: Math.max(conf - 10, 30), fullMark: 100 },
  ];
}

function calculateSeniorityTier(confidence, ats) {
  const score = (confidence + ats) / 2;
  if (score > 85) return { tier: "Lead / Staff", val: 95, color: "#8b5cf6", next: "Principal", diff: 5 };
  if (score > 70) return { tier: "Senior", val: 75, color: "#10b981", next: "Lead", diff: 10 };
  if (score > 50) return { tier: "Mid-Level", val: 55, color: "#f59e0b", next: "Senior", diff: 15 };
  return { tier: "Junior", val: 30, color: "#6366f1", next: "Mid-Level", diff: 20 };
}

function detectRedFlags(ats, read, similarity, gaps) {
  const flags = [];
  if (read < 50) flags.push({ title: "Formatting Fatigue", desc: "Dense text blocks detected. Recruiters skim for 6 seconds and will skip massive paragraphs.", type: "visual" });
  if (ats < 60) flags.push({ title: "Passive Language / Vague Metrics", desc: "Lack of strong action verbs and quantifiable impact (STAR method).", type: "content" });
  if (gaps > 4) flags.push({ title: "High Skill Deficit", desc: `Missing ${gaps} expected requirements signals a steep onboarding curve.`, type: "gap" });
  if (similarity < 40) flags.push({ title: "Relevancy Disconnect", desc: "Profile reads too generic. Fails to echo the specific terminology of the target role.", type: "content" });
  
  if (flags.length === 0) flags.push({ title: "Clean Profile", desc: "No major subconscious red flags detected by the simulation engine.", type: "clean" });
  return flags.slice(0, 3);
}

function generateInterviewQuestions(missingSkills) {
  const questions = [];
  missingSkills.slice(0, 3).forEach(skill => {
    const s = skill.toLowerCase();
    if (s.includes("sql") || s.includes("database")) {
      questions.push({ q: `We rely heavily on ${skill}. Can you walk me through how you'd optimize a slow-running query in production?`, strategy: `Pivot to a time you worked with large datasets, even if it was pandas or Excel, focusing on data hygiene.` });
    } else if (s.includes("aws") || s.includes("cloud") || s.includes("azure")) {
      questions.push({ q: `I see a gap in ${skill}. How would you design a scalable architecture for sudden traffic spikes?`, strategy: `Discuss fundamental system design principles and express eagerness to learn their specific cloud provider.` });
    } else if (s.includes("python") || s.includes("java") || s.includes("react")) {
      questions.push({ q: `You don't have explicit experience with ${skill}. How quickly can you ramp up to commit production code?`, strategy: `Highlight your ability to learn quickly by pointing to another language/framework you mastered rapidly.` });
    } else {
      questions.push({ q: `The role requires strong ${skill} skills, which seem missing. How will you compensate for this?`, strategy: `Acknowledge the gap confidently, then immediately pivot to a highly transferable skill that solves the same core problem.` });
    }
  });
  
  if (questions.length === 0) {
    questions.push({ q: "What is your most significant technical achievement?", strategy: "Since there are no major skill gaps, use this to double down on your biggest impact metric using the STAR method."});
  }
  return questions;
}

function MetricPill({ label, value, accent = "#6366f1" }) {
  const pct = Math.round(value ?? 0);
  return (
    <div className="rc-metric">
      <span className="rc-metric__label">{label}</span>
      <strong className="rc-metric__value" style={{ color: accent }}>{pct}%</strong>
    </div>
  );
}

export default function ResultCard(props) {
  if (!props.data) return null;
  return <ResultCardInner {...props} />;
}

function ResultCardInner({ data, onReset }) {
  const result = data.data || data;

  const ats_score = result.ats_score ?? 0;
  const similarity_score = result.similarity_score ?? 0;
  const ai_score = result.ai_score ?? 0;
  const readability_score = result.readability_score ?? 0;

  // Hydrate lists with safe defaults
  const matched_skills = useMemo(() => filterSkills(result.matched_skills ?? []).slice(0, 10), [result.matched_skills]);
  const raw_missing_skills = useMemo(() => filterSkills(result.missing_skills ?? result.gaps ?? []), [result.missing_skills, result.gaps]);

  const raw_suggestions = result.suggestions ?? [];
  const parsed_suggestions = useMemo(() => {
    return raw_suggestions.map(parseSuggestion).slice(0, 5);
  }, [raw_suggestions]);

  const [tab, setTab] = useState("candidate");
  const [expandedGaps, setExpandedGaps] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  // Trigger cinematic scan when switching to recruiter tab
  useEffect(() => {
    if (tab === "recruiter") {
      setIsScanning(true);
      const timer = setTimeout(() => setIsScanning(false), 3500);
      return () => clearTimeout(timer);
    }
  }, [tab]);

  const confidence_score = result.role_evidence_explanation?.confidence_score ?? 0;

  // Group Gaps dynamically
  const groupedGaps = useMemo(() => {
    const categorized = { Critical: [], Recommended: [], Optional: [] };
    raw_missing_skills.forEach(skill => {
      categorized[categorizeGap(skill)].push(skill);
    });
    return categorized;
  }, [raw_missing_skills]);

  const flatGapsList = useMemo(() => {
    return [
      ...groupedGaps.Critical.map(s => ({ name: s, cat: "Critical" })),
      ...groupedGaps.Recommended.map(s => ({ name: s, cat: "Recommended" })),
      ...groupedGaps.Optional.map(s => ({ name: s, cat: "Optional" }))
    ];
  }, [groupedGaps]);

  const radarData = useMemo(() => generateRadarData(ats_score, similarity_score, confidence_score, raw_missing_skills), [ats_score, similarity_score, confidence_score, raw_missing_skills]);
  const seniorityTier = useMemo(() => calculateSeniorityTier(confidence_score, ats_score), [confidence_score, ats_score]);
  const redFlags = useMemo(() => detectRedFlags(ats_score, readability_score, similarity_score, raw_missing_skills.length), [ats_score, readability_score, similarity_score, raw_missing_skills.length]);
  const interviewQuestions = useMemo(() => generateInterviewQuestions(raw_missing_skills), [raw_missing_skills]);

  const displayedGaps = expandedGaps ? flatGapsList : flatGapsList.slice(0, 6);
  const hiddenGapsCount = flatGapsList.length - 6;

  const verdict = useMemo(() => {
    if (raw_missing_skills.length >= 5) {
      return { text: "Needs Stronger Alignment", cls: "rc-verdict--bad" };
    }
    if (confidence_score >= 60 && raw_missing_skills.length < 4) {
      return { text: "Worth a Closer Look", cls: "rc-verdict--warn" };
    }
    if (ats_score >= 80 && confidence_score >= 70 && raw_missing_skills.length < 2) {
      return { text: "Strong First Impression", cls: "rc-verdict--good" };
    }
    if (ats_score >= 80) {
      return { text: "Strong First Impression", cls: "rc-verdict--good" };
    } else if (ats_score >= 58) {
      return { text: "Worth a Closer Look", cls: "rc-verdict--warn" };
    } else {
      return { text: "Likely to Be Skipped", cls: "rc-verdict--bad" };
    }
  }, [ats_score, confidence_score, raw_missing_skills]);

  const frictionSignals = useMemo(() => {
    const r = [];
    if (ats_score < 55) r.push({ text: "Estimated ATS readability is low; standardized formatting may improve parser retention.", sev: "high" });
    if (similarity_score < 35) r.push({ text: "Limited semantic overlap detected with core job description terminology.", sev: "high" });
    if (raw_missing_skills.length >= 5) {
      r.push({ text: "A significant number of core technical expectations are currently missing.", sev: "high" });
    } else if (raw_missing_skills.length >= 3) {
      r.push({ text: "Several expected skills are missing from standard guidelines.", sev: "medium" });
    }
    if (readability_score < 45) r.push({ text: "Dense layout structure detected; this can create visual friction during a 6-second skim.", sev: "medium" });
    if (!r.length) r.push({ text: "No immediate structural friction points detected.", sev: "low" });
    return r;
  }, [ats_score, similarity_score, readability_score, raw_missing_skills]);

  const strategicGuidance = useMemo(() => {
    const suggestions = data.suggestions || [];
    if (suggestions.length > 0) {
      return suggestions.map((s, idx) => parseGuidance(s, idx));
    }
    
    // Fallback if LLM fails to provide suggestions
    const g = [];
    if (ats_score < 55) g.push({ title: "ATS Friction Detected", desc: "Your technical summary is unoptimized. Standardize section headers to ensure parsing.", impact: "High", action: "Fix Layout" });
    else if (ats_score < 80) g.push({ title: "ATS Optimization Possible", desc: "Minor parsing friction. Consider removing complex formatting or columns.", impact: "Medium", action: "Simplify" });

    if (similarity_score < 35) g.push({ title: "Semantic Gap", desc: "The resume lacks core terminology from the job description. Inject missing keywords organically.", impact: "High", action: "Add Keywords" });

    if (raw_missing_skills.length >= 5) {
      g.push({ title: "Critical Skill Deficit", desc: `Missing ${raw_missing_skills.length} core technical requirements. Consider highlighting transferable skills.`, impact: "High", action: "Review Skills" });
    } else if (raw_missing_skills.length >= 2) {
      g.push({ title: "Skill Gap Detected", desc: "You are competitive, but missing a few expected skills. Be prepared to address these in interviews.", impact: "Medium", action: "Prepare Answers" });
    }

    if (readability_score < 50) g.push({ title: "Low Skimmability", desc: "Dense text blocks detected. Recruiters spend 6 seconds per resume—use more bullet points.", impact: "High", action: "Add Bullets" });

    if (!g.length) g.push({ title: "Strong Baseline Profile", desc: "No immediate friction points detected. Profile demonstrates clear visual hierarchy and alignment.", impact: "Low", action: "Continue" });
    return g.slice(0, 4); // Keep UI clean
  }, [ats_score, similarity_score, readability_score, raw_missing_skills, data.suggestions]);

  return (
    <div className="rc-wrapper">
      <motion.section
        className="rc"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
      >
        {/* Tabs Layout */}
      <div className="rc-tabs">
        <button
          className={`rc-tab ${tab === "candidate" ? "rc-tab--active" : ""}`}
          onClick={() => setTab("candidate")}
        >
          <User2 size={14} /> Candidate Dashboard
        </button>
        <button
          className={`rc-tab ${tab === "recruiter" ? "rc-tab--active rc-tab--danger" : ""}`}
          onClick={() => setTab("recruiter")}
        >
          <Briefcase size={14} /> Simulated Manager Evaluation
        </button>
      </div>

      <AnimatePresence mode="wait">
        {tab === "candidate" ? (
          <motion.div
            key="candidate"
            className="rc-body"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Phase 5 Metrics Matrix */}
            <div className="rc-metrics-row">
              <MetricPill label="Estimated ATS Readability" value={ats_score} accent="#6366f1" />
              <MetricPill label="Keyword Alignment" value={similarity_score} accent="#10b981" />
              <MetricPill label="AI Relevance Factor" value={ai_score} accent="#f59e0b" />
              <MetricPill label="Readability Health" value={readability_score} accent="#8b5cf6" />
            </div>

            <div className="ds-divider" />

            {/* NEW PREMIUM ROW: Competency Bars & Seniority */}
            <div className="rc-premium-row">
              <div className="rc-premium-card radar-card">
                <h3 className="rc-skill-heading">📊 Core Competency Profile</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                  {radarData.map((item, idx) => (
                    <div key={idx} style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.85rem', color: '#cbd5e1', fontWeight: '500' }}>
                        <span>{item.subject}</span>
                        <span>{Math.round(item.A)}%</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.round(item.A)}%` }}
                          transition={{ duration: 1.2, delay: idx * 0.1, ease: "easeOut" }}
                          style={{ 
                            background: "linear-gradient(90deg, #6366f1, #818cf8)",
                            height: "100%",
                            borderRadius: "99px",
                            boxShadow: "0 0 10px rgba(99,102,241,0.4)"
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rc-premium-card seniority-card">
                <h3 className="rc-skill-heading">🚀 Market Value Predictor</h3>
                <div className="seniority-gauge-container">
                  <div className="seniority-header">
                    <span className="tier-label" style={{ color: seniorityTier.color }}>{seniorityTier.tier} Tier</span>
                    <span className="tier-next">Next: {seniorityTier.next}</span>
                  </div>
                  <div className="seniority-track">
                    <motion.div 
                      className="seniority-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${seniorityTier.val}%` }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      style={{ background: seniorityTier.color }}
                    />
                  </div>
                  <p className="seniority-desc">Based on your impact metrics and technical depth, you are currently positioned as a <strong>{seniorityTier.tier}</strong> candidate. Bridge {seniorityTier.diff} critical skill gaps to reach {seniorityTier.next} level compensation.</p>
                </div>
              </div>
            </div>

            <div className="ds-divider" />

            {/* Left Aligned Skills Section */}
            <div className="rc-skills-row">
              <div className="rc-skill-col">
                <h3 className="rc-skill-heading rc-skill-heading--matched">✅ Matched Core Competencies</h3>
                {matched_skills.length > 0 ? (
                  <div className="rc-tag-row">
                    {matched_skills.map((s, i) => (
                      <span key={i} className="ds-pill matched">{s}</span>
                    ))}
                  </div>
                ) : (
                  <p className="rc-empty">No primary skills matched yet.</p>
                )}
              </div>

              <div className="rc-skill-col">
                <h3 className="rc-skill-heading rc-skill-heading--missing">⚠️ Skill Gaps (Grouped & Filtered)</h3>
                {flatGapsList.length > 0 ? (
                  <div className="rc-tag-row">
                    {displayedGaps.map((item, i) => (
                      <span key={i} className={`ds-pill missing gap-${item.cat.toLowerCase()}`}>
                        {item.name} <em className="rc-skill-cat-label">{item.cat}</em>
                      </span>
                    ))}

                    {!expandedGaps && hiddenGapsCount > 0 && (
                      <button
                        type="button"
                        className="rc-expand-btn"
                        onClick={() => setExpandedGaps(true)}
                      >
                        <Plus size={10} /> {hiddenGapsCount} more
                      </button>
                    )}

                    {expandedGaps && (
                      <button
                        type="button"
                        className="rc-expand-btn"
                        onClick={() => setExpandedGaps(false)}
                      >
                        <Minus size={10} /> Show less
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="rc-empty">No critical gaps identified.</p>
                )}
              </div>
            </div>

            {/* PHASE 3: AI ACTION PLAN REDESIGN */}
            {parsed_suggestions.length > 0 && (
              <>
                <div className="ds-divider" />
                <div className="rc-suggestions">
                  <div className="rc-suggestions-header">
                    <Sparkles size={16} className="rc-sugg-sparkle" />
                    <div>
                      <h3 className="rc-sugg-heading">🧠 Actionable Career Progression Plan</h3>
                      <p className="rc-sugg-subheading">Concrete project recommendations and resume structure calibration steps</p>
                    </div>
                  </div>

                  {/* Compact Cards Grid */}
                  <div className="rc-action-grid">
                    {parsed_suggestions.map((card, i) => (
                      <motion.div
                        key={i}
                        className="rc-action-card"
                        whileHover={{ y: -3, scale: 1.01 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div className="rc-card-top">
                          <span className="rc-card-emoji">{card.emoji}</span>
                          <h4 className="rc-card-title">{card.title}</h4>
                        </div>
                        <p className="rc-card-desc">{card.description}</p>
                        <div className="rc-card-meta">
                          <span className={`rc-badge rc-badge--priority priority-${card.priority.toLowerCase()}`}>
                            {card.priority}
                          </span>
                          <span className="rc-meta-item">⏱️ {card.time}</span>
                          <span className="rc-meta-item">⚡ Impact: <strong>{card.impact}</strong></span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="recruiter"
            className="rc-body"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            {isScanning ? (
              <div className="rs-scanner">
                <div className="rs-scanner-core" />
                <h3 className="rs-scanner-title">Simulated Manager Evaluation Engine</h3>
                <p className="rs-scanner-sub">Simulating real-time profile evaluation...</p>
                <div className="rs-scanner-stages">
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="rs-stage"><span className="rs-dot"></span> Scanning visual hierarchy & formatting...</motion.div>
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4 }} className="rs-stage"><span className="rs-dot"></span> Extracting ATS semantic graph...</motion.div>
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.5 }} className="rs-stage"><span className="rs-dot"></span> Synthesizing hiring manager confidence...</motion.div>
                </div>
                <div className="rs-scanner-bar">
                  <motion.div className="rs-scanner-fill" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 3.5, ease: "linear" }} />
                </div>
              </div>
            ) : (
              <motion.div className="rs-cockpit" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
                {/* Top Row: Survivability Diagnostics */}
                <div className="rs-metrics-grid">
                  <div className="rs-metric-card">
                    <div className="rs-metric-lbl">Estimated ATS Readability</div>
                    <div className="rs-metric-val" style={{ color: ats_score > 75 ? '#34d399' : ats_score > 55 ? '#fbbf24' : '#f87171' }}>{ats_score}%</div>
                    <div className="rs-metric-sub">
                        {ats_score > 75 
                          ? "Formatting supports major semantic parsers."
                          : "Formatting commonly causes parser friction."}
                    </div>
                  </div>
                  <div className="rs-metric-card">
                    <div className="rs-metric-lbl">Scan Retention</div>
                    <div className="rs-metric-val" style={{ color: readability_score > 60 ? '#818cf8' : readability_score > 40 ? '#fbbf24' : '#f87171' }}>{readability_score}%</div>
                    <div className="rs-metric-sub">6-second skim survival</div>
                  </div>
                  <div className="rs-metric-card">
                    <div className="rs-metric-lbl">Semantic Role Overlap</div>
                    <div className="rs-metric-val" style={{ color: confidence_score > 70 ? '#10b981' : confidence_score > 50 ? '#f59e0b' : '#f87171' }}>{confidence_score}%</div>
                    <div className="rs-metric-sub">Calculated profile fit</div>
                  </div>
                </div>

                <div className="rs-main-grid">
                  {/* Left Col: Visual Scan Heatmap */}
                  <div className="rs-heatmap-panel">
                    <h4 className="rs-panel-title"><ShieldCheck size={15}/> Simulated AI Scan Heatmap</h4>
                    <div className="rs-heatmap-resume">
                      <div className="rs-hm-header">
                         <div className="rs-hm-name" />
                         <div className="rs-hm-contact" />
                      </div>
                      <div className="rs-hm-section">
                         <div className="rs-hm-title" />
                         <div className="rs-hm-line glow-green" style={{ width: "80%" }}/>
                         <div className="rs-hm-line glow-green" style={{ width: "90%" }}/>
                         <div className={`rs-hm-line ${readability_score < 50 ? 'glow-orange' : 'glow-green'}`} style={{ width: "70%" }}/>
                      </div>
                      <div className="rs-hm-section">
                         <div className="rs-hm-title" />
                         <div className={`rs-hm-line ${ats_score < 70 ? 'glow-red' : 'glow-green'}`} style={{ width: "85%" }}/>
                         <div className="rs-hm-line glow-green" style={{ width: "60%" }}/>
                      </div>
                      <div className="rs-hm-section">
                         <div className="rs-hm-title" />
                         <div className="rs-hm-tags">
                           <div className="rs-hm-tag tag-green" />
                           <div className="rs-hm-tag tag-green" />
                           <div className={`rs-hm-tag ${raw_missing_skills.length > 2 ? 'tag-red' : 'tag-green'}`} />
                           <div className={`rs-hm-tag ${raw_missing_skills.length > 4 ? 'tag-orange' : 'tag-green'}`} />
                         </div>
                      </div>
                      <div className="rs-hm-scanline" />
                    </div>
                    <div className="rs-hm-legend">
                      <span><span className="hm-dot dot-green"/> Optimal</span>
                      <span><span className="hm-dot dot-orange"/> Friction</span>
                      <span><span className="hm-dot dot-red"/> High Risk</span>
                    </div>
                  </div>

                  {/* Right Col: Strategic Guidance */}
                  <div className="rs-strategy-panel">
                    <h4 className="rs-panel-title"><Sparkles size={15}/> Strategic Optimization Guidance</h4>
                    <div className="rs-strategy-list">
                      {strategicGuidance.map((g, i) => (
                        <motion.div key={i} className="rs-strategy-card" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }}>
                          <div className="rs-strat-top">
                            <span className={`rs-strat-impact impact-${g.impact.toLowerCase()}`}>{g.impact} Priority</span>
                            <span className="rs-strat-action">{g.action}</span>
                          </div>
                          <h5 className="rs-strat-title">{g.title}</h5>
                          <p className="rs-strat-desc">{g.desc}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* NEW PREMIUM ROW: Recruiter Features */}
                <div className="rs-premium-grid">
                  <div className="rs-redflags-panel">
                    <h4 className="rs-panel-title"><AlertTriangle size={15} color="#ef4444"/> Subconscious "Red Flags"</h4>
                    <p className="rs-panel-subtitle">Simulation of biases a human recruiter might trigger on.</p>
                    <div className="rs-flags-list">
                      {redFlags.map((flag, i) => (
                        <div key={i} className={`rs-flag-card flag-${flag.type}`}>
                          <div className="rs-flag-header">
                            {flag.type === 'clean' ? <CheckCircle2 size={16} color="#10b981"/> : <ShieldAlert size={16} />}
                            <h5>{flag.title}</h5>
                          </div>
                          <p>{flag.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rs-interview-panel">
                    <h4 className="rs-panel-title"><Target size={15} color="#f59e0b"/> AI Interview Predictor</h4>
                    <p className="rs-panel-subtitle">Based on your skill gaps, expect these high-pressure questions.</p>
                    <div className="rs-interview-list">
                      {interviewQuestions.map((iq, i) => (
                        <div key={i} className="rs-interview-card">
                          <div className="rs-iq-q">
                            <span className="rs-iq-icon">Q</span>
                            <p>"{iq.q}"</p>
                          </div>
                          <div className="rs-iq-a">
                            <span className="rs-iq-icon strat">A</span>
                            <p><strong>Deflection Strategy:</strong> {iq.strategy}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rc-actions">
        <button onClick={onReset} className="ds-btn-ghost"><RotateCcw size={14} /> Reset & Upload New Profile</button>
      </div>

      <style>{`
        .rc-wrapper {
          max-width: 1100px;
          margin: 2rem auto;
          padding: 0 1.5rem;
        }

        .rc { 
          width: 100%;
          background: rgba(255, 255, 255, 0.03); 
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08); 
          border-radius: 16px; 
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
          overflow: hidden; 
        }

        /* Tabs */
        .rc-tabs { 
          display: flex; 
          border-bottom: 1px solid rgba(255, 255, 255, 0.06); 
        }
        .rc-tab {
          flex: 1; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          gap: 8px;
          padding: 1.1rem; 
          background: none; 
          border: none; 
          cursor: pointer;
          font-size: 0.85rem; 
          font-weight: 700; 
          color: #a1a1aa;
          transition: all 0.15s; 
          border-bottom: 2px solid transparent; 
          margin-bottom: -1px;
        }
        .rc-tab:hover { 
          color: #ffffff; 
          background: rgba(255, 255, 255, 0.02); 
        }
        .rc-tab--active { 
          color: #ffffff; 
          border-bottom-color: #6366f1; 
        }
        .rc-tab--danger.rc-tab--active { 
          color: #f87171; 
          border-bottom-color: #ef4444; 
        }

        /* Body */
        .rc-body { 
          padding: 2rem; 
          display: flex; 
          flex-direction: column; 
          gap: 1.5rem; 
        }

        /* Metrics */
        .rc-metrics-row { 
          display: flex; 
          gap: 1rem; 
          flex-wrap: wrap; 
        }
        .rc-metric { 
          flex: 1; 
          min-width: 130px; 
          background: rgba(255, 255, 255, 0.015); 
          border: 1px solid rgba(255, 255, 255, 0.05); 
          border-radius: 12px; 
          padding: 1rem 0.75rem; 
          text-align: center; 
        }
        .rc-metric__label { 
          display: block; 
          font-size: 0.72rem; 
          color: #a1a1aa; 
          margin-bottom: 4px; 
          font-weight: 600; 
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .rc-metric__value { 
          font-family: 'Space Grotesk', sans-serif; 
          font-size: 1.6rem; 
          font-weight: 800; 
          letter-spacing: -0.02em; 
        }

        /* Skills Left Aligned Layout */
        .rc-skills-row { 
          display: grid; 
          grid-template-columns: 1fr 1fr; 
          gap: 2rem; 
          text-align: left;
        }
        .rc-skill-col { 
          display: flex; 
          flex-direction: column; 
          align-items: flex-start;
          gap: 0.75rem; 
        }
        .rc-skill-heading { 
          font-size: 0.85rem; 
          font-weight: 700; 
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #e4e4e7; 
        }
        .rc-tag-row { 
          display: flex; 
          flex-wrap: wrap; 
          gap: 0.5rem; 
          justify-content: flex-start;
        }
        .rc-empty { 
          font-size: 0.825rem; 
          color: #71717a; 
        }
        .rc-skill-cat-label {
          font-size: 0.62rem;
          font-style: normal;
          text-transform: uppercase;
          background: rgba(255, 255, 255, 0.1);
          color: #e4e4e7;
          padding: 1px 3px;
          border-radius: 3px;
          margin-left: 4px;
        }

        .rc-expand-btn {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #a1a1aa;
          font-size: 0.72rem;
          font-weight: bold;
          padding: 0.3rem 0.6rem;
          border-radius: 99px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 3px;
        }
        .rc-expand-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          color: #ffffff;
        }

        /* Grouped Gaps badges styling */
        .gap-critical {
          border-color: rgba(239, 68, 68, 0.25) !important;
          background: rgba(239, 68, 68, 0.06) !important;
          color: #fca5a5 !important;
        }
        .gap-recommended {
          border-color: rgba(245, 158, 11, 0.25) !important;
          background: rgba(245, 158, 11, 0.06) !important;
          color: #fde047 !important;
        }
        .gap-optional {
          border-color: rgba(129, 140, 248, 0.25) !important;
          background: rgba(129, 140, 248, 0.06) !important;
          color: #c7d2fe !important;
        }

        /* ==========================================================================
           PHASE 3: COMPACT ACTION PLAN CARDS REDESIGN
           ========================================================================== */
        .rc-suggestions {
          text-align: left;
        }
        .rc-suggestions-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
        }
        .rc-sugg-sparkle {
          color: #818cf8;
          flex-shrink: 0;
        }
        .rc-sugg-heading { 
          font-size: 1.05rem; 
          font-weight: 700; 
          color: #ffffff; 
          margin: 0;
        }
        .rc-sugg-subheading {
          font-size: 0.78rem;
          color: #a1a1aa;
          margin: 2px 0 0 0;
        }

        .rc-action-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 1rem;
        }

        .rc-action-card {
          background: rgba(255, 255, 255, 0.015);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          padding: 1.1rem;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.65rem;
          transition: all 0.2s ease;
        }
        .rc-action-card:hover {
          background: rgba(255, 255, 255, 0.035);
          border-color: rgba(99, 102, 241, 0.2);
        }

        .rc-card-top {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .rc-card-emoji {
          font-size: 1.1rem;
        }
        .rc-card-title {
          font-size: 0.88rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0;
        }

        .rc-card-desc {
          font-size: 0.8rem;
          color: #d4d4d8;
          line-height: 1.5;
          margin: 0;
          text-align: left;
        }

        .rc-card-meta {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.6rem;
          margin-top: auto;
          padding-top: 0.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.04);
          width: 100%;
          font-size: 0.72rem;
          color: #a1a1aa;
        }

        .rc-badge {
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          padding: 2px 6px;
          border-radius: 4px;
        }
        
        .priority-critical {
          background: rgba(239, 68, 68, 0.15);
          color: #fca5a5;
        }
        .priority-high {
          background: rgba(245, 158, 11, 0.15);
          color: #fde047;
        }
        .priority-recommended {
          background: rgba(129, 140, 248, 0.15);
          color: #c7d2fe;
        }

        .rc-meta-item {
          display: flex;
          align-items: center;
          gap: 3px;
        }

        /* Recruiter View Customizations */
        .rc-recruiter-header { 
          display: flex; 
          align-items: center; 
          gap: 8px; 
          font-size: 0.9rem; 
          font-weight: 700; 
          color: #ffffff; 
          text-align: left;
        }
        .rc-recruiter-sub { 
          font-size: 0.78rem; 
          font-weight: 400; 
          color: #a1a1aa; 
        }
        .rc-verdict { 
          display: flex; 
          align-items: center; 
          gap: 10px; 
          padding: 1rem 1.25rem; 
          border-radius: 10px; 
          font-size: 0.88rem; 
          margin-top: 0.25rem; 
          text-align: left;
        }
        .rc-verdict--good { 
          background: rgba(16, 185, 129, 0.08); 
          border: 1px solid rgba(16, 185, 129, 0.2); 
          color: #34d399; 
        }
        .rc-verdict--warn { 
          background: rgba(245, 158, 11, 0.08); 
          border: 1px solid rgba(245, 158, 11, 0.2); 
          color: #fbbf24; 
        }
        .rc-verdict--bad  { 
          background: rgba(239, 68, 68, 0.08);  
          border: 1px solid rgba(239, 68, 68, 0.2);  
          color: #f87171; 
        }
        .rc-reject-panel { 
          background: rgba(239, 68, 68, 0.02); 
          border: 1px solid rgba(239, 68, 68, 0.1); 
          border-radius: 12px; 
          padding: 1.25rem; 
          text-align: left;
        }
        .rc-reject-title { 
          font-size: 0.88rem; 
          font-weight: 700; 
          color: #ffffff; 
          margin-bottom: 0.85rem; 
        }
        .rc-reject-list { 
          list-style: none; 
          display: flex; 
          flex-direction: column; 
          gap: 0.65rem; 
          padding: 0;
          margin: 0;
        }
        .rc-reject-item { 
          display: flex; 
          align-items: flex-start; 
          gap: 10px; 
          font-size: 0.825rem; 
          color: #d4d4d8; 
          line-height: 1.5; 
        }
        .rc-reject-dot { 
          width: 6px; 
          height: 6px; 
          border-radius: 50%; 
          flex-shrink: 0; 
          margin-top: 6px; 
        }
        .rc-reject-item--high   .rc-reject-dot { background: #ef4444; }
        .rc-reject-item--medium .rc-reject-dot { background: #f59e0b; }
        .rc-reject-item--low    .rc-reject-dot { background: #6366f1; }

        /* Actions */
        .rc-actions { 
          padding: 1.25rem 2rem; 
          border-top: 1px solid rgba(255, 255, 255, 0.06); 
          display: flex; 
          justify-content: flex-start; 
        }

        @media (max-width: 768px) { 
          .rc-skills-row { 
            grid-template-columns: 1fr; 
            gap: 1.5rem;
          } 
          .rc-metrics-row {
            gap: 0.75rem;
          }
          .rc-metric {
            padding: 0.75rem;
          }
          .rc-action-grid {
            grid-template-columns: 1fr;
          }
        }

        /* ==========================================================================
           RECRUITER COCKPIT REDESIGN (rs- namespace)
           ========================================================================== */
        
        /* Loading Scanner */
        .rs-scanner {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 4rem 2rem; text-align: center;
        }
        .rs-scanner-core {
          width: 48px; height: 48px; border-radius: 50%;
          background: radial-gradient(circle, #6366f1 20%, #4f46e5 80%);
          box-shadow: 0 0 30px rgba(99, 102, 241, 0.6);
          animation: pulseCore 1.5s infinite ease-in-out;
          margin-bottom: 1.5rem;
        }
        .rs-scanner-title { font-size: 1.25rem; font-weight: 800; color: #fff; margin: 0 0 0.5rem 0; letter-spacing: -0.02em; }
        .rs-scanner-sub { font-size: 0.85rem; color: #818cf8; margin: 0 0 2rem 0; font-weight: 500; }
        .rs-scanner-stages { display: flex; flex-direction: column; gap: 0.75rem; align-items: flex-start; margin: 0 auto 2rem; max-width: 300px; text-align: left; }
        .rs-stage { font-size: 0.8rem; color: #cbd5e1; display: flex; align-items: center; gap: 8px; font-weight: 500; }
        .rs-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #10b981; box-shadow: 0 0 8px #10b981; animation: blink 1s infinite; }
        .rs-scanner-bar { width: 100%; max-width: 400px; height: 4px; background: rgba(255,255,255,0.05); border-radius: 4px; overflow: hidden; margin: 0 auto; }
        .rs-scanner-fill { height: 100%; background: linear-gradient(90deg, #6366f1, #818cf8); }

        /* Dashboard */
        .rs-cockpit { display: flex; flex-direction: column; gap: 1.5rem; }
        
        .rs-metrics-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
        .rs-metric-card {
          background: rgba(15, 23, 42, 0.4);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 16px; padding: 1.25rem;
          display: flex; flex-direction: column; align-items: center; text-align: center;
          box-shadow: inset 0 1px 1px rgba(255,255,255,0.05), 0 4px 20px rgba(0,0,0,0.2);
        }
        .rs-metric-lbl { font-size: 0.75rem; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem; }
        .rs-metric-val { font-size: 2.25rem; font-weight: 800; font-family: 'Space Grotesk', sans-serif; line-height: 1; margin-bottom: 0.25rem; text-shadow: 0 2px 10px rgba(0,0,0,0.2); }
        .rs-metric-sub { font-size: 0.7rem; color: #64748b; font-weight: 500; }

        .rs-main-grid { display: grid; grid-template-columns: 1fr 1.5fr; gap: 1.5rem; }
        .rs-panel-title { font-size: 0.9rem; font-weight: 700; color: #f8fafc; display: flex; align-items: center; gap: 6px; margin: 0 0 1rem 0; letter-spacing: -0.01em; }

        /* Heatmap Panel */
        .rs-heatmap-panel {
          background: rgba(255, 255, 255, 0.015);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 16px; padding: 1.5rem;
          display: flex; flex-direction: column;
        }
        .rs-heatmap-resume {
          background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.08); border-radius: 8px;
          padding: 1.25rem; flex: 1; position: relative; overflow: hidden; display: flex; flex-direction: column; gap: 1rem;
        }
        .rs-hm-header { display: flex; flex-direction: column; align-items: center; gap: 4px; margin-bottom: 0.5rem; }
        .rs-hm-name { width: 40%; height: 8px; background: rgba(255,255,255,0.2); border-radius: 4px; }
        .rs-hm-contact { width: 60%; height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px; }
        .rs-hm-section { display: flex; flex-direction: column; gap: 6px; }
        .rs-hm-title { width: 25%; height: 6px; background: rgba(255,255,255,0.15); border-radius: 3px; margin-bottom: 2px; }
        .rs-hm-line { height: 4px; border-radius: 2px; background: rgba(255,255,255,0.05); }
        .glow-green { background: rgba(52, 211, 153, 0.2); box-shadow: 0 0 8px rgba(52, 211, 153, 0.4); }
        .glow-orange { background: rgba(251, 191, 36, 0.3); box-shadow: 0 0 10px rgba(251, 191, 36, 0.5); }
        .glow-red { background: rgba(248, 113, 113, 0.3); box-shadow: 0 0 10px rgba(248, 113, 113, 0.5); }
        .rs-hm-tags { display: flex; flex-wrap: wrap; gap: 4px; }
        .rs-hm-tag { width: 24px; height: 6px; border-radius: 3px; }
        .tag-green { background: rgba(52, 211, 153, 0.3); }
        .tag-orange { background: rgba(251, 191, 36, 0.4); }
        .tag-red { background: rgba(248, 113, 113, 0.4); }
        
        .rs-hm-scanline {
          position: absolute; top: 0; left: 0; right: 0; height: 30px;
          background: linear-gradient(to bottom, transparent, rgba(99, 102, 241, 0.15), transparent);
          border-bottom: 1px solid rgba(99, 102, 241, 0.4);
          animation: scanDown 4s linear infinite; pointer-events: none;
        }

        .rs-hm-legend { display: flex; justify-content: center; gap: 1rem; margin-top: 1rem; font-size: 0.7rem; color: #94a3b8; font-weight: 500; }
        .hm-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 4px; }
        .dot-green { background: #34d399; box-shadow: 0 0 6px #34d399; }
        .dot-orange { background: #fbbf24; box-shadow: 0 0 6px #fbbf24; }
        .dot-red { background: #f87171; box-shadow: 0 0 6px #f87171; }

        /* Strategy Panel */
        .rs-strategy-panel { display: flex; flex-direction: column; }
        .rs-strategy-list { display: flex; flex-direction: column; gap: 0.75rem; }
        .rs-strategy-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px; padding: 1.15rem;
          transition: all 0.2s;
          text-align: left;
        }
        .rs-strategy-card:hover { background: rgba(255, 255, 255, 0.035); border-color: rgba(255,255,255,0.1); }
        .rs-strat-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
        .rs-strat-impact { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; }
        .impact-high { background: rgba(248, 113, 113, 0.15); color: #fca5a5; }
        .impact-medium { background: rgba(251, 191, 36, 0.15); color: #fde047; }
        .impact-low { background: rgba(52, 211, 153, 0.15); color: #6ee7b7; }
        .rs-strat-action { font-size: 0.7rem; font-weight: 600; color: #818cf8; background: rgba(99, 102, 241, 0.1); padding: 2px 8px; border-radius: 99px; }
        .rs-strat-title { font-size: 0.85rem; font-weight: 700; color: #f8fafc; margin: 0 0 0.35rem 0; }
        .rs-strat-desc { font-size: 0.75rem; color: #94a3b8; line-height: 1.5; margin: 0; }

        @keyframes pulseCore { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.9); opacity: 0.7; box-shadow: 0 0 10px rgba(99, 102, 241, 0.3); } }
        @keyframes scanDown { 0% { top: -10%; } 100% { top: 110%; } }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        
        @media (max-width: 768px) {
          .rs-metrics-grid { grid-template-columns: 1fr; }
          .rs-main-grid { grid-template-columns: 1fr; }
        }

        /* Premium Features */
        .rc-premium-row { display: grid; grid-template-columns: 1fr 1.5fr; gap: 1.5rem; margin-top: 1rem; }
        .rc-premium-card { background: rgba(255, 255, 255, 0.015); border: 1px solid rgba(255, 255, 255, 0.04); border-radius: 16px; padding: 1.5rem; }
        
        .seniority-gauge-container { display: flex; flex-direction: column; gap: 1rem; margin-top: 1rem; }
        .seniority-header { display: flex; justify-content: space-between; align-items: baseline; }
        .tier-label { font-size: 1.5rem; font-weight: 800; font-family: 'Space Grotesk', sans-serif; letter-spacing: -0.02em; }
        .tier-next { font-size: 0.8rem; color: #a1a1aa; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
        .seniority-track { width: 100%; height: 12px; background: rgba(255,255,255,0.05); border-radius: 6px; overflow: hidden; box-shadow: inset 0 2px 4px rgba(0,0,0,0.2); }
        .seniority-fill { height: 100%; border-radius: 6px; box-shadow: 0 0 10px currentColor; }
        .seniority-desc { font-size: 0.85rem; color: #94a3b8; line-height: 1.6; margin: 0; }
        .seniority-desc strong { color: #f8fafc; }

        .rs-premium-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-top: 1.5rem; text-align: left; }
        .rs-panel-subtitle { font-size: 0.8rem; color: #94a3b8; margin: -0.5rem 0 1rem 0; text-align: left; }
        .rs-flags-list { display: flex; flex-direction: column; gap: 0.75rem; text-align: left; }
        .rs-flag-card { background: linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01)); border: 1px solid rgba(255, 255, 255, 0.05); border-radius: 12px; padding: 1.25rem; position: relative; overflow: hidden; }
        .rs-flag-card::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; }
        .flag-visual::before { background: #f59e0b; box-shadow: 0 0 10px #f59e0b; }
        .flag-content::before { background: #ef4444; box-shadow: 0 0 10px #ef4444; }
        .flag-gap::before { background: #f43f5e; box-shadow: 0 0 10px #f43f5e; }
        .flag-clean::before { background: #10b981; box-shadow: 0 0 10px #10b981; }
        .rs-flag-header { display: flex; align-items: center; gap: 10px; margin-bottom: 0.5rem; }
        .rs-flag-header h5 { margin: 0; font-size: 0.95rem; color: #f8fafc; font-weight: 700; letter-spacing: -0.01em; }
        .rs-flag-card p { margin: 0; font-size: 0.8rem; color: #94a3b8; line-height: 1.6; }

        .rs-interview-list { display: flex; flex-direction: column; gap: 1rem; text-align: left; }
        .rs-interview-card { background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.2); }
        .rs-iq-q { background: linear-gradient(90deg, rgba(59,130,246,0.08), transparent); border-bottom: 1px solid rgba(255,255,255,0.03); padding: 1.25rem; display: flex; gap: 12px; align-items: flex-start; }
        .rs-iq-q p { margin: 0; font-size: 0.9rem; color: #f8fafc; font-weight: 600; font-style: italic; line-height: 1.6; text-align: left; }
        .rs-iq-a { padding: 1.25rem; display: flex; gap: 12px; align-items: flex-start; background: linear-gradient(90deg, rgba(245, 158, 11, 0.08), transparent); }
        .rs-iq-a p { margin: 0; font-size: 0.85rem; color: #cbd5e1; line-height: 1.6; text-align: left; }
        .rs-iq-a strong { color: #f59e0b; }
        .rs-iq-icon { font-size: 0.75rem; font-weight: 800; background: #3b82f6; color: #fff; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 6px; flex-shrink: 0; box-shadow: 0 2px 8px rgba(59,130,246,0.4); }
        .rs-iq-icon.strat { background: #f59e0b; box-shadow: 0 2px 8px rgba(245,158,11,0.4); color: #000; }

        @media (max-width: 900px) {
          .rc-premium-row { grid-template-columns: 1fr; }
          .rs-premium-grid { grid-template-columns: 1fr; }
        }
      `}</style>
      </motion.section>
    </div>
  );
}
