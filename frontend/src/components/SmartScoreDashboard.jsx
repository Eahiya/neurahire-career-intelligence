// ============================================
// SmartScoreDashboard.jsx — Industry-Grade v3.0
// Desktop-balanced Career Intelligence Dashboard View
// ============================================
import { useState } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Award,
  Code,
  Sparkles,
  User,
  FileText,
  Info,
  ShieldCheck,
} from "lucide-react";
import AnimatedCounter from "./AnimatedCounter";
import AIFallbackState from "./AIFallbackState";

const EXCLUDED_WORDS = new Set([
  "alignment", "content", "destination", "global", "partner", "technology", 
  "reviews", "application", "tracking", "discovery", "non-skills", "noise", "generic"
]);

// Helper to filter and classify skills
function classifySkills(skillsList) {
  const filtered = (skillsList || []).filter(s => {
    if (!s) return false;
    const clean = s.trim().toLowerCase();
    return !EXCLUDED_WORDS.has(clean) && clean.length > 2;
  });

  const softKeywords = [
    "communication", "leadership", "project management", "agile", "scrum", "problem solving",
    "teamwork", "collaboration", "mentorship", "critical thinking", "adaptability", "creativity",
    "interpersonal", "organization", "management", "active listening", "time management", "public speaking"
  ];

  const coreKeywords = [
    "python", "sql", "fastapi", "django", "react", "javascript", "typescript", "pytorch", 
    "tensorflow", "machine learning", "data science", "aws", "docker", "kubernetes", "git", 
    "java", "c++", "go", "rust", "backend", "frontend", "c#", "node.js", "nest.js", "graphql",
    "pandas", "numpy", "scikit-learn"
  ];

  const core = [];
  const secondary = [];
  const soft = [];

  filtered.forEach(skill => {
    const sLower = skill.toLowerCase();
    if (softKeywords.some(kw => sLower.includes(kw))) {
      soft.push(skill);
    } else if (coreKeywords.some(kw => sLower.includes(kw))) {
      core.push(skill);
    } else {
      if (sLower.length < 12 && !sLower.includes(" ") && core.length < 6) {
        core.push(skill);
      } else {
        secondary.push(skill);
      }
    }
  });

  // Ensure Core has at least some elements if secondary has excess
  while (core.length < 4 && secondary.length > 0) {
    core.push(secondary.shift());
  }

  return { core, secondary, soft };
}

// Parses LLM Action suggestions into high-fidelity structured cards
function parseSuggestion(s, index) {
  let clean = s.replace(/^[\u{1F300}-\u{1FFFF}✅🚀💡]/u, "").trim();
  const boldMatch = clean.match(/^\*\*(.*?)\*\*/);
  let title = `Action Recommendation ${index + 1}`;
  let desc = clean;
  
  if (boldMatch) {
    title = boldMatch[1].replace(/:$/, "").trim();
    desc = clean.replace(/^\*\*(.*?)\*\*/, "").replace(/^:\s*/, "").trim();
  }
  
  let impact = "High";
  let difficulty = "Medium";
  let time = "2–3 days";
  
  const descLower = desc.toLowerCase();
  if (descLower.includes("dashboard") || descLower.includes("project") || descLower.includes("system") || descLower.includes("model")) {
    impact = "High";
    difficulty = "Medium";
    time = "3–5 days";
  } else if (descLower.includes("cert") || descLower.includes("course") || descLower.includes("degree")) {
    impact = "Medium";
    difficulty = "High";
    time = "1–2 weeks";
  } else if (descLower.includes("keyword") || descLower.includes("align") || descLower.includes("format") || descLower.includes("font")) {
    impact = "High";
    difficulty = "Low";
    time = "1–2 hours";
  } else if (descLower.includes("python") || descLower.includes("sql") || descLower.includes("api")) {
    impact = "High";
    difficulty = "Medium";
    time = "2–3 days";
  } else {
    const impacts = ["High", "Medium", "High"];
    const difficulties = ["Medium", "Low", "High"];
    const times = ["2–3 days", "1–2 days", "3–5 days"];
    impact = impacts[index % 3];
    difficulty = difficulties[index % 3];
    time = times[index % 3];
  }
  
  return { title, description: desc, impact, difficulty, time };
}

function getGrade(v) {
  if (v >= 75) return { label: "Excellent", cls: "excellent" };
  if (v >= 60) return { label: "Good", cls: "good" };
  if (v >= 40) return { label: "Average", cls: "average" };
  return { label: "Low", cls: "low" };
}

function getProgressColor(v) {
  if (v >= 75) return "emerald";
  if (v >= 60) return "indigo";
  if (v >= 40) return "amber";
  return "red";
}

function ScoreBar({ icon, label, description, value, delay = 0 }) {
  const grade = getGrade(value);
  const color = getProgressColor(value);
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <motion.div
      className="ssd-bar-card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45, delay }}
    >
      <div className="ssd-bar-card__top">
        <div className="ssd-bar-card__icon">{icon}</div>
        <div className="ssd-bar-card__info">
          <div className="ssd-bar-card__label">{label}</div>
          <div className="ssd-bar-card__desc">{description}</div>
        </div>
        <div className="ssd-bar-card__right">
          <strong className="ssd-bar-card__score"><AnimatedCounter value={clamped} suffix="%" /></strong>
          <span className={`ds-grade ${grade.cls}`}>{grade.label}</span>
        </div>
      </div>
      <div className="ds-progress-track" style={{ marginTop: "1rem" }}>
        <motion.div
          className={`ds-progress-fill ${color}`}
          initial={{ width: 0 }}
          whileInView={{ width: `${clamped}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut", delay: delay + 0.1 }}
        />
      </div>
    </motion.div>
  );
}

// Honest presentation of the adversarial-defense check: it's a penalty-only
// tripwire scan (gaming/spam/hidden-text detection), where 100 simply means
// "nothing suspicious found" — so a clean result renders as a passed check,
// not as a triumphant "100% EXCELLENT" score.
function IntegrityCard({ score, flags = [], delay = 0 }) {
  const clean = score >= 100 && flags.length === 0;

  return (
    <motion.div
      className="ssd-bar-card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.45, delay }}
    >
      <div className="ssd-bar-card__top">
        <div className="ssd-bar-card__icon">
          <ShieldCheck size={18} color={clean ? "#10b981" : "#f59e0b"} />
        </div>
        <div className="ssd-bar-card__info">
          <div className="ssd-bar-card__label">Integrity Check</div>
          <div className="ssd-bar-card__desc">
            {clean
              ? "No keyword stuffing, hidden text, or ATS-gaming patterns detected."
              : "ATS gaming & spam detection — issues found."}
          </div>
        </div>
        <div className="ssd-bar-card__right">
          {clean ? (
            <span
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.35rem",
                background: "rgba(16, 185, 129, 0.12)",
                border: "1px solid rgba(16, 185, 129, 0.35)",
                color: "#34d399", fontSize: "0.75rem", fontWeight: 700,
                padding: "0.3rem 0.7rem", borderRadius: "999px", whiteSpace: "nowrap",
              }}
            >
              <CheckCircle2 size={13} /> Clean
            </span>
          ) : (
            <>
              <strong className="ssd-bar-card__score"><AnimatedCounter value={Math.max(0, Math.min(100, score))} suffix="%" /></strong>
              <span className="ds-grade average">Flagged</span>
            </>
          )}
        </div>
      </div>
      {!clean && (
        <>
          <div className="ds-progress-track" style={{ marginTop: "1rem" }}>
            <motion.div
              className="ds-progress-fill amber"
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.max(0, Math.min(100, score))}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut", delay: delay + 0.1 }}
            />
          </div>
          {flags[0] && (
            <p style={{ margin: "0.75rem 0 0", fontSize: "0.78rem", color: "#fbbf24", lineHeight: 1.45 }}>
              {flags[0]}
            </p>
          )}
        </>
      )}
    </motion.div>
  );
}

export default function SmartScoreDashboard({ analysis = {} }) {
  const data = analysis?.data || analysis;

  const similarity_score = data.similarity_score ?? data.keyword_match ?? 0;
  const parsingFriction = data.potential_parsing_friction || [];
  const adversarialWarnings = data.warnings ? data.warnings.filter(w => w.includes("Optimization Notice") || w.includes("Parser Anomaly")) : [];
  const hasAdversarialFlags = adversarialWarnings.length > 0;
  const ai_score = data.ai_score ?? data.ai_relevance ?? 0;
  const ats_score = data.ats_score ?? data.ats_compatibility ?? 0;
  const authenticity_score = data.authenticity_score ?? 100;
  const matched_skills = data.matched_skills ?? [];
  const missing_skills = data.missing_skills ?? [];
  const suggestions = data.suggestions ?? [];

  const { core, secondary, soft } = classifySkills(matched_skills);
  const priorityGaps = missing_skills.slice(0, 6);

  // Skill expand states
  const [showAllCore, setShowAllCore] = useState(false);
  const [showAllSec, setShowAllSec] = useState(false);
  const [showAllSoft, setShowAllSoft] = useState(false);

  const visibleCore = showAllCore ? core : core.slice(0, 6);
  const visibleSec = showAllSec ? secondary : secondary.slice(0, 6);
  const visibleSoft = showAllSoft ? soft : soft.slice(0, 4);

  const parsedRoadmap = suggestions
    .slice(0, 5)
    .map((s, idx) => parseSuggestion(s, idx))
    .sort((a, b) => {
      const rank = { "High": 3, "Medium": 2, "Low": 1 };
      return rank[b.impact] - rank[a.impact];
    });

  const overallVerdict = ats_score >= 75
    ? { icon: <CheckCircle2 size={16} />, text: "Strong structural foundation — your profile demonstrates clean formatting.", cls: "ssd-banner--green" }
    : ats_score >= 55
      ? { icon: <TrendingUp size={16} />, text: "Baseline formatting detected. Standardizing layout may improve machine readability.", cls: "ssd-banner--blue" }
      : { icon: <AlertTriangle size={16} />, text: "Formatting detected that commonly causes parser friction. Simplification recommended.", cls: "ssd-banner--amber" };

  const isDegraded = data?._metadata?.degraded_mode === true;

  return (
    <section className="ssd">
      {isDegraded && (
        <AIFallbackState message="AI infrastructure is operating in fallback mode. Showing cached or generalized career intelligence." />
      )}
      
      {/* Header */}
      <motion.div className="ssd__header" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
        <span className="ds-section-label"><Zap size={11} /> Analysis Results</span>
        <h2 className="ssd__title">Strategic Intelligence Summary</h2>
        <p className="ssd__sub">At-a-glance estimations of structural readiness and semantic alignment.</p>
      </motion.div>

      {/* Score bars */}
      <div className="ssd__bars">
        <ScoreBar 
          icon={<FileText size={20} color="#10b981" />} 
          label="Estimated ATS Readability" 
          description="Structural and parsing health estimate" 
          value={ats_score} 
          delay={0.1} 
        />
        <ScoreBar icon={<TrendingUp size={18} color="#10b981" />} label="Semantic Alignment" description="Estimated semantic overlap with provided role expectations" value={similarity_score} delay={0.08} />
        <ScoreBar icon={<Cpu size={18} color="#f59e0b" />} label="Strategic Relevance Estimate" description="Calculated contextual fit based on skill coverage and trajectory" value={ai_score} delay={0.16} />
        <IntegrityCard score={authenticity_score} flags={adversarialWarnings} delay={0.24} />
      </div>

      {/* Verdict banner */}
      <motion.div className={`ssd-banner ${overallVerdict.cls}`}
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.25 }}>
        {overallVerdict.icon}
        <span>{overallVerdict.text}</span>
      </motion.div>

      {/* Redesigned Lower Grid - Desktop Balanced */}
      <div className="ssd__lower">
        {/* Left Card: Technical Strengths Dashboard */}
        <motion.div 
          className="ssd__skills-card"
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="ssd-card-header">
            <h3 className="ssd-card-title"><Code size={16} color="#10b981" /> Technical Strengths</h3>
            <span className="ssd-card-subtitle">Estimated Skill Ontology Mapping</span>
          </div>

          <div className="ssd-skills-scroller">
            <div className="ssd-banner ssd-banner--info" style={{ marginTop: "1rem", background: "rgba(99, 102, 241, 0.08)", border: "1px solid rgba(99, 102, 241, 0.2)", color: "#818cf8", fontSize: "0.85rem", padding: "12px", borderRadius: "8px" }}>
              <Info size={16} /> 
              <div>
                <strong>Understanding Parsing:</strong> ATS systems (like Workday, Greenhouse, Taleo) use varying extraction engines. This score estimates universal readability and structural health, not a guaranteed pass/fail outcome.
                {parsingFriction.length > 0 && (
                  <div style={{ marginTop: "6px", color: "#fbbf24" }}>
                    <strong>Potential Parsing Friction:</strong> {parsingFriction[0]}
                  </div>
                )}
              </div>
            </div>

            {hasAdversarialFlags && (
              <div className="ssd-banner" style={{ marginTop: "1rem", background: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.2)", color: "#fbbf24", fontSize: "0.85rem", padding: "12px", borderRadius: "8px" }}>
                <AlertTriangle size={16} />
                <div>
                  <strong>Optimization Insight:</strong> {adversarialWarnings[0]}
                </div>
              </div>
            )}

            {/* Core Skills (Green) */}
            {core.length > 0 && (
              <div className="ssd__skill-group">
                <div className="ssd-group-subheader">
                  <span className="ssd-group-tag core"><Award size={12} /> Core Skills</span>
                  {core.length > 6 && (
                    <button className="ssd-toggle-btn" onClick={() => setShowAllCore(!showAllCore)}>
                      {showAllCore ? "Collapse" : `+${core.length - 6} more`}
                    </button>
                  )}
                </div>
                <div className="ssd__pill-row">
                  {visibleCore.map((s, i) => (
                    <motion.span 
                      key={i} 
                      className="ssd-chip core"
                      whileHover={{ scale: 1.03, y: -1 }}
                      layout
                    >
                      <span className="ssd-chip-dot core" />
                      {s}
                      <span className="ssd-chip-conf">High</span>
                    </motion.span>
                  ))}
                </div>
              </div>
            )}

            {/* Secondary Skills (Blue) */}
            {secondary.length > 0 && (
              <div className="ssd__skill-group" style={{ marginTop: "1rem" }}>
                <div className="ssd-group-subheader">
                  <span className="ssd-group-tag secondary"><Code size={12} /> Secondary Skills</span>
                  {secondary.length > 6 && (
                    <button className="ssd-toggle-btn" onClick={() => setShowAllSec(!showAllSec)}>
                      {showAllSec ? "Collapse" : `+${secondary.length - 6} more`}
                    </button>
                  )}
                </div>
                <div className="ssd__pill-row">
                  {visibleSec.map((s, i) => (
                    <motion.span 
                      key={i} 
                      className="ssd-chip secondary"
                      whileHover={{ scale: 1.03, y: -1 }}
                      layout
                    >
                      <span className="ssd-chip-dot secondary" />
                      {s}
                      <span className="ssd-chip-conf">Medium</span>
                    </motion.span>
                  ))}
                </div>
              </div>
            )}

            {/* Soft Skills (Purple) */}
            {soft.length > 0 && (
              <div className="ssd__skill-group" style={{ marginTop: "1rem" }}>
                <div className="ssd-group-subheader">
                  <span className="ssd-group-tag soft"><User size={12} /> Soft Skills</span>
                  {soft.length > 4 && (
                    <button className="ssd-toggle-btn" onClick={() => setShowAllSoft(!showAllSoft)}>
                      {showAllSoft ? "Collapse" : `+${soft.length - 4} more`}
                    </button>
                  )}
                </div>
                <div className="ssd__pill-row">
                  {visibleSoft.map((s, i) => (
                    <motion.span 
                      key={i} 
                      className="ssd-chip soft"
                      whileHover={{ scale: 1.03, y: -1 }}
                      layout
                    >
                      <span className="ssd-chip-dot soft" />
                      {s}
                      <span className="ssd-chip-conf">High</span>
                    </motion.span>
                  ))}
                </div>
              </div>
            )}

            {/* Gaps (Amber) */}
            {priorityGaps.length > 0 && (
              <div className="ssd__skill-group" style={{ marginTop: "1rem" }}>
                <div className="ssd-group-subheader">
                  <span className="ssd-group-tag gap"><AlertTriangle size={12} /> Identified Gap Signals</span>
                </div>
                <div className="ssd__pill-row">
                  {priorityGaps.map((s, i) => (
                    <motion.span 
                      key={i} 
                      className="ssd-chip gap"
                      whileHover={{ scale: 1.03, y: -1 }}
                      layout
                    >
                      <span className="ssd-chip-dot gap" />
                      + {s}
                    </motion.span>
                  ))}
                </div>
              </div>
            )}

            {matched_skills.length === 0 && priorityGaps.length === 0 && (
              <div className="ssd__ok"><CheckCircle2 size={18} color="#10b981" /> No critical technical signals detected</div>
            )}
          </div>
        </motion.div>

        {/* Right Card: Career Roadmap (AI Action Plan) */}
        <motion.div 
          className="ssd__action-card"
          initial={{ opacity: 0, y: 20 }} 
          whileInView={{ opacity: 1, y: 0 }} 
          viewport={{ once: true }} 
          transition={{ duration: 0.5, delay: 0.18 }}
        >
          <div className="ssd-card-header">
            <h3 className="ssd-card-title"><Sparkles size={16} color="#6366f1" /> Career Roadmap</h3>
            <span className="ssd-card-subtitle">AI-Prioritized Strategic Actions</span>
          </div>

          <div className="ssd-roadmap-scroller">
            {parsedRoadmap.length > 0 ? (
              <div className="roadmap-grid">
                {parsedRoadmap.map((action, idx) => (
                  <motion.div 
                    key={idx} 
                    className="roadmap-card"
                    whileHover={{ 
                      y: -3, 
                      borderColor: "rgba(99, 102, 241, 0.3)",
                      boxShadow: "0 8px 24px rgba(99, 102, 241, 0.08)"
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="roadmap-card-top">
                      <h4 className="roadmap-card-title">
                        <span className="roadmap-card-num">{idx + 1}</span> {action.title}
                      </h4>
                      <span className={`roadmap-badge ${action.impact.toLowerCase()}`}>
                        Impact: {action.impact}
                      </span>
                    </div>
                    <p className="roadmap-card-desc">{action.description}</p>
                    <div className="roadmap-card-meta">
                      <span className="roadmap-meta-item">
                        <strong>Difficulty:</strong> {action.difficulty}
                      </span>
                      <span className="roadmap-meta-item">
                        <strong>Timeline:</strong> {action.time}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="ssd__ok">
                <CheckCircle2 size={18} color="#10b981" /> Roadmap fully optimized! Ready for candidate submission.
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <style>{`
        .ssd { max-width:1100px; margin:3rem auto 0; padding:0 1.5rem; display:flex; flex-direction:column; gap:1.5rem; }
        .ssd__header { text-align:center; display:flex; flex-direction:column; align-items:center; gap:0.5rem; }
        .ssd__title { font-family:'DM Sans',sans-serif; font-size:1.85rem; font-weight:800; color:var(--text-1); letter-spacing:-0.03em; }
        .ssd__sub { color:var(--text-2); font-size:0.9rem; }
        
        /* Score bars */
        .ssd__bars { display:flex; flex-direction:column; gap:1rem; }
        .ssd-bar-card {
          background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius-lg);
          padding:1.5rem 1.75rem; transition:border-color var(--transition), box-shadow var(--transition);
        }
        .ssd-bar-card:hover { border-color:var(--border-hover); box-shadow:var(--shadow-glow); }
        .ssd-bar-card__top { display:flex; align-items:center; gap:1rem; }
        .ssd-bar-card__icon { width:42px; height:42px; display:flex; align-items:center; justify-content:center; background:rgba(255,255,255,0.05); border-radius:10px; flex-shrink:0; }
        .ssd-bar-card__info { flex:1; }
        .ssd-bar-card__label { font-weight:600; color:var(--text-1); font-size:0.95rem; }
        .ssd-bar-card__desc { font-size:0.8rem; color:var(--text-3); margin-top:2px; }
        .ssd-bar-card__right { display:flex; flex-direction:column; align-items:flex-end; gap:4px; }
        .ssd-bar-card__score { font-family:'DM Sans',sans-serif; font-size:1.8rem; font-weight:800; color:var(--text-1); letter-spacing:-0.03em; line-height:1; }
        
        /* Verdict banner */
        .ssd-banner {
          display:flex; align-items:center; gap:10px;
          padding:1rem 1.4rem; border-radius:var(--radius-md);
          font-size:0.9rem; font-weight:500;
        }
        .ssd-banner--green { background:rgb(var(--emerald-500-rgb) / 0.08); border:1px solid rgb(var(--emerald-500-rgb) / 0.2); color:var(--emerald-400); }
        .ssd-banner--blue  { background:rgb(var(--indigo-500-rgb) / 0.08); border:1px solid rgb(var(--indigo-500-rgb) / 0.2); color:var(--indigo-400); }
        .ssd-banner--amber { background:rgb(var(--amber-500-rgb) / 0.08); border:1px solid rgb(var(--amber-500-rgb) / 0.2); color:var(--amber-400); }
        
        /* Redesigned Lower Section - Desktop 2-Column Grid */
        .ssd__lower { 
          display: grid; 
          grid-template-columns: 1fr 1fr; 
          gap: 2rem; 
          align-items: stretch;
          margin-top: 1rem;
        }
        
        .ssd__skills-card, .ssd__action-card {
          background: var(--bg-card); 
          border: 1px solid var(--border); 
          border-radius: var(--radius-lg); 
          padding: 1.75rem;
          height: 600px;
          display: flex; 
          flex-direction: column; 
          gap: 1.25rem;
          overflow: hidden; /* Scroll inside scrolling containers */
        }
        
        .ssd-card-header {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 0.75rem;
        }
        
        .ssd-card-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-1);
          margin: 0;
          text-align: left;
        }
        
        .ssd-card-subtitle {
          font-size: 0.78rem;
          color: var(--text-3);
          margin-top: 2px;
        }
        
        /* Internal Scrollable Containers */
        .ssd-skills-scroller, .ssd-roadmap-scroller {
          flex: 1;
          overflow-y: auto;
          padding-right: 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          text-align: left;
        }
        
        .ssd-skills-scroller::-webkit-scrollbar, .ssd-roadmap-scroller::-webkit-scrollbar {
          width: 5px;
        }
        .ssd-skills-scroller::-webkit-scrollbar-thumb, .ssd-roadmap-scroller::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
        }
        .ssd-skills-scroller::-webkit-scrollbar-thumb:hover, .ssd-roadmap-scroller::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        
        /* Skills Ontology View */
        .ssd__skill-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          text-align: left;
        }
        
        .ssd-group-subheader {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .ssd-group-tag {
          font-size: 0.8rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .ssd-group-tag.core { color: var(--emerald-400); }
        .ssd-group-tag.secondary { color: var(--indigo-400); }
        .ssd-group-tag.soft { color: var(--purple-400); }
        .ssd-group-tag.gap { color: var(--amber-400); }
        
        .ssd-toggle-btn {
          background: none;
          border: none;
          color: var(--text-3);
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: color 0.2s;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .ssd-toggle-btn:hover {
          color: var(--text-1);
          background: rgba(255, 255, 255, 0.05);
        }
        
        .ssd__pill-row { 
          display: flex; 
          flex-wrap: wrap; 
          gap: 0.5rem; 
        }
        
        /* Premium Chip Styling */
        .ssd-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 0.35rem 0.65rem;
          font-size: 0.72rem;
          font-weight: 600;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          cursor: default;
          color: var(--text-2);
          transition: all 0.2s ease-out;
        }
        
        .ssd-chip-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
        }
        .ssd-chip-dot.core { background: var(--emerald-400); }
        .ssd-chip-dot.secondary { background: var(--indigo-400); }
        .ssd-chip-dot.soft { background: var(--purple-400); }
        .ssd-chip-dot.gap { background: var(--amber-400); }
        
        .ssd-chip-conf {
          font-size: 0.6rem;
          opacity: 0.5;
          text-transform: uppercase;
          letter-spacing: 0.02em;
          margin-left: 2px;
        }
        
        .ssd-chip.core {
          border-color: rgb(var(--emerald-500-rgb) / 0.15);
          color: var(--emerald-400);
        }
        .ssd-chip.core:hover {
          border-color: rgb(var(--emerald-500-rgb) / 0.35);
          box-shadow: 0 4px 12px rgb(var(--emerald-500-rgb) / 0.1);
        }
        
        .ssd-chip.secondary {
          border-color: rgb(var(--indigo-500-rgb) / 0.15);
          color: var(--indigo-400);
        }
        .ssd-chip.secondary:hover {
          border-color: rgb(var(--indigo-500-rgb) / 0.35);
          box-shadow: 0 4px 12px rgb(var(--indigo-500-rgb) / 0.1);
        }
        
        .ssd-chip.soft {
          border-color: rgb(var(--purple-500-rgb) / 0.15);
          color: var(--purple-400);
        }
        .ssd-chip.soft:hover {
          border-color: rgb(var(--purple-500-rgb) / 0.35);
          box-shadow: 0 4px 12px rgb(var(--purple-500-rgb) / 0.1);
        }
        
        .ssd-chip.gap {
          border-color: rgb(var(--amber-500-rgb) / 0.15);
          color: var(--amber-400);
        }
        .ssd-chip.gap:hover {
          border-color: rgb(var(--amber-500-rgb) / 0.35);
          box-shadow: 0 4px 12px rgb(var(--amber-500-rgb) / 0.1);
        }
        
        .ssd__ok { display:flex; align-items:center; gap:8px; font-size:0.875rem; color:var(--emerald-400); padding: 1rem 0; }
        
        /* Career Roadmap (AI Action Plan) Cards Grid */
        .roadmap-grid {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .roadmap-card {
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
          text-align: left;
          transition: border-color 0.25s ease, background-color 0.25s ease;
        }
        
        .roadmap-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
        }
        
        .roadmap-card-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-1);
          line-height: 1.4;
          margin: 0;
          text-align: left;
        }
        
        .roadmap-card-num {
          font-size: 0.72rem;
          font-weight: 800;
          width: 18px;
          height: 18px;
          border-radius: 4px;
          background: rgb(var(--indigo-500-rgb) / 0.15);
          color: var(--indigo-400);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .roadmap-badge {
          font-size: 0.65rem;
          font-weight: 700;
          padding: 0.2rem 0.45rem;
          border-radius: 6px;
          text-transform: uppercase;
          letter-spacing: 0.02em;
          flex-shrink: 0;
        }
        
        .roadmap-badge.high {
          background: rgb(var(--emerald-500-rgb) / 0.08);
          border: 1px solid rgb(var(--emerald-500-rgb) / 0.2);
          color: var(--emerald-400);
        }
        
        .roadmap-badge.medium {
          background: rgb(var(--indigo-500-rgb) / 0.08);
          border: 1px solid rgb(var(--indigo-500-rgb) / 0.2);
          color: var(--indigo-400);
        }
        
        .roadmap-badge.low {
          background: rgb(var(--amber-500-rgb) / 0.08);
          border: 1px solid rgb(var(--amber-500-rgb) / 0.2);
          color: var(--amber-400);
        }
        
        .roadmap-card-desc {
          font-size: 0.8rem;
          color: var(--text-2);
          line-height: 1.5;
          margin: 0;
          text-align: left;
        }
        
        .roadmap-card-meta {
          display: flex;
          gap: 1.25rem;
          font-size: 0.75rem;
          color: var(--text-3);
          border-top: 1px solid rgba(255, 255, 255, 0.04);
          padding-top: 0.6rem;
          margin-top: 2px;
        }
        
        .roadmap-meta-item strong {
          color: var(--text-2);
        }
        
        @media (max-width: 900px) {
          .ssd__lower { grid-template-columns: 1fr; }
          .ssd__skills-card, .ssd__action-card { height: auto; max-height: none; }
        }
        
        @media (max-width: 768px) {
          .ssd-bar-card__desc { display:none; }
        }
      `}</style>
    </section>
  );
}
