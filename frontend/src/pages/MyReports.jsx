import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { fetchRecentHistory } from "../utils/apiClient";
import EmptyState from "../components/EmptyState";
import { FileText, ArrowLeft, Download, Plus, Star } from "lucide-react";
import "../DashboardShared.css";

// Reusing Dashboard's ScoreBadge
function ScoreBadge({ score }) {
  const s = Math.round(score ?? 0);
  const cls = s >= 75 ? "excellent" : s >= 55 ? "good" : s >= 40 ? "average" : "low";
  return <span className={`ds-grade ${cls}`}>{s}%</span>;
}

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

export default function MyReports() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user?.token) {
      navigate("/login");
      return;
    }

    const loadReports = async () => {
      try {
        // Fetch up to 50 recent reports to act as "All Reports"
        const data = await fetchRecentHistory(50);
        setReports(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching reports:", err);
        toast.error("Failed to load reports.");
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="db-loading">
        <div className="ds-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
      </div>
    );
  }

  // Uses Dashboard layout components for consistency
  return (
    <div className="db-page">
      {/* Background (From Dashboard) */}
      <div className="db-bg" aria-hidden>
        <div className="db-bg__orb" style={{ background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)" }} />
      </div>

      <div className="db-container">
        {/* Header */}
        <motion.div className="db-header" {...fade(0)}>
          <div>
            <Link to="/dashboard" className="reports-backlink">
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
            <h1 className="db-header__title" style={{ marginTop: "0.5rem" }}>All Analysis Reports</h1>
          </div>
          <Link to="/#analyzer" className="ds-btn-primary" onClick={e => { e.preventDefault(); window.location.href = "/#analyzer"; }}>
            <Plus size={15} /> New Analysis
          </Link>
        </motion.div>

        {reports.length === 0 ? (
          <motion.div {...fade(0.1)} style={{ marginTop: "2rem" }}>
            <EmptyState
              icon={<FileText size={48} color="var(--primary)" />}
              title="No Reports Found"
              message="You haven't analyzed any career profiles yet. Upload your resume for career intelligence to get your smart score and target role recommendations."
              ctaLabel="Check your career profile now"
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

                {reports.map((r, i) => {
                  const roles = (r.recommended_roles || []).filter(Boolean);
                  const topRole = roles.length > 0 ? roles[0] : "General";

                  return (
                    <motion.Link
                      to={`/report/${r.id}`}
                      key={r.id || i}
                      className="db-table__row reports-row"
                      {...fade(0.15 + i * 0.03)}
                      style={{ gridTemplateColumns: "1fr 100px 100px 130px 130px", textDecoration: "none", color: "inherit" }}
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
                        <Download size={14} className="download-icon" />
                      </span>
                    </motion.Link>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
