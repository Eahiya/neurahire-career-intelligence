import { useEffect, useMemo, useState } from "react";
import { BrainCircuit, ChevronDown, ShieldCheck, Sparkles, AlertCircle, RefreshCw, Loader2 } from "lucide-react";
import { fetchSmartMatch } from "../utils/apiClient";
import { motion, AnimatePresence } from "framer-motion";
import AIFallbackState from "./AIFallbackState";

const ENABLE_SMARTMATCH_SCORING = false;
const REASONING_FALLBACK = "Detailed reasoning is being prepared by our Career Intelligence engine.";

const BLACKLIST = new Set([
  "and", "with", "from", "this", "that", "will", "have", "your",
  "we", "you", "our", "job", "description", "looking", "preferred",
  "skills", "responsibilities", "requirements", "team", "company",
  "experience", "ability", "knowledge", "apply", "hands-on", "student", 
  "role", "candidate", "position", "work", "duties", "collaborate", 
  "teamwork", "flexible", "motivated", "the", "for", "a", "an", "of", "to", "in", "etc"
]);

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
    
    // Filter out low-confidence, duplicate, or blacklisted tokens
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

function clampScore(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.min(100, Math.round(parsed)));
}

function confidenceFromScore(score) {
  if (score === null || score === undefined) return "Low";
  if (score <= 30) return "Low Signal";
  if (score <= 70) return "Moderate Alignment";
  return "High Confidence";
}

function confidenceClass(confidence) {
  const level = String(confidence || "").toLowerCase();
  if (level.includes("high")) return "excellent";
  if (level.includes("moderate") || level.includes("medium")) return "average";
  return "low";
}

function toText(value) {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(toText).filter(Boolean).join(", ");
  if (value && typeof value === "object") {
    return toText(value.summary ?? value.text ?? value.message ?? value.description ?? "");
  }
  return "";
}

function humanizeReasoning(value, roleFit) {
  const raw = toText(value);
  if (!raw) return "";

  const roleText = toText(roleFit);
  const rolePhrase = roleText && roleText !== "Under Review"
    ? `Profile shows experience relevant to ${roleText} roles`
    : "Profile shows role-relevant experience";

  return raw
    .replace(/embedding alignment detected/gi, rolePhrase)
    .replace(/\bsemantic alignment\b/gi, "skill alignment")
    .replace(/\bembedding\b/gi, "profile")
    .replace(/\bvector\b/gi, "profile")
    .replace(/\s+/g, " ")
    .trim();
}

// ============================================
// PHASE 2: REDESIGN LOADING EXPERIENCE
// ============================================
const SKELETON_STEPS = [
  "Resume Parsed",
  "Skill Matching",
  "Role Intelligence",
  "Career Analysis",
  "Recommendations",
];

function SmartMatchSkeleton() {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = SKELETON_STEPS;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev < SKELETON_STEPS.length - 1 ? prev + 1 : prev));
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="smc-wrapper">
      <section className="smc smc--loading" aria-live="polite">
        <div className="smc__loading-header">
          <Sparkles className="smc__loading-sparkle" size={18} />
          <div>
            <h4 className="smc__loading-title">Synthesizing Career Insights</h4>
            <p className="smc__loading-subtitle">Estimating alignment patterns using role ontology...</p>
          </div>
        </div>

        <div className="smc__progress-bar">
          <div 
            className="smc__progress-bar-fill"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>

        <div className="smc__steps-grid">
          {steps.map((label, idx) => {
            const isDone = idx < currentStep;
            const isActive = idx === currentStep;

            return (
              <div key={idx} className={`smc__step-row ${isDone ? "is-done" : isActive ? "is-active" : ""}`}>
                <div className="smc__step-icon-wrap">
                  {isDone ? (
                    <span className="smc__step-check">✓</span>
                  ) : isActive ? (
                    <Loader2 className="smc__step-spinner" size={12} />
                  ) : (
                    <span className="smc__step-pending">⏳</span>
                  )}
                </div>
                <span className="smc__step-label">{label}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default function SmartMatchCard({ analysisId }) {
  const [state, setState] = useState({ status: "idle", data: null });
  const [expanded, setExpanded] = useState(false);
  const [expandedGaps, setExpandedGaps] = useState(false);

  useEffect(() => {
    let active = true;
    let pollTimer = null;
    let attempts = 0;

    if (!analysisId) {
      // PHASE 1: Safe default for empty/idle state to prevent blank rendering
      setState({ status: "empty", data: null });
      return;
    }

    setState({ status: "loading", data: null });

    const fetchDetails = () => {
      fetchSmartMatch(analysisId)
        .then((payload) => {
          if (!active) return;
          if (!payload || payload.status === "unavailable") {
            setState({ status: "empty", data: null });
            return;
          }
          if (payload.status === "processing") {
            attempts += 1;
            if (attempts > 8) {
              // Fallback to empty if it takes too long
              setState({ status: "empty", data: null });
              return;
            }
            // Poll again in 1.5 seconds
            pollTimer = setTimeout(fetchDetails, 1500);
            return;
          }
          if (payload.status === "success") {
            setState({ status: "ready", data: payload });
            return;
          }
          setState({ status: "empty", data: null });
        })
        .catch((err) => {
          console.error("Smart Match fetch failed:", err);
          if (active) setState({ status: "failure", data: null });
        });
    };

    fetchDetails();

    // Timeout safety net (Phase 5)
    const timeoutTimer = setTimeout(() => {
      if (active) {
        setState((prev) => {
          if (prev.status === "loading" || prev.status === "processing") {
            return { status: "empty", data: null };
          }
          return prev;
        });
      }
    }, 12000);

    return () => {
      active = false;
      if (pollTimer) clearTimeout(pollTimer);
      clearTimeout(timeoutTimer);
    };
  }, [analysisId]);

  // Phase 4 Force Loading Exit: If valid score exists, ensure state is ready
  useEffect(() => {
    if (state.data?.smart_match_score !== undefined && state.data?.smart_match_score !== null) {
      if (state.status === "loading" || state.status === "processing") {
        setState((prev) => ({ ...prev, status: "ready" }));
      }
    }
  }, [state.data, state.status]);

  // Safe Defaults Object
  const view = useMemo(() => {
    if (!state.data) {
      return {
        score: 0,
        confidence: "Low",
        roleFit: "Not Evaluated",
        strengths: [],
        missingSkills: [],
        reasoning: "Please upload a resume and job description to see customized match score details."
      };
    }

    const insights = state.data?.insights || {};
    const score = clampScore(state.data?.smart_match_score);
    const roleFit = toText(insights?.role_fit) || "Under Review";
    const reasoning = humanizeReasoning(insights?.reasoning, roleFit);

    // Apply strict Phase 4 filtering for strengths and missingSkills
    const rawStrengths = Array.isArray(insights?.strengths) ? insights.strengths : [];
    const rawGaps = Array.isArray(insights?.missing_skills ?? insights?.gaps) ? (insights.missing_skills ?? insights.gaps) : [];

    return {
      score,
      confidence: confidenceFromScore(score),
      roleFit,
      strengths: filterSkills(rawStrengths).slice(0, 8),
      missingSkills: filterSkills(rawGaps),
      reasoning: reasoning || REASONING_FALLBACK,
    };
  }, [state.data]);

  // Group Gaps dynamically
  const groupedGaps = useMemo(() => {
    const categorized = { Critical: [], Recommended: [], Optional: [] };
    view.missingSkills.forEach(skill => {
      const cat = categorizeGap(skill);
      categorized[cat].push(skill);
    });
    return categorized;
  }, [view.missingSkills]);

  const flatGapsList = useMemo(() => {
    return [
      ...groupedGaps.Critical.map(s => ({ name: s, cat: "Critical" })),
      ...groupedGaps.Recommended.map(s => ({ name: s, cat: "Recommended" })),
      ...groupedGaps.Optional.map(s => ({ name: s, cat: "Optional" }))
    ];
  }, [groupedGaps]);

  const displayedGaps = expandedGaps ? flatGapsList : flatGapsList.slice(0, 6);
  const hiddenCount = flatGapsList.length - 6;

  const hasValidScore = state.data?.smart_match_score !== undefined && state.data?.smart_match_score !== null;

  if ((state.status === "loading" || state.status === "processing") && !hasValidScore) {
    return <SmartMatchSkeleton />;
  }

  // Graceful failure render
  if (state.status === "failure") {
    return (
      <div className="smc-wrapper">
        <section className="smc smc--failure">
          <div className="smc__error-head">
            <AlertCircle size={20} className="smc__error-icon" />
            <div>
              <h3 className="smc__error-title">Smart Match Calibration Failed</h3>
              <p className="smc__error-desc">We encountered a temporary network timeout trying to align your profile vectors.</p>
            </div>
          </div>
          <button className="smc__retry-btn" type="button" onClick={() => window.location.reload()}>
            <RefreshCw size={12} /> Retry Calibration
          </button>
        </section>
      </div>
    );
  }

  const isEmpty = state.status === "empty";

  const getVerdict = (score) => {
    if (score >= 75) return "Strong Estimated Alignment";
    if (score >= 55) return "Moderate Estimated Alignment";
    if (score >= 35) return "Emerging Alignment Signals";
    return "Optimization Recommended";
  };
  const verdict = isEmpty ? "N/A" : getVerdict(view.score);

  const verdictClass = (v) => {
    if (v === "Strong Estimated Alignment") return "excellent";
    if (v === "Moderate Estimated Alignment") return "average";
    if (v === "Emerging Alignment Signals") return "average emerging-badge";
    return "low";
  };

  const isDegraded = state.data?.insights?._metadata?.degraded_mode === true;

  return (
    <div className="smc-wrapper">
      {isDegraded && (
        <AIFallbackState message="Skill analysis running in fallback mode due to infrastructure load. Vector alignment accuracy may be reduced." />
      )}
      <section className={`smc ${isEmpty ? "smc--empty-state" : ""}`} aria-label="Smart Match">
        <div className="smc__top">
          <div className="smc__title-wrap">
            <span className="smc__icon"><BrainCircuit size={18} /></span>
            <div className="smc__header-text">
              <h3 className="smc__title">
              {ENABLE_SMARTMATCH_SCORING ? "Estimated Market Alignment" : "Strategic Alignment Estimate"}
            </h3>
            <p className="smc__sub">
              {ENABLE_SMARTMATCH_SCORING 
                ? "Estimated alignment against market role patterns"
                : "This assessment is an estimation based on detected experience signals."}
            </p>
          </div>
        </div>
        <div className="smc__score">
          {ENABLE_SMARTMATCH_SCORING ? (
            <>
              <strong className="smc__score-number">{isEmpty ? "0%" : `${view.score}%`}</strong>
              <span className={`ds-grade ${confidenceClass(view.confidence)}`}>
                {isEmpty ? "N/A" : `${view.confidence} Match`}
              </span>
            </>
          ) : (
            <span className={`ds-grade ${verdictClass(verdict)}`} style={{ fontSize: "1.05rem", padding: "0.55rem 1.1rem", borderRadius: "10px" }}>
              {verdict}
            </span>
          )}
        </div>
      </div>

      <div className="smc__fit">
        <ShieldCheck size={14} className="smc__fit-icon" />
        <span><strong>Target Role:</strong> {view.roleFit}</span>
      </div>

      <div className="smc__grid">
        {/* Left Column: Strengths */}
        <div className="smc__col">
          <h4 className="smc__label">
            {ENABLE_SMARTMATCH_SCORING ? "Detected Strength Signals" : "Strength Signals"}
          </h4>
          {view.strengths.length > 0 ? (
            <div className="smc__pill-row">
              {view.strengths.map((item) => (
                <span key={item} className="ds-pill matched">{item}</span>
              ))}
            </div>
          ) : (
            <p className="smc__empty-desc">No primary strengths mapped. Upload details to calculate.</p>
          )}
        </div>

        {/* Right Column: Dynamic Categorized Skill Gaps */}
        <div className="smc__col">
          <h4 className="smc__label">
            {ENABLE_SMARTMATCH_SCORING ? "Identified Gap Signals" : "Optimization Areas"}
          </h4>
          {flatGapsList.length > 0 ? (
            <div className="smc__pill-row">
              {displayedGaps.map((item) => (
                <span key={item.name} className={`ds-pill missing gap-${item.cat.toLowerCase()}`}>
                  {item.name} <em className="smc__pill-cat-tag">{item.cat}</em>
                </span>
              ))}
              
              {!expandedGaps && hiddenCount > 0 && (
                <button 
                  type="button" 
                  className="smc__expand-gaps-btn" 
                  onClick={() => setExpandedGaps(true)}
                >
                  +{hiddenCount} more
                </button>
              )}

              {expandedGaps && (
                <button 
                  type="button" 
                  className="smc__expand-gaps-btn" 
                  onClick={() => setExpandedGaps(false)}
                >
                  Show less
                </button>
              )}
            </div>
          ) : (
            <p className="smc__empty-desc">No critical gaps identified in the current profile.</p>
          )}
        </div>
      </div>

      <div className="smc__drawer">
        <button className="smc__toggle" type="button" onClick={() => setExpanded((value) => !value)}>
          <span>
            {ENABLE_SMARTMATCH_SCORING ? "Methodology & Signal Explanation" : "Estimation Notes"}
          </span>
          <ChevronDown size={15} className={expanded ? "smc__chevron smc__chevron--open" : "smc__chevron"} />
        </button>
        <AnimatePresence>
          {expanded && (
            <motion.div 
              className="smc__reasoning-panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <p className="smc__reasoning">{view.reasoning}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        /* ==========================================================================
           GLASSMORPHIC SMART MATCH COMPONENT STYLING
           ========================================================================== */
        .smc-wrapper {
          max-width: 1100px;
          margin: 2rem auto;
          padding: 0 1.5rem;
        }

        .smc {
          width: 100%;
          padding: 1.75rem;
          background: rgba(255, 255, 255, 0.03);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.15);
          text-align: left; /* Left alignment focus */
        }
        
        .smc--empty-state {
          opacity: 0.75;
          border-style: dashed;
        }

        .smc__top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1.5rem;
        }

        .smc__title-wrap {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .smc__icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--indigo-400);
          background: rgb(var(--indigo-400-rgb) / 0.12);
          border: 1px solid rgb(var(--indigo-400-rgb) / 0.2);
          border-radius: 12px;
          flex-shrink: 0;
        }

        .smc__header-text {
          text-align: left;
        }

        .smc__title {
          font-family: 'Inter', sans-serif;
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--zinc-100);
          margin: 0 0 0.25rem 0;
        }

        .smc__sub {
          font-size: 0.8rem;
          color: var(--zinc-400);
          margin: 0;
        }

        .smc__score {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.35rem;
        }

        .smc__score-number {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 2rem;
          font-weight: 800;
          color: #ffffff;
          line-height: 1;
          letter-spacing: -0.02em;
        }

        .smc__fit {
          margin-top: 1.25rem;
          padding: 0.75rem 1rem;
          border-radius: 10px;
          background: rgb(var(--emerald-500-rgb) / 0.06);
          border: 1px solid rgb(var(--emerald-500-rgb) / 0.15);
          color: var(--emerald-400);
          font-size: 0.85rem;
          display: flex;
          align-items: center;
          gap: 0.6rem;
          text-align: left;
        }

        .smc__fit-icon {
          flex-shrink: 0;
        }

        .smc__grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.75rem;
          margin-top: 1.5rem;
          text-align: left;
        }

        .smc__col {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .smc__label {
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--zinc-400);
          margin: 0 0 0.8rem 0;
          text-align: left;
        }

        .smc__pill-row {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          justify-content: flex-start;
          width: 100%;
        }

        .smc__empty-desc {
          font-size: 0.825rem;
          color: var(--zinc-500);
          margin: 0;
        }

        .emerging-badge {
          background: rgb(var(--indigo-400-rgb) / 0.12) !important;
          color: var(--indigo-400) !important;
          border: 1px solid rgb(var(--indigo-400-rgb) / 0.25) !important;
        }

        /* Categorized Pill Tags */
        .smc__pill-cat-tag {
          font-size: 0.65rem;
          font-style: normal;
          text-transform: uppercase;
          background: rgba(255, 255, 255, 0.1);
          color: var(--zinc-200);
          padding: 1px 4px;
          border-radius: 4px;
          margin-left: 4px;
          font-weight: 600;
        }

        .gap-critical {
          border-color: rgb(var(--red-500-rgb) / 0.25) !important;
          background: rgb(var(--red-500-rgb) / 0.08) !important;
          color: var(--red-300) !important;
        }
        .gap-critical .smc__pill-cat-tag {
          background: rgb(var(--red-500-rgb) / 0.2);
          color: var(--red-300);
        }

        .gap-recommended {
          border-color: rgb(var(--amber-500-rgb) / 0.25) !important;
          background: rgb(var(--amber-500-rgb) / 0.08) !important;
          color: var(--yellow-300) !important;
        }
        .gap-recommended .smc__pill-cat-tag {
          background: rgb(var(--amber-500-rgb) / 0.2);
          color: var(--yellow-300);
        }

        .gap-optional {
          border-color: rgb(var(--indigo-400-rgb) / 0.25) !important;
          background: rgb(var(--indigo-400-rgb) / 0.08) !important;
          color: var(--indigo-200) !important;
        }
        .gap-optional .smc__pill-cat-tag {
          background: rgb(var(--indigo-400-rgb) / 0.2);
          color: var(--indigo-200);
        }

        .smc__expand-gaps-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--zinc-400);
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.35rem 0.65rem;
          border-radius: 99px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .smc__expand-gaps-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }

        .smc__drawer {
          margin-top: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.06);
          padding-top: 1rem;
        }

        .smc__toggle {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: transparent;
          border: 0;
          color: var(--zinc-200);
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 600;
          padding: 0;
        }
        .smc__toggle:hover {
          color: #ffffff;
        }

        .smc__chevron {
          transition: transform 0.2s ease;
        }
        .smc__chevron--open {
          transform: rotate(180deg);
        }

        .smc__reasoning-panel {
          overflow: hidden;
        }

        .smc__reasoning {
          color: var(--zinc-300);
          font-size: 0.85rem;
          line-height: 1.6;
          margin: 0.75rem 0 0 0;
          background: rgba(0, 0, 0, 0.15);
          padding: 1rem;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.04);
        }

        /* ==========================================================================
           PHASE 2: STATUS LOADER EXPERIENCE (GLASSMORPHIC)
           ========================================================================== */
        .smc--loading {
          width: 100%;
          padding: 1.75rem;
          background: rgba(255, 255, 255, 0.02);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 16px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.25);
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          text-align: left;
        }

        .smc__loading-header {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .smc__loading-sparkle {
          color: var(--indigo-400);
          animation: smc-shimmer-sparkle 2s infinite ease-in-out;
        }

        @keyframes smc-shimmer-sparkle {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(1.2); opacity: 1; filter: drop-shadow(0 0 4px rgb(var(--indigo-400-rgb) / 0.6)); }
        }

        .smc__loading-title {
          font-size: 1rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 0.15rem 0;
        }

        .smc__loading-subtitle {
          font-size: 0.8rem;
          color: var(--zinc-500);
          margin: 0;
        }

        .smc__progress-bar {
          height: 4px;
          background: rgba(255, 255, 255, 0.04);
          border-radius: 99px;
          overflow: hidden;
          width: 100%;
        }

        .smc__progress-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--indigo-500), var(--emerald-500));
          border-radius: 99px;
          transition: width 0.4s ease-out;
        }

        .smc__steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
          gap: 0.75rem;
          margin-top: 0.25rem;
        }

        .smc__step-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          opacity: 0.35;
          transition: opacity 0.3s ease;
        }

        .smc__step-row.is-active {
          opacity: 1;
        }

        .smc__step-row.is-done {
          opacity: 0.8;
        }

        .smc__step-icon-wrap {
          width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: bold;
        }

        .smc__step-check {
          color: var(--emerald-400);
        }

        .smc__step-spinner {
          color: var(--indigo-400);
          animation: smc-spinning 1s linear infinite;
        }

        .smc__step-pending {
          opacity: 0.5;
        }

        .smc__step-label {
          font-size: 0.78rem;
          color: var(--zinc-300);
          font-weight: 500;
        }
        
        .smc__step-row.is-active .smc__step-label {
          color: #ffffff;
          font-weight: 600;
        }

        @keyframes smc-spinning {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* ==========================================================================
           FAILURE STATE
           ========================================================================== */
        .smc--failure {
          max-width: 900px;
          margin: 1.5rem auto;
          padding: 1.5rem;
          background: rgb(var(--red-500-rgb) / 0.04);
          border: 1px solid rgb(var(--red-500-rgb) / 0.15);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 1.25rem;
          text-align: left;
        }

        .smc__error-head {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
        }

        .smc__error-icon {
          color: var(--red-500);
          margin-top: 2px;
          flex-shrink: 0;
        }

        .smc__error-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 0.25rem 0;
        }

        .smc__error-desc {
          font-size: 0.8rem;
          color: var(--red-300);
          margin: 0;
        }

        .smc__retry-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #ffffff;
          font-size: 0.8rem;
          font-weight: 600;
          padding: 0.5rem 0.85rem;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .smc__retry-btn:hover {
          background: rgba(255, 255, 255, 0.12);
        }

        /* ==========================================================================
           RESPONSIVE OVERRIDES
           ========================================================================== */
        @media (max-width: 768px) {
          .smc {
            padding: 1.25rem;
            margin: 1rem 1rem;
          }
          .smc__top {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
          .smc__score {
            align-items: flex-start;
          }
          .smc__grid {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
        }
      `}</style>
      </section>
    </div>
  );
}
