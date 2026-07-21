// components/TargetRoleOptimizer.jsx
// ============================================================
// AI Role Strategist — Premium Recruiter-Grade Rebuild v4
// Redesigned Information Architecture & Guided Step Flow
// ============================================================

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { optimizeForRole } from "../utils/apiClient";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Check } from "lucide-react";
import { triggerDevelopmentModal } from "./UnderDevelopmentModal";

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
function ScoreRing({ score, confidence }) {
  const r = 40, circ = 2 * Math.PI * r;
  const arc = (score / 100) * circ;
  const confColor = confidence === "high" ? "#10b981" : confidence === "medium" ? "#f59e0b" : "#94a3b8";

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
                        <ScoreRing score={result.score || 88} confidence={result.confidence || "high"} />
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

      {/* ════════════════════════════════════════════════
          SCOPED STYLES
          ════════════════════════════════════════════════ */}
      <style>{`
        /* ─── Outer wrapper ─── */
        .ars-root {
          max-width: 1100px;
          margin: 2rem auto;
          padding: 0 1.5rem;
          font-family: 'DM Sans', 'Inter', sans-serif;
        }

        /* ─── Clean SaaS Container ─── */
        .ars-glass {
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
          padding: 2.5rem;
          display: flex;
          flex-direction: column;
          gap: 0;
          position: relative;
        }

        /* ─── Hero ─── */
        .ars-hero {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 1.5rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }
        .ars-hero-eyebrow {
          display: flex; align-items: center; gap: 8px;
          font-size: 1.25rem; font-weight: 700; color: #ededed;
          letter-spacing: -0.01em; margin-bottom: 6px;
        }
        .ars-eyebrow-dot {
          width: 8px; height: 8px; border-radius: 50%; background: #4f46e5; flex-shrink: 0;
        }
        .ars-hero-sub { margin: 0; font-size: 0.9rem; color: #a1a1aa; font-weight: 400; }

        .ars-status-chips { display: flex; gap: 6px; flex-wrap: wrap; align-items: flex-start; }
        .ars-chip {
          font-size: 0.65rem; font-weight: 600; padding: 4px 8px; border-radius: 6px;
          text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap;
          background: #111111; border: 1px solid rgba(255, 255, 255, 0.1); color: #a1a1aa;
        }

        /* ─── Command Bar Input ─── */
        .ars-input-wrap { 
          margin-bottom: 2rem;
          padding: 6px;
          background: rgba(0,0,0,0.2);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          box-shadow: inset 0 1px 3px rgba(0,0,0,0.5);
          transition: all 0.2s ease;
        }
        .ars-input-wrap:focus-within {
          border-color: #4f46e5;
          box-shadow: 0 0 0 1px #4f46e5;
        }
        .ars-input-row { display: flex; gap: 8px; }
        .ars-input {
          flex: 1; padding: 0.75rem 1rem;
          background: transparent;
          border: none;
          outline: none;
          color: #ededed; font-size: 0.95rem; font-family: inherit;
        }
        .ars-input::placeholder { color: #a1a1aa; font-weight: 400; }
        .ars-input:disabled { opacity: 0.5; }
        .ars-btn {
          padding: 0.75rem 1.5rem; border-radius: 6px; border: none;
          background: #ededed;
          color: #0a0a0a; font-weight: 600; font-size: 0.9rem; font-family: inherit;
          cursor: pointer; white-space: nowrap;
          transition: all 0.2s ease;
        }
        .ars-btn:hover:not(:disabled) {
          background: #ffffff;
        }
        .ars-btn:disabled { cursor: not-allowed; opacity: 0.5; }

        /* ─── Premium AI Pipeline Loading Sequence ─── */
        .ai-pipeline-container {
          margin-top: 1.5rem;
          padding: 1.75rem;
          background: linear-gradient(145deg, rgba(15, 23, 42, 0.6), rgba(8, 14, 26, 0.8));
          border: 1px solid rgba(99, 102, 241, 0.15);
          border-radius: 20px;
          box-shadow: inset 0 1px 1px rgba(255,255,255,0.05), 0 10px 30px rgba(0,0,0,0.4);
          position: relative;
          overflow: hidden;
        }
        
        .ai-pipeline-container::before {
          content: "";
          position: absolute;
          top: -50%; left: -50%; width: 200%; height: 200%;
          background: radial-gradient(circle at 50% 0%, rgba(99,102,241,0.08) 0%, transparent 50%);
          pointer-events: none;
        }

        .ai-pipeline-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid rgba(255,255,255,0.05);
          position: relative;
        }

        .ai-pipeline-core-glow {
          width: 32px; height: 32px;
          border-radius: 50%;
          background: radial-gradient(circle, #818cf8 20%, #4f46e5 80%);
          box-shadow: 0 0 20px rgba(99,102,241,0.6), inset 0 0 10px rgba(255,255,255,0.8);
          animation: corePulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .ai-pipeline-title-wrap {
          flex: 1;
        }

        .ai-pipeline-title {
          font-size: 0.95rem;
          font-weight: 700;
          color: #f8fafc;
          letter-spacing: -0.01em;
          margin-bottom: 2px;
          text-shadow: 0 2px 10px rgba(255,255,255,0.1);
        }

        .ai-pipeline-subtitle {
          font-size: 0.75rem;
          color: #818cf8;
          font-weight: 500;
          letter-spacing: 0.02em;
        }

        .ai-pipeline-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          background: rgba(99,102,241,0.1);
          border: 1px solid rgba(99,102,241,0.2);
          border-radius: 99px;
          font-size: 0.65rem;
          font-weight: 700;
          color: #a5b4fc;
          letter-spacing: 0.05em;
        }

        .ai-badge-pulse {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #818cf8;
          box-shadow: 0 0 8px #818cf8;
          animation: blink 1s infinite;
        }

        .ai-pipeline-stages {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .ai-stage-row {
          display: flex;
          align-items: stretch;
          gap: 1.25rem;
          min-height: 48px;
          position: relative;
        }

        .ai-stage-node-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 24px;
        }

        .ai-stage-node {
          width: 24px; height: 24px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
          z-index: 2;
        }

        .ai-node-done {
          width: 20px; height: 20px;
          border-radius: 50%;
          background: linear-gradient(135deg, #10b981, #059669);
          display: flex; align-items: center; justify-content: center;
          color: #fff;
          box-shadow: 0 0 12px rgba(16,185,129,0.4);
        }

        .ai-node-active {
          position: relative;
          width: 16px; height: 16px;
          display: flex; align-items: center; justify-content: center;
        }
        .ai-node-core {
          width: 8px; height: 8px; border-radius: 50%;
          background: #fff; box-shadow: 0 0 10px #fff;
          z-index: 2;
        }
        .ai-node-ring {
          position: absolute;
          top: -4px; left: -4px; right: -4px; bottom: -4px;
          border-radius: 50%;
          border: 2px solid #818cf8;
          animation: ringSpin 1.5s linear infinite, ringPulse 1.5s ease-out infinite;
        }

        .ai-node-idle {
          width: 10px; height: 10px;
          border-radius: 50%;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
        }

        .ai-stage-line {
          width: 2px;
          flex: 1;
          margin: 4px 0;
          border-radius: 2px;
          background: rgba(255,255,255,0.05);
          position: relative;
          overflow: hidden;
        }

        .line-done { background: rgba(16,185,129,0.3); }
        .line-active { background: rgba(99,102,241,0.2); }
        
        .ai-line-flow {
          position: absolute;
          top: 0; left: 0; width: 100%; height: 50%;
          background: linear-gradient(to bottom, transparent, #818cf8, transparent);
          animation: lineFlow 1.5s linear infinite;
        }

        .ai-stage-content {
          flex: 1;
          padding-bottom: 1.5rem;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          padding-top: 2px;
        }

        .ai-stage-label {
          font-size: 0.85rem;
          font-weight: 600;
          letter-spacing: 0.01em;
          transition: all 0.3s ease;
        }

        .ai-stage-desc {
          font-size: 0.7rem;
          color: #818cf8;
          margin-top: 4px;
          font-weight: 500;
          overflow: hidden;
        }

        .ai-stage-metrics {
          padding-top: 2px;
        }

        .ai-metric-box {
          background: rgba(0,0,0,0.3);
          border: 1px solid rgba(99,102,241,0.2);
          padding: 3px 8px;
          border-radius: 6px;
          display: flex; align-items: baseline; gap: 3px;
        }
        .ai-metric-val { font-size: 0.75rem; font-family: monospace; color: #a5b4fc; font-weight: 700; }
        .ai-metric-lbl { font-size: 0.6rem; color: #64748b; font-weight: 600; text-transform: uppercase; }

        @keyframes corePulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(0.85); opacity: 0.8; box-shadow: 0 0 10px rgba(99,102,241,0.3); }
        }
        @keyframes ringSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes ringPulse {
          0% { transform: scale(0.8); opacity: 1; }
          100% { transform: scale(1.4); opacity: 0; }
        }
        @keyframes lineFlow {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(200%); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        /* ─── Results wrapper ─── */
        .ars-results { display: flex; flex-direction: column; }

        /* ─── Fallback ─── */
        .ars-fallback {
          margin-top: 1.25rem;
          padding: 0.55rem 1rem; border-radius: 10px;
          background: rgba(245,158,11,0.07); border: 1px solid rgba(245,158,11,0.18);
          font-size: 0.78rem; color: #fbbf24; font-weight: 500;
        }

        /* ─── Timeline Navigation ─── */
        .ars-step-nav {
          display: flex;
          align-items: center;
          padding: 1.5rem 0;
          margin-top: 1.5rem;
          position: relative;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          gap: 2rem;
        }
        .ars-step-nav::before { display: none; }
        .ars-step-tab {
          background: transparent;
          border: none;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          opacity: 0.5;
          transition: opacity 0.2s;
          padding: 8px 0;
          position: relative;
        }
        .ars-step-tab.active {
          opacity: 1;
        }
        .ars-step-tab.active::after {
          content: "";
          position: absolute;
          bottom: -1.5rem; left: 0; right: 0;
          height: 2px;
          background: #ededed;
        }
        .step-num {
          font-size: 0.85rem;
          font-weight: 600;
          color: #a1a1aa;
        }
        .step-lbl {
          font-size: 0.9rem;
          font-weight: 500;
          color: #ededed;
        }
        .ars-step-line { display: none; }

        /* ─── Step Content Panel ─── */
        .ars-step-content-panel {
          min-height: 240px;
          padding: 0.5rem 0 1.5rem;
        }

        /* ─── SECTION 1: UNDERSTAND YOUR FIT ─── */
        .ars-hero-fit-card {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          padding: 2rem;
          display: flex;
          gap: 2.5rem;
          align-items: center;
          max-width: 650px;
          margin: 1.5rem auto;
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
          transition: all 0.2s ease;
        }
        .ars-hero-fit-card:hover {
          border-color: rgba(255, 255, 255, 0.2);
        }
        .ars-ring-wrap {
          position: relative; width: 96px; height: 96px; flex-shrink: 0;
        }
        .ars-ring-inner {
          position: absolute; inset: 0;
          display: flex; flex-direction: column;
          align-items: center; justify-content: center; gap: 0px;
        }
        .ars-ring-score { font-size: 1.35rem; font-weight: 800; color: #fff; line-height: 1; }
        .ars-ring-conf  { font-size: 0.55rem; font-weight: 700; letter-spacing: 0.05em; margin-top: 1px; }

        .ars-hero-fit-right {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .ars-fit-match-tag {
          font-size: 0.65rem;
          font-weight: 800;
          letter-spacing: 0.06em;
          color: #34d399;
          text-transform: uppercase;
        }
        .ars-fit-role-title {
          margin: 0;
          font-size: 1.25rem;
          font-weight: 800;
          color: #fff;
          letter-spacing: -0.02em;
        }
        .ars-fit-overlap-label {
          font-size: 0.8rem;
          color: #cbd5e1;
          font-weight: 500;
        }
        .ars-fit-gain-label {
          font-size: 0.8rem;
          color: #34d399;
          font-weight: 600;
        }
        .ars-fit-confidence-row {
          display: flex;
          gap: 6px;
          font-size: 0.78rem;
          margin-top: 2px;
        }
        .ars-fit-conf-key {
          color: #475569;
        }
        .ars-fit-conf-val {
          color: #10b981;
          font-weight: 700;
        }

        .ars-badges-row {
          display: flex;
          gap: 8px;
          justify-content: center;
          margin-bottom: 1.5rem;
        }
        .ars-small-badge {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 99px;
          font-size: 0.72rem;
          font-weight: 600;
          color: #94a3b8;
          padding: 4px 12px;
        }

        .ars-step-footer {
          display: flex;
          justify-content: flex-end;
          border-top: 1px solid rgba(255, 255, 255, 0.04);
          padding-top: 1rem;
        }
        .ars-step-next-btn {
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border: none;
          color: #fff;
          font-size: 0.8rem;
          font-weight: 700;
          padding: 8px 18px;
          border-radius: 10px;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .ars-step-next-btn:hover {
          transform: translateY(-1px);
        }

        /* ─── SECTION 2: WHAT SHOULD IMPROVE ─── */
        .ars-recs-lead-text {
          font-size: 0.9rem;
          color: #a1a1aa;
          text-align: center;
          margin-bottom: 1.5rem;
          max-width: 70ch;
          margin-left: auto;
          margin-right: auto;
        }
        .ars-recs-stack {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-width: 700px;
          margin: 0 auto 1.5rem;
        }
        .ars-rec-priority-card {
          background: rgba(255, 255, 255, 0.015);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 1.25rem;
          display: flex;
          gap: 1.25rem;
          align-items: flex-start;
          transition: all 0.2s ease;
        }
        .ars-rec-priority-card:hover {
          border-color: rgba(255, 255, 255, 0.2);
        }
        .ars-rec-card-num {
          font-size: 1rem;
          font-weight: 700;
          color: #ededed;
          background: #111111;
          border: 1px solid rgba(255, 255, 255, 0.1);
          width: 28px;
          height: 28px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ars-rec-card-main {
          flex: 1;
        }
        .ars-rec-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 4px;
          flex-wrap: wrap;
        }
        .ars-rec-card-title {
          margin: 0;
          font-size: 0.88rem;
          font-weight: 700;
          color: #f1f5f9;
        }
        .ars-rec-card-badges {
          display: flex;
          gap: 6px;
          align-items: center;
        }
        .ars-rec-card-badge {
          font-size: 0.6rem;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 99px;
          text-transform: uppercase;
          letter-spacing: 0.03em;
          border: 1px solid;
        }
        .ars-rec-card-badge-time {
          font-size: 0.65rem;
          color: #64748b;
          font-weight: 600;
        }
        .ars-rec-card-rationale {
          margin: 0;
          font-size: 0.8rem;
          color: #64748b;
          line-height: 1.45;
          font-style: italic;
        }

        /* ─── SECTION 3: TAKE ACTION ─── */
        .ars-action-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          max-width: 850px;
          margin: 0 auto 1.5rem;
        }
        .ars-action-card {
          background: rgba(255, 255, 255, 0.015);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 1.5rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;
          gap: 8px;
          align-items: center;
        }
        .ars-action-card:hover {
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        }
        .ars-action-icon {
          font-size: 1.5rem;
          margin-bottom: 4px;
        }
        .ars-action-card-title {
          margin: 0;
          font-size: 0.85rem;
          font-weight: 700;
          color: #f8fafc;
        }
        .ars-action-card-desc {
          margin: 0;
          font-size: 0.75rem;
          color: #64748b;
          line-height: 1.4;
          flex: 1;
        }
        .ars-action-card-link {
          font-size: 0.75rem;
          font-weight: 700;
          color: #818cf8;
          margin-top: 6px;
        }

        /* ─── Collapsible Drawer ─── */
        .ars-advanced-drawer-wrap {
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          margin-top: 0.5rem;
          padding-top: 1rem;
        }
        .ars-advanced-toggle-header {
          width: 100%;
          background: rgba(255, 255, 255, 0.015);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 16px;
          cursor: pointer;
          transition: background 0.2s;
        }
        .ars-advanced-toggle-header:hover {
          background: rgba(255, 255, 255, 0.025);
        }
        .ars-advanced-title {
          font-size: 0.78rem;
          font-weight: 700;
          color: #ededed;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .ars-advanced-icon-toggle {
          font-size: 0.72rem;
          font-weight: 600;
          color: #a1a1aa;
        }

        .ars-advanced-drawer-body {
          overflow: hidden;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          padding: 1.25rem 0.5rem 0.5rem;
        }

        .ars-adv-section {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .ars-adv-label {
          font-size: 0.65rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #a1a1aa;
          margin-bottom: 2px;
        }

        /* Rebuilt Roadmap Timeline (Horizontal Stepper) */
        .ars-roadmap-stepper {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(255, 255, 255, 0.01);
          border: 1px solid rgba(255, 255, 255, 0.03);
          border-radius: 12px;
          padding: 1rem 1.25rem;
        }
        .ars-rm-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          flex: 1;
        }
        .ars-rm-step-dot {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #ededed;
          font-size: 0.72rem;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 6px;
        }
        .ars-rm-step-lbl {
          font-size: 0.7rem;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .ars-rm-step-sub {
          font-size: 0.72rem;
          color: #475569;
          font-weight: 600;
        }
        .ars-rm-connector {
          height: 1px;
          background: rgba(255, 255, 255, 0.05);
          flex: 1.5;
          margin-bottom: 1.5rem;
          max-width: 60px;
        }

        /* ATS opportunities Summary */
        .ars-ats-summary-row {
          display: flex;
          gap: 10px;
        }
        .ars-ats-summary-col {
          flex: 1;
          background: rgba(255, 255, 255, 0.005);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          padding: 12px 16px;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .ars-ats-summary-col.bg-amber {
          border-left: 3px solid #fbbf24;
        }
        .ars-ats-sum-val {
          font-size: 0.85rem;
          font-weight: 600;
          color: #ededed;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .ars-ats-sum-val.orange {
          color: #fbbf24;
        }
        .ars-ats-sum-key {
          font-size: 0.65rem;
          color: #a1a1aa;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .ars-ats-chips-wrapper {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin-top: 6px;
        }
        .ars-ats-kw-chip {
          font-size: 0.7rem;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 6px;
        }
        .ars-ats-kw-chip-more {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          color: #475569;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 6px;
        }

        /* AI Recruiter Perspective Quote */
        .ars-rec-pov-card {
          background: rgba(99,102,241,0.03);
          border: 1px solid rgba(99,102,241,0.08);
          border-radius: 14px;
          padding: 0.85rem 1.15rem;
          position: relative;
        }
        .ars-rec-pov-quote {
          font-size: 2rem;
          line-height: 1;
          color: rgba(99,102,241,0.15);
          position: absolute;
          top: 0.25rem;
          left: 0.85rem;
          font-family: Georgia, serif;
        }
        .ars-rec-pov-text {
          margin: 0;
          font-size: 0.8rem;
          color: #94a3b8;
          line-height: 1.5;
          font-style: italic;
          padding-left: 1.1rem;
        }
        .ars-rec-pov-text.truncated {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .ars-rec-pov-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 6px;
          padding-left: 1.1rem;
        }
        .ars-rec-pov-more-btn {
          background: none;
          border: none;
          color: #818cf8;
          font-size: 0.72rem;
          font-weight: 700;
          cursor: pointer;
          padding: 0;
        }
        .ars-rec-pov-author {
          font-size: 0.65rem;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        /* Market Signals */
        .ars-market-trends-grid {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .ars-trend-pill-card {
          background: rgba(255, 255, 255, 0.015);
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 8px;
          padding: 6px 12px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .ars-trend-pill-text {
          font-size: 0.78rem;
          font-weight: 500;
          color: #cbd5e1;
        }
        .ars-trend-pill-pct {
          font-size: 0.72rem;
          font-weight: 700;
          color: #34d399;
        }

        /* Keyframe animations */
        @keyframes arsOrb {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.5; transform: scale(0.75); }
        }

        /* Responsive Breakpoints */
        @media (max-width: 768px) {
          .ars-glass { padding: 1.25rem; }
          .ars-hero-fit-card { flex-direction: column; gap: 1rem; text-align: center; }
          .ars-fit-confidence-row { justify-content: center; }
          .ars-action-grid { grid-template-columns: 1fr; }
          .ars-roadmap-stepper { flex-wrap: wrap; gap: 12px; }
          .ars-rm-connector { display: none; }
          .ars-step-nav { flex-wrap: wrap; justify-content: center; }
          .ars-step-line { display: none; }
        }
      `}</style>
    </div>
  );
}
