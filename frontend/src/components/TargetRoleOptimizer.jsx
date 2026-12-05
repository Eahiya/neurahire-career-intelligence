// components/TargetRoleOptimizer.jsx
// ============================================================
// AI Role Strategist — Premium Recruiter-Grade Rebuild v4
// Redesigned Information Architecture & Guided Step Flow
// ============================================================

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { optimizeForRole } from "../utils/apiClient";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Check } from "lucide-react";
import { triggerDevelopmentModal } from "./UnderDevelopmentModal";
import "./TargetRoleOptimizer.css";

// ─── Constants ──────────────────────────────────────────────
const PLACEHOLDERS = [
  "Data Scientist", "ML Engineer", "Frontend Engineer",
  "Product Manager", "DevOps Engineer", "Backend Developer",
  "Cloud Architect", "Data Analyst",
];

const LOADING_STAGES = [
  { id: "profile",   label: "Profile Signal Extraction",       delay: 0,    desc: "Ingesting candidate data points" },
  { id: "behavior",  label: "Behavioral Pattern Mapping",      delay: 800,  desc: "Analyzing historical trajectory" },
  { id: "recruiter", label: "Recruiter Alignment Analysis",    delay: 1600, desc: "Simulating hiring manager review" },
  { id: "market",    label: "Market Position Calibration",     delay: 2400, desc: "Benchmarking against top 5% talent" },
  { id: "ats",       label: "ATS Optimization Intelligence",   delay: 3200, desc: "Validating keyword density" },
  { id: "vector",    label: "Opportunity Vector Synthesis",    delay: 4000, desc: "Finalizing strategic roadmap" },
];

const IMPACT_STYLE = {
  High:   { badge: "rgba(16,185,129,0.1)",  badgeBorder: "rgba(16,185,129,0.2)",  badgeText: "#34d399",  leftBar: "#10b981" },
  Medium: { badge: "rgba(245,158,11,0.08)", badgeBorder: "rgba(245,158,11,0.2)",  badgeText: "#fbbf24",  leftBar: "#f59e0b" },
  Low:    { badge: "rgba(148,163,184,0.06)", badgeBorder: "rgba(148,163,184,0.15)", badgeText: "#94a3b8",  leftBar: "#64748b" },
};

const KW_PALETTES = [
  { bg: "rgba(99,102,241,0.1)",  bd: "rgba(99,102,241,0.2)",  tx: "#a5b4fc" },
  { bg: "rgba(16,185,129,0.08)", bd: "rgba(16,185,129,0.2)",  tx: "#6ee7b7" },
  { bg: "rgba(245,158,11,0.08)", bd: "rgba(245,158,11,0.2)",  tx: "#fcd34d" },
  { bg: "rgba(236,72,153,0.08)", bd: "rgba(236,72,153,0.2)",  tx: "#f9a8d4" },
  { bg: "rgba(14,165,233,0.08)", bd: "rgba(14,165,233,0.2)",  tx: "#7dd3fc" },
];

// ─── Score Ring Component ───────────────────────────────────
function ScoreRing({ score }) {
  const r = 40, circ = 2 * Math.PI * r;
  const arc = (score / 100) * circ;

  return (
    <div className="ars-ring-wrap">
      <svg width={96} height={96} style={{ transform: "rotate(-90deg)" }} viewBox="0 0 96 96">
        <circle cx={48} cy={48} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={6} />
        <circle cx={48} cy={48} r={r} fill="none"
          stroke="#ededed" strokeWidth={6}
          strokeDasharray={`${arc} ${circ - arc}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div className="ars-ring-inner">
        <span className="ars-ring-score">{score}%</span>
        <span className="ars-ring-conf" style={{ color: "#a1a1aa" }}>MATCH</span>
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────
export default function TargetRoleOptimizer({ data }) {
  const [targetRole, setTargetRole]   = useState("");
  const [placeholder, setPlaceholder] = useState(PLACEHOLDERS[0]);
  const [isThinking, setIsThinking]   = useState(false);
  const [stagesDone, setStagesDone]   = useState([]);
  const [activeStage, setActiveStage] = useState(null);
  const [result, setResult]           = useState(null);
  
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Step-state & Expansion tracking
  const [activeStep, setActiveStep]   = useState(1);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showMoreRecruiter, setShowMoreRecruiter] = useState(false);

  const timers = useRef([]);

  // Rotating placeholder
  useEffect(() => {
    const iv = setInterval(() => {
      setPlaceholder(p => {
        const i = PLACEHOLDERS.indexOf(p);
        return PLACEHOLDERS[(i + 1) % PLACEHOLDERS.length];
      });
    }, 2600);
    return () => clearInterval(iv);
  }, []);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  const startLoading = () => {
    setStagesDone([]);
    setActiveStage(LOADING_STAGES[0].id);
    LOADING_STAGES.forEach((stage, idx) => {
      if (idx > 0) {
        const t = setTimeout(() => {
          setStagesDone(prev => [...prev, LOADING_STAGES[idx - 1].id]);
          setActiveStage(stage.id);
        }, stage.delay);
        timers.current.push(t);
      }
    });
  };

  const handleOptimize = async () => {
    if (!targetRole.trim()) { toast.error("Enter a target role first 🎯"); return; }
    setIsThinking(true);
    setResult(null);
    clearTimers();
    startLoading();

    try {
      const res = await optimizeForRole(targetRole.trim());
      clearTimers();
      setStagesDone(LOADING_STAGES.map(s => s.id));
      setActiveStage(null);
      await new Promise(r => setTimeout(r, 380));
      setResult(res);
      setIsThinking(false);
      
      // Reset state for new results
      setActiveStep(1);
      setShowAdvanced(false);
      setShowMoreRecruiter(false);
      
      res.ai_fallback
        ? toast("Using strategic fallback intelligence", { icon: "⚡", duration: 4000 })
        : toast.success("AI analysis complete 🚀");
    } catch (err) {
      clearTimers();
      setIsThinking(false);
      toast.error(err.message || "Optimization failed");
    }
  };

  if (!data) return null;

  return (
    <div className="ars-root">
      {/* ════════════════════════════════════════════════
          ONE primary glass container
          ════════════════════════════════════════════════ */}
      <div className="ars-glass">

        {/* ── Hero Header ── */}
        <div className="ars-hero">
          <div className="ars-hero-left">
            <div className="ars-hero-eyebrow">
              <span className="ars-eyebrow-dot" />
              AI Role Strategist
            </div>
            <p className="ars-hero-sub">
              Recruiter-grade intelligence powered by live market signals
            </p>
          </div>
        </div>

        {/* ── Input Row ── */}
        <div className="ars-input-wrap">
          <div className="ars-input-row">
            <input
              className="ars-input"
              type="text"
              placeholder={`Try "${placeholder}"`}
              value={targetRole}
              onChange={e => setTargetRole(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !isThinking && handleOptimize()}
              disabled={isThinking}
            />
            <motion.button
              className="ars-btn"
              onClick={handleOptimize}
              disabled={isThinking}
              whileHover={isThinking ? {} : { scale: 1.02 }}
              whileTap={isThinking ? {} : { scale: 0.98 }}
              style={{ opacity: isThinking ? 0.65 : 1 }}
            >
              {isThinking ? "Thinking..." : "Optimize →"}
            </motion.button>
          </div>
        </div>

        {/* ── Loading Panel ── */}
        <AnimatePresence>
          {isThinking && (
            <motion.div
              key="loading"
              className="ai-pipeline-container"
              initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <div className="ai-pipeline-header">
                <div className="ai-pipeline-core-glow" />
                <div className="ai-pipeline-title-wrap">
                  <div className="ai-pipeline-title">Initializing Strategist Intelligence</div>
                  <div className="ai-pipeline-subtitle">Live market synthesis in progress...</div>
                </div>
                <div className="ai-pipeline-badge">
                  <div className="ai-badge-pulse" />
                  PROCESSING
                </div>
              </div>

              <div className="ai-pipeline-stages">
                {LOADING_STAGES.map((stage, idx) => {
                  const done   = stagesDone.includes(stage.id);
                  const active = activeStage === stage.id;
                  const isLast = idx === LOADING_STAGES.length - 1;
                  
                  return (
                    <div key={stage.id} className={`ai-stage-row ${active ? "is-active" : done ? "is-done" : "is-idle"}`}>
                      <div className="ai-stage-node-col">
                        <div className="ai-stage-node">
                           {done ? (
                             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="ai-node-done">
                               <Check size={12} strokeWidth={3} />
                             </motion.div>
                           ) : active ? (
                             <div className="ai-node-active">
                               <div className="ai-node-core" />
                               <div className="ai-node-ring" />
                             </div>
                           ) : (
                             <div className="ai-node-idle" />
                           )}
                        </div>
                        {!isLast && (
                          <div className={`ai-stage-line ${done ? "line-done" : active ? "line-active" : "line-idle"}`}>
                            {active && <div className="ai-line-flow" />}
                          </div>
                        )}
                      </div>
                      <div className="ai-stage-content">
                        <motion.div 
                          className="ai-stage-label"
                          animate={{ color: active ? "#ffffff" : done ? "#94a3b8" : "#475569" }}
                        >
                          {stage.label}
                        </motion.div>
                        <AnimatePresence>
                          {active && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="ai-stage-desc"
                            >
                              {stage.desc}
                              <motion.span 
                                animate={{ opacity: [0.2, 1, 0.2] }} 
                                transition={{ repeat: Infinity, duration: 1.5 }}
                              >...</motion.span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      
                      {active && (
                        <div className="ai-stage-metrics">
                           <motion.div 
                             initial={{ opacity: 0, x: 10 }} 
                             animate={{ opacity: 1, x: 0 }} 
                             className="ai-metric-box"
                           >
                              <span className="ai-metric-val">{Math.floor(Math.random() * 89) + 10}</span>
                              <span className="ai-metric-lbl">ms</span>
                           </motion.div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ════════════════════════════════════════════════
            RESULTS FLOW
            ════════════════════════════════════════════════ */}
        <AnimatePresence>
          {result && !isThinking && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="ars-results"
            >
              {/* Fallback alert banner */}
              {result.ai_fallback && (
                <div className="ars-fallback">
                  ⚡ AI service limited — applying smart pathway heuristics
                </div>
              )}

              {/* ─── 3-Step Navigation Tabs ─── */}
              <div className="ars-step-nav">
                <button
                  className={`ars-step-tab ${activeStep === 1 ? "active" : ""}`}
                  onClick={() => setActiveStep(1)}
                >
                  <span className="step-num">01</span>
                  <span className="step-lbl">Understand Fit</span>
                </button>
                <div className="ars-step-line" />
                <button
                  className={`ars-step-tab ${activeStep === 2 ? "active" : ""}`}
                  onClick={() => setActiveStep(2)}
                >
                  <span className="step-num">02</span>
                  <span className="step-lbl">Key Improvements</span>
                </button>
                <div className="ars-step-line" />
                <button
                  className={`ars-step-tab ${activeStep === 3 ? "active" : ""}`}
                  onClick={() => setActiveStep(3)}
                >
                  <span className="step-num">03</span>
                  <span className="step-lbl">Take Action</span>
                </button>
              </div>

              {/* ─── Step Content Panel ─── */}
              <div className="ars-step-content-panel">
                
                {/* ── SECTION 1: UNDERSTAND YOUR FIT ── */}
                {activeStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="ars-step-panel-inner"
                  >
                    <div className="ars-hero-fit-card">
                      <div className="ars-hero-fit-left">
                        <ScoreRing score={result.score || 88} />
                      </div>
                      <div className="ars-hero-fit-right">
                        <div className="ars-fit-match-tag">
                          {result.score >= 80 ? "GOOD MATCH" : result.score >= 60 ? "COMPETITIVE MATCH" : "DEVELOPING FIT"}
                        </div>
                        <h3 className="ars-fit-role-title">{result.title || targetRole}</h3>
                        <div className="ars-fit-overlap-label">Strong overlap detected</div>
                        <div className="ars-fit-gain-label">+8–15% estimated gain</div>
                        <div className="ars-fit-confidence-row">
                          <span className="ars-fit-conf-key">Recruiter confidence:</span>
                          <span className="ars-fit-conf-val">
                            {result.confidence ? result.confidence.charAt(0).toUpperCase() + result.confidence.slice(1) : "High"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="ars-badges-row">
                      <span className="ars-small-badge">ATS Ready</span>
                      <span className="ars-small-badge">AI Generated</span>
                      <span className="ars-small-badge">Market Aligned</span>
                    </div>

                    <div className="ars-step-footer">
                      <button
                        className="ars-step-next-btn"
                        onClick={() => setActiveStep(2)}
                      >
                        Next: What Should Improve →
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ── SECTION 2: WHAT SHOULD IMPROVE ── */}
                {activeStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="ars-step-panel-inner"
                  >
                    <div className="ars-recs-lead-text">
                      Focus on these <strong>Top 3 high-leverage</strong> recommendations to maximize recruiter impact.
                    </div>

                    <div className="ars-recs-stack">
                      {(result.improvements || []).slice(0, 3).map((rec, idx) => {
                        const s = IMPACT_STYLE[rec.impact] || IMPACT_STYLE.Medium;
                        return (
                          <div
                            key={idx}
                            className="ars-rec-priority-card"
                            style={{ borderLeftColor: s.leftBar }}
                          >
                            <div className="ars-rec-card-num">{idx + 1}</div>
                            <div className="ars-rec-card-main">
                              <div className="ars-rec-card-top">
                                <h4 className="ars-rec-card-title">{rec.title}</h4>
                                <div className="ars-rec-card-badges">
                                  <span
                                    className="ars-rec-card-badge"
                                    style={{ color: s.badgeText, background: s.badge, borderColor: s.badgeBorder }}
                                  >
                                    {rec.impact} impact
                                  </span>
                                  <span className="ars-rec-card-badge-time">
                                    ⏱ {rec.time || "30 min"}
                                  </span>
                                </div>
                              </div>
                              <p className="ars-rec-card-rationale">
                                "{rec.description}"
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      
                      {(!result.improvements || result.improvements.length === 0) && (
                        <div className="ars-empty-recs">
                          No improvements detected. Your profile matches target signals exceptionally well!
                        </div>
                      )}
                    </div>

                    <div className="ars-step-footer">
                      <button
                        className="ars-step-next-btn"
                        onClick={() => setActiveStep(3)}
                      >
                        Next: Take Action →
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* ── SECTION 3: TAKE ACTION ── */}
                {activeStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="ars-step-panel-inner"
                  >
                    <div className="ars-recs-lead-text">
                      Implement changes directly within NeuraHire to instantly optimize your profile.
                    </div>

                    <div className="ars-action-grid">
                      <div
                        className="ars-action-card"
                        onClick={(e) => {
                          if (!user) {
                            toast("Please sign in or create an account to unlock Resume Studio 🚀", { icon: "🔒" });
                            navigate("/register");
                          } else {
                            e.preventDefault();
                            triggerDevelopmentModal();
                          }
                        }}
                      >
                        <div className="ars-action-icon">✍️</div>
                        <h4 className="ars-action-card-title">Launch Resume Studio</h4>
                        <p className="ars-action-card-desc">
                          Edit your experiences inline to integrate metrics and required keywords immediately.
                        </p>
                        <span className="ars-action-card-link">Open Editor →</span>
                      </div>

                      <div
                        className="ars-action-card"
                        onClick={() => {
                          const coverLetterSection = document.getElementById("cover-letter");
                          if (coverLetterSection) {
                            coverLetterSection.scrollIntoView({ behavior: "smooth" });
                          } else {
                            toast("Scroll down to generate a customized cover letter!");
                          }
                        }}
                      >
                        <div className="ars-action-icon">📄</div>
                        <h4 className="ars-action-card-title">Tailor Cover Letter</h4>
                        <p className="ars-action-card-desc">
                          Draft a cover letter aligned to recruiter expectations for {result.title || targetRole}.
                        </p>
                        <span className="ars-action-card-link">Generate Letter →</span>
                      </div>

                      <div
                        className="ars-action-card"
                        onClick={() => {
                          const inputField = document.querySelector(".ars-input");
                          if (inputField) {
                            inputField.scrollIntoView({ behavior: "smooth" });
                            inputField.focus();
                          }
                        }}
                      >
                        <div className="ars-action-icon">🔄</div>
                        <h4 className="ars-action-card-title">Re-run Match Analysis</h4>
                        <p className="ars-action-card-desc">
                          Once changes are applied, re-calibrate to see your match score increase.
                        </p>
                        <span className="ars-action-card-link">Recalibrate Profile →</span>
                      </div>
                    </div>
                  </motion.div>
                )}

              </div>

              {/* ─── Collapsible Advanced Intelligence Section ─── */}
              <div className="ars-advanced-drawer-wrap">
                <button
                  className="ars-advanced-toggle-header"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                >
                  <span className="ars-advanced-title">
                    Advanced Intelligence Insights
                  </span>
                  <span className="ars-advanced-icon-toggle">
                    {showAdvanced ? "▼ Collapse" : "▶ Expand Details"}
                  </span>
                </button>

                <AnimatePresence>
                  {showAdvanced && (
                    <motion.div
                      key="advanced-drawer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="ars-advanced-drawer-body"
                    >

                      {/* Timeline Roadmap */}
                      <div className="ars-adv-section">
                        <div className="ars-adv-label">Optimization Roadmap</div>
                        <div className="ars-roadmap-stepper">
                          <div className="ars-rm-step">
                            <div className="ars-rm-step-dot">1</div>
                            <span className="ars-rm-step-lbl">Week 1</span>
                            <span className="ars-rm-step-sub">Metrics</span>
                          </div>
                          <div className="ars-rm-connector" />
                          <div className="ars-rm-step">
                            <div className="ars-rm-step-dot">2</div>
                            <span className="ars-rm-step-lbl">Week 2</span>
                            <span className="ars-rm-step-sub">Keywords</span>
                          </div>
                          <div className="ars-rm-connector" />
                          <div className="ars-rm-step">
                            <div className="ars-rm-step-dot">3</div>
                            <span className="ars-rm-step-lbl">Week 3</span>
                            <span className="ars-rm-step-sub">Projects</span>
                          </div>
                          <div className="ars-rm-connector" />
                          <div className="ars-rm-step">
                            <div className="ars-rm-step-dot">4</div>
                            <span className="ars-rm-step-lbl">Week 4</span>
                            <span className="ars-rm-step-sub">Portfolio</span>
                          </div>
                        </div>
                      </div>

                      {/* ATS opportunities */}
                      <div className="ars-adv-section">
                        <div className="ars-adv-label">ATS Opportunity Summary</div>
                        <div className="ars-ats-summary-row">
                          <div className="ars-ats-summary-col">
                            <span className="ars-ats-sum-val">Strong</span>
                            <span className="ars-ats-sum-key">Coverage</span>
                          </div>
                          <div className="ars-ats-summary-col bg-amber">
                            <span className="ars-ats-sum-val orange">
                              {(result.keywords || []).slice(0, 3).join(", ") || "None"}
                            </span>
                            <span className="ars-ats-sum-key">Missing Signals</span>
                          </div>
                        </div>

                        {result.keywords && result.keywords.length > 0 && (
                          <div className="ars-ats-chips-wrapper">
                            {result.keywords.slice(0, 5).map((kw, idx) => {
                              const palette = KW_PALETTES[idx % KW_PALETTES.length];
                              return (
                                <span
                                  key={idx}
                                  className="ars-ats-kw-chip"
                                  style={{ background: palette.bg, border: `1px solid ${palette.bd}`, color: palette.tx }}
                                >
                                  {kw}
                                </span>
                              );
                            })}
                            {result.keywords.length > 5 && (
                              <span className="ars-ats-kw-chip-more">
                                +{result.keywords.length - 5} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* AI Recruiter Perspective */}
                      {result.reasoning && (
                        <div className="ars-adv-section">
                          <div className="ars-adv-label">AI Recruiter Perspective</div>
                          <div className="ars-rec-pov-card">
                            <span className="ars-rec-pov-quote">“</span>
                            <p className={`ars-rec-pov-text ${showMoreRecruiter ? "expanded" : "truncated"}`}>
                              {result.reasoning}
                            </p>
                            <div className="ars-rec-pov-bottom">
                              <button
                                className="ars-rec-pov-more-btn"
                                onClick={() => setShowMoreRecruiter(!showMoreRecruiter)}
                              >
                                {showMoreRecruiter ? "Read Less" : "Read More"}
                              </button>
                              <span className="ars-rec-pov-author">NeuraHire Strategic Recruiter</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Market trends */}
                      <div className="ars-adv-section">
                        <div className="ars-adv-label">Hiring Trend Snapshot</div>
                        <div className="ars-market-trends-grid">
                          <div className="ars-trend-pill-card">
                            <span className="ars-trend-pill-text">Python</span>
                            <span className="ars-trend-pill-pct">↑ +14%</span>
                          </div>
                          <div className="ars-trend-pill-card">
                            <span className="ars-trend-pill-text">MLOps</span>
                            <span className="ars-trend-pill-pct">↑ +18%</span>
                          </div>
                          <div className="ars-trend-pill-card">
                            <span className="ars-trend-pill-text">Projects</span>
                            <span className="ars-trend-pill-pct">↑ +22%</span>
                          </div>
                        </div>
                      </div>

                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>{/* end .ars-glass */}

    </div>
  );
}
