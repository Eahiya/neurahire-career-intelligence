// src/components/dsa/CodingReportModal.jsx
// =====================================================
// Premium AI Coding Intelligence Report Modal
// Post-session flagship differentiator
// =====================================================

import React from "react";
import { motion } from "framer-motion";
import {
  X, Brain, Zap, TrendingUp, AlertTriangle, CheckCircle2,
  ChevronRight, Target, Award, Lightbulb, BarChart2
} from "lucide-react";

export default function CodingReportModal({ report, problemTitle, language, onClose }) {
  if (!report) return null;

  const optimizationScore = report.optimization_score ?? 0;
  const interviewScore = report.interview_readiness?.score ?? 0;
  const codeQualityScore = report.code_quality?.score ?? 0;

  const getScoreClass = (score) => {
    if (score >= 75) return "good";
    if (score >= 50) return "mid";
    return "low";
  };

  const getScoreEmoji = (score) => {
    if (score >= 85) return "🏆";
    if (score >= 70) return "✅";
    if (score >= 50) return "⚡";
    return "📈";
  };

  const readinessSignal = report.interview_readiness?.signal || "Developing";
  const signalColor = readinessSignal === "Strong" ? "#10b981" : readinessSignal === "Developing" ? "#f59e0b" : "#ef4444";

  return (
    <motion.div
      className="dsa-report-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="dsa-report-modal"
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
      >
        {/* Header */}
        <div className="dsa-report-header">
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <Brain size={18} style={{ color: "#6366f1" }} />
                <h2 className="dsa-report-title">Coding Intelligence Report</h2>
              </div>
              <p className="dsa-report-subtitle">
                {problemTitle} · {language.charAt(0).toUpperCase() + language.slice(1)} ·
                {report.generated_by === "ai" ? " AI-Powered Analysis" : " Heuristic Analysis"}
              </p>
            </div>
            <button
              onClick={onClose}
              style={{ background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer", padding: 4 }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="dsa-report-body">

          {/* Score Hero */}
          <div className="dsa-report-score-hero">
            <div className="dsa-score-card">
              <div className={`dsa-score-value ${getScoreClass(optimizationScore)}`}>
                {getScoreEmoji(optimizationScore)} {optimizationScore}
              </div>
              <div className="dsa-score-label">Optimization Score</div>
            </div>
            <div className="dsa-score-card">
              <div className={`dsa-score-value ${getScoreClass(interviewScore)}`}>
                {getScoreEmoji(interviewScore)} {interviewScore}
              </div>
              <div className="dsa-score-label">Interview Readiness</div>
            </div>
            <div className="dsa-score-card">
              <div className={`dsa-score-value ${getScoreClass(codeQualityScore)}`}>
                {getScoreEmoji(codeQualityScore)} {codeQualityScore}
              </div>
              <div className="dsa-score-label">Code Quality</div>
            </div>
          </div>

          {/* Brute Force Alert */}
          {report.brute_force_detected && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: "rgba(245, 158, 11, 0.08)",
                border: "1px solid rgba(245, 158, 11, 0.3)",
                borderRadius: 10,
                padding: "12px 16px",
                marginBottom: 20,
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
              }}
            >
              <AlertTriangle size={16} style={{ color: "#f59e0b", marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#f59e0b", marginBottom: 4 }}>
                  Brute-Force Approach Detected
                </div>
                <div style={{ fontSize: "0.8rem", color: "#94a3b8", lineHeight: 1.5 }}>
                  Your solution works, but interviewers at top companies expect optimized approaches.
                  Pattern used: <strong style={{ color: "#e2e8f0" }}>{report.pattern_used}</strong>
                </div>
              </div>
            </motion.div>
          )}

          {/* Complexity */}
          <div className="dsa-report-section">
            <div className="dsa-report-section-title">
              <Zap size={13} style={{ color: "#6366f1" }} /> Complexity Analysis
            </div>
            <div className="dsa-complexity-row">
              <div className="dsa-complexity-card">
                <div className="dsa-complexity-type">Time Complexity</div>
                <div className="dsa-complexity-value">{report.time_complexity?.estimate || "—"}</div>
                <div style={{
                  display: "inline-block",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  color: report.time_complexity?.confidence === "high" ? "#10b981" : "#f59e0b",
                  marginBottom: 6,
                }}>
                  {report.time_complexity?.confidence || "low"} confidence
                </div>
                <div className="dsa-complexity-explanation">{report.time_complexity?.explanation}</div>
              </div>
              <div className="dsa-complexity-card">
                <div className="dsa-complexity-type">Space Complexity</div>
                <div className="dsa-complexity-value">{report.space_complexity?.estimate || "—"}</div>
                <div style={{
                  display: "inline-block",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                  color: report.space_complexity?.confidence === "high" ? "#10b981" : "#f59e0b",
                  marginBottom: 6,
                }}>
                  {report.space_complexity?.confidence || "low"} confidence
                </div>
                <div className="dsa-complexity-explanation">{report.space_complexity?.explanation}</div>
              </div>
            </div>
          </div>

          {/* Interview Readiness */}
          <div className="dsa-report-section">
            <div className="dsa-report-section-title">
              <Target size={13} style={{ color: "#6366f1" }} /> Interview Readiness
            </div>
            <div className="dsa-complexity-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontWeight: 700, color: signalColor, fontSize: "0.9rem" }}>{readinessSignal} Signal</span>
                <span style={{ fontFamily: "monospace", fontSize: "0.8rem", color: "#94a3b8" }}>{interviewScore}/100</span>
              </div>
              <div className="dsa-readiness-bar">
                <motion.div
                  className="dsa-readiness-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${interviewScore}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
                  style={{
                    background: interviewScore >= 75 ? "linear-gradient(90deg, #10b981, #34d399)"
                      : interviewScore >= 50 ? "linear-gradient(90deg, #f59e0b, #fbbf24)"
                      : "linear-gradient(90deg, #ef4444, #f87171)"
                  }}
                />
              </div>
              {report.interview_readiness?.summary && (
                <p style={{ fontSize: "0.83rem", color: "#94a3b8", lineHeight: 1.6, marginTop: 10 }}>
                  {report.interview_readiness.summary}
                </p>
              )}
            </div>
          </div>

          {/* Strengths */}
          {report.strengths?.length > 0 && (
            <div className="dsa-report-section">
              <div className="dsa-report-section-title">
                <Award size={13} style={{ color: "#10b981" }} /> Strengths
              </div>
              {report.strengths.map((s, i) => (
                <motion.div
                  key={i}
                  className="dsa-list-item strength"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                >
                  <CheckCircle2 size={14} style={{ color: "#10b981", flexShrink: 0, marginTop: 2 }} />
                  {s}
                </motion.div>
              ))}
            </div>
          )}

          {/* Improvement Suggestions */}
          {report.improvement_suggestions?.length > 0 && (
            <div className="dsa-report-section">
              <div className="dsa-report-section-title">
                <TrendingUp size={13} style={{ color: "#f59e0b" }} /> Areas to Improve
              </div>
              {report.improvement_suggestions.map((s, i) => (
                <motion.div
                  key={i}
                  className="dsa-list-item improvement"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                >
                  <ChevronRight size={14} style={{ color: "#f59e0b", flexShrink: 0, marginTop: 2 }} />
                  {s}
                </motion.div>
              ))}
            </div>
          )}

          {/* Optimization Hints */}
          {report.optimization_hints?.length > 0 && (
            <div className="dsa-report-section">
              <div className="dsa-report-section-title">
                <Lightbulb size={13} style={{ color: "#6366f1" }} /> Optimization Guidance
              </div>
              {report.optimization_hints.map((h, i) => (
                <motion.div
                  key={i}
                  className="dsa-list-item hint-item"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                >
                  <span style={{ color: "#6366f1", flexShrink: 0 }}>→</span>
                  {h}
                </motion.div>
              ))}
            </div>
          )}

          {/* Next Problem Recommendation */}
          {report.next_problem_recommendation && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))",
                border: "1px solid rgba(99,102,241,0.25)",
                borderRadius: 12,
                padding: "16px 18px",
                marginTop: 8,
              }}
            >
              <div style={{ fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6366f1", marginBottom: 8 }}>
                🎯 Next Challenge
              </div>
              <div style={{ fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>
                {report.next_problem_recommendation.title}
                <span style={{
                  marginLeft: 8,
                  padding: "2px 7px",
                  borderRadius: 4,
                  fontSize: "0.7rem",
                  background: "rgba(245,158,11,0.15)",
                  color: "#f59e0b",
                  fontWeight: 700,
                }}>
                  {report.next_problem_recommendation.difficulty}
                </span>
              </div>
              <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                {report.next_problem_recommendation.reason}
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
