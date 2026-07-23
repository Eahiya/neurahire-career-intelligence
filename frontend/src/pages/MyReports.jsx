import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { fetchRecentHistory, fetchInterviewReports, fetchInterviewReportDetail } from "../utils/apiClient";
import EmptyState from "../components/EmptyState";
import { FileText, ArrowLeft, Download, Plus, Star, ChevronDown, ChevronUp, AlertCircle, CheckCircle2, LayoutDashboard, Mic, Briefcase, Clock, X } from "lucide-react";
import { generateAnalysisPDF } from "../utils/pdfGenerator";
import "../DashboardShared.css";

function ScoreBadge({ score, color }) {
  const s = Math.round(score ?? 0);
  const cls = s >= 75 ? "excellent" : s >= 55 ? "good" : s >= 40 ? "average" : "low";
  return <span className={`ds-grade ${cls}`} style={color ? { background: color + "22", color } : {}}>{s}%</span>;
}

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

function InterviewDetailModal({ reportId, onClose }) {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetchInterviewReportDetail(reportId);
        if (res) setDetail(res);
      } catch (e) {
        toast.error("Failed to load report detail.");
      } finally {
        setLoading(false);
      }
    })();
  }, [reportId]);

  const rd = detail?.report_data || {};

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#111118", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "20px", maxWidth: "720px", width: "100%", maxHeight: "85vh", overflow: "auto", padding: "2rem", position: "relative" }}
      >
        <button onClick={onClose} style={{ position: "absolute", top: "1rem", right: "1rem", background: "none", border: "none", color: "#71717a", cursor: "pointer" }}>
          <X size={20} />
        </button>

        {loading ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "#71717a" }}>Loading report...</div>
        ) : !detail ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "#f87171" }}>Report not found.</div>
        ) : (
          <>
            <h2 style={{ color: "#f8fafc", fontSize: "1.3rem", fontWeight: "700", marginBottom: "0.25rem" }}>{detail.role}</h2>
            <p style={{ color: "#71717a", fontSize: "0.8rem", marginBottom: "1.5rem" }}>
              {detail.mode} · {new Date(detail.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
            </p>

            <div className="mr-scores-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem", marginBottom: "1.5rem" }}>
              {[
                { label: "Readiness", score: rd.overall_readiness_score, color: "#6366f1" },
                { label: "STAR Method", score: rd.star_method_score, color: "#f59e0b" },
                { label: "Technical", score: rd.technical_depth_score, color: "#10b981" },
                { label: "Communication", score: rd.communication_score, color: "#818cf8" },
              ].map((m) => (
                <div key={m.label} style={{ background: "rgba(255,255,255,0.03)", padding: "1rem", borderRadius: "12px", textAlign: "center", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: "800", color: m.color }}>{m.score ?? "—"}</div>
                  <div style={{ fontSize: "0.7rem", color: "#71717a", marginTop: "0.2rem" }}>{m.label}</div>
                </div>
              ))}
            </div>

            {rd.recruiter_summary && (
              <div style={{ marginBottom: "1.25rem" }}>
                <h4 style={{ color: "#a1a1aa", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Recruiter Summary</h4>
                <p style={{ color: "#d1d5db", fontSize: "0.9rem", lineHeight: 1.6 }}>{rd.recruiter_summary}</p>
              </div>
            )}

            {rd.key_strengths?.length > 0 && (
              <div style={{ marginBottom: "1.25rem" }}>
                <h4 style={{ color: "#a1a1aa", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Key Strengths</h4>
                <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                  {rd.key_strengths.map((s, i) => (
                    <li key={i} style={{ color: "#d1d5db", fontSize: "0.85rem", lineHeight: 1.6, marginBottom: "0.25rem" }}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {rd.actionable_advice?.length > 0 && (
              <div style={{ marginBottom: "1.25rem" }}>
                <h4 style={{ color: "#a1a1aa", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Actionable Advice</h4>
                <ul style={{ margin: 0, paddingLeft: "1.2rem" }}>
                  {rd.actionable_advice.map((a, i) => (
                    <li key={i} style={{ color: "#d1d5db", fontSize: "0.85rem", lineHeight: 1.6, marginBottom: "0.25rem" }}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            {detail.transcript && (
              <div>
                <h4 style={{ color: "#a1a1aa", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Transcript</h4>
                <pre style={{ color: "#94a3b8", fontSize: "0.8rem", lineHeight: 1.5, whiteSpace: "pre-wrap", background: "rgba(0,0,0,0.3)", padding: "1rem", borderRadius: "10px", maxHeight: "300px", overflow: "auto" }}>
                  {detail.transcript}
                </pre>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}

export default function MyReports() {
  const { user } = useAuth();
  const [tab, setTab] = useState("resume");
  const [resumeReports, setResumeReports] = useState([]);
  const [interviewReports, setInterviewReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [detailReportId, setDetailReportId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.token) {
      navigate("/login");
      return;
    }

    const loadAll = async () => {
      try {
        const [resumeData, interviewData] = await Promise.all([
          fetchRecentHistory(50).catch(() => []),
          fetchInterviewReports().catch(() => null),
        ]);
        setResumeReports(Array.isArray(resumeData) ? resumeData : []);
        setInterviewReports(interviewData?.reports || []);
      } catch (err) {
        console.error("Error fetching reports:", err);
        toast.error("Failed to load reports.");
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="db-loading">
        <div className="ds-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    );
  }

  const tabStyle = (active) => ({
    padding: "0.55rem 1.2rem",
    borderRadius: "9999px",
    border: "none",
    fontSize: "0.85rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.2s",
    background: active ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.04)",
    color: active ? "#818cf8" : "#71717a",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: active ? "rgba(99,102,241,0.3)" : "transparent",
  });

  return (
    <div className="db-page">
      <div className="db-bg" aria-hidden>
        <div className="db-bg__orb" style={{ background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)" }} />
      </div>

      <div className="db-container">
        <motion.div className="db-header" {...fade(0)}>
          <div>
            <Link to="/dashboard" className="reports-backlink">
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
            <h1 className="db-header__title" style={{ marginTop: "0.5rem" }}>My Reports</h1>
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button style={tabStyle(tab === "resume")} onClick={() => { setTab("resume"); setExpandedId(null); }}>
              <FileText size={14} style={{ verticalAlign: "-2px", marginRight: "0.3rem" }} /> Resume ({resumeReports.length})
            </button>
            <button style={tabStyle(tab === "interview")} onClick={() => { setTab("interview"); setExpandedId(null); }}>
              <Mic size={14} style={{ verticalAlign: "-2px", marginRight: "0.3rem" }} /> Interview ({interviewReports.length})
            </button>
          </div>
        </motion.div>

        {/* RESUME REPORTS TAB */}
        {tab === "resume" && (
          resumeReports.length === 0 ? (
            <motion.div {...fade(0.1)} style={{ marginTop: "2rem" }}>
              <EmptyState
                icon={<FileText size={48} color="var(--primary)" />}
                title="No Resume Reports"
                message="Upload your resume for career intelligence to get your smart score and target role recommendations."
                ctaLabel="Analyze your resume"
                ctaHref="/#analyzer"
              />
            </motion.div>
          ) : (
            <motion.div className="db-card" {...fade(0.12)} style={{ marginTop: "1.5rem" }}>
              <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", paddingBottom: "1rem", margin: "0 -1rem", padding: "0 1rem" }}>
                <div className="db-table reports-table" style={{ minWidth: "700px" }}>
                  <div className="db-table__head" style={{ gridTemplateColumns: "1fr 100px 100px 130px 130px" }}>
                    <span>Profile Name</span>
                    <span>ATS Score</span>
                    <span>AI Score</span>
                    <span>Top Match</span>
                    <span>Date</span>
                  </div>

                  {resumeReports.map((r, i) => {
                    const roles = (r.recommended_roles || []).filter(Boolean);
                    const topRole = roles.length > 0 ? roles[0] : "General";
                    const isExpanded = expandedId === r.id;
                    const missingSkills = (r.missing_skills || r.gaps || []).slice(0, 5);

                    return (
                      <motion.div
                        key={r.id || i}
                        className={`db-table__row-wrapper ${isExpanded ? 'expanded' : ''}`}
                        {...fade(0.15 + i * 0.03)}
                        style={{ display: 'flex', flexDirection: 'column' }}
                      >
                        <div
                          className="db-table__row reports-row accordion-row"
                          onClick={() => setExpandedId(isExpanded ? null : r.id)}
                          style={{ gridTemplateColumns: "1fr 100px 100px 130px 130px", cursor: 'pointer' }}
                        >
                          <span className="db-table__file" style={{ display: "flex", alignItems: "center", gap: "10px", paddingRight: "1rem" }}>
                            <div className="file-icon-box">
                              <FileText size={15} color="#8b5cf6" />
                            </div>
                            <span style={{ fontWeight: 500, color: "var(--text-1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                              {r.resume_name || r.filename || r.file_name || `Optimization Report #${r.id}`}
                            </span>
                          </span>
                          <span><ScoreBadge score={r.ats_score} /></span>
                          <span><ScoreBadge score={r.ai_score} /></span>
                          <span className="reports-top-role" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            <Star size={12} color="#f59e0b" fill="#f59e0b" style={{ flexShrink: 0 }} />
                            {topRole}
                          </span>
                          <span className="db-table__date" style={{ display: "flex", alignItems: "center", gap: "12px", justifyContent: "space-between", whiteSpace: "nowrap" }}>
                            {r.created_at ? new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                            {isExpanded ? <ChevronUp size={16} className="accordion-icon" /> : <ChevronDown size={16} className="accordion-icon" />}
                          </span>
                        </div>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3 }}
                              className="reports-expanded-panel"
                              style={{ overflow: 'hidden' }}
                            >
                              <div className="rep-exp-inner">
                                <div className="rep-exp-grid">
                                  <div className="rep-exp-section">
                                    <h4 className="rep-exp-title"><CheckCircle2 size={14} color="#10b981" /> Analysis Summary</h4>
                                    <div className="rep-exp-metrics">
                                      <div className="rep-metric"><span className="rm-lbl">Match Rate</span><span className="rm-val">{(r.similarity_score || 0).toFixed(0)}%</span></div>
                                      <div className="rep-metric"><span className="rm-lbl">Readability</span><span className="rm-val">{(r.readability_score || 0).toFixed(0)}%</span></div>
                                    </div>
                                  </div>
                                  <div className="rep-exp-section">
                                    <h4 className="rep-exp-title"><AlertCircle size={14} color="#f59e0b" /> Critical Skill Gaps</h4>
                                    <div className="rep-exp-tags">
                                      {missingSkills.length > 0 ? (
                                        missingSkills.map((s, idx) => <span key={idx} className="ds-pill gap-pill">{s}</span>)
                                      ) : (
                                        <span className="ds-pill clean-pill">No critical gaps!</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="rep-exp-actions">
                                  <button className="ds-btn-ghost" onClick={() => generateAnalysisPDF(r)}>
                                    <Download size={14} /> Download PDF Report
                                  </button>
                                  <button className="ds-btn-primary" onClick={() => navigate(`/shared/${r.id}`)}>
                                    <LayoutDashboard size={14} /> View Interactive Dashboard
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )
        )}

        {/* INTERVIEW REPORTS TAB */}
        {tab === "interview" && (
          interviewReports.length === 0 ? (
            <motion.div {...fade(0.1)} style={{ marginTop: "2rem" }}>
              <EmptyState
                icon={<Mic size={48} color="#6366f1" />}
                title="No Interview Reports"
                message="Complete a mock interview to see your performance reports here."
                ctaLabel="Start a mock interview"
                ctaHref="/ai-interview"
              />
            </motion.div>
          ) : (
            <motion.div {...fade(0.12)} style={{ marginTop: "1.5rem", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
              {interviewReports.map((r, i) => {
                const scoreColor = r.overall_readiness_score >= 75 ? "#34d399" : r.overall_readiness_score >= 50 ? "#fbbf24" : "#f87171";
                return (
                  <motion.div
                    key={r.id}
                    {...fade(0.1 + i * 0.04)}
                    onClick={() => setDetailReportId(r.id)}
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      borderRadius: "16px",
                      padding: "1.5rem",
                      cursor: "pointer",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.transform = "translateY(0)"; }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                      <div>
                        <h3 style={{ color: "#f8fafc", fontSize: "1rem", fontWeight: "700", margin: "0 0 0.3rem" }}>{r.role}</h3>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#71717a", fontSize: "0.78rem" }}>
                          <Briefcase size={12} /> {r.mode}
                          <span style={{ opacity: 0.3 }}>·</span>
                          <Clock size={12} />
                          {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "1.5rem", fontWeight: "800", color: scoreColor, lineHeight: 1 }}>{r.overall_readiness_score}</div>
                        <div style={{ fontSize: "0.65rem", color: "#71717a", textTransform: "uppercase", fontWeight: "600" }}>Readiness</div>
                      </div>
                    </div>

                    <div className="mr-card-scores" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.5rem" }}>
                      {[
                        { label: "STAR", score: r.star_method_score, color: "#f59e0b" },
                        { label: "Technical", score: r.technical_depth_score, color: "#10b981" },
                        { label: "Comms", score: r.communication_score, color: "#818cf8" },
                      ].map((m) => (
                        <div key={m.label} style={{ background: "rgba(255,255,255,0.03)", padding: "0.6rem", borderRadius: "10px", textAlign: "center" }}>
                          <div style={{ fontSize: "1rem", fontWeight: "700", color: m.color }}>{m.score ?? "—"}</div>
                          <div style={{ fontSize: "0.65rem", color: "#71717a" }}>{m.label}</div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )
        )}
      </div>

      <AnimatePresence>
        {detailReportId && (
          <InterviewDetailModal reportId={detailReportId} onClose={() => setDetailReportId(null)} />
        )}
      </AnimatePresence>
      <style>{`
        @media (max-width: 768px) {
          .mr-scores-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .mr-card-scores { grid-template-columns: 1fr 1fr 1fr !important; }
        }
        @media (max-width: 480px) {
          .mr-scores-grid { grid-template-columns: 1fr 1fr !important; }
          .mr-card-scores { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
