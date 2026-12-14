// Dashboard: the latest result and the next step first, history below,
// extras (XP, career twin, skill map) last.
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-hot-toast";
import { fetchHistoryStats, fetchRecentHistory } from "../utils/apiClient";
import SEO from "../components/SEO";
import { BarChart2, FileText, TrendingUp, Clock, ChevronRight, Plus, ArrowRight } from "lucide-react";
import ScoreHistoryChart from "../components/ScoreHistoryChart";
import CareerProgressionPanel from "../components/progression/CareerProgressionPanel";
import FindMyTwinPanel from "../components/progression/FindMyTwinPanel";
import CareerConstellation from "../components/CareerConstellation";
import GamificationPanel from "../components/GamificationPanel";
import ActivityFeed from "../components/ActivityFeed";
import { latestSummary, nextStep } from "../utils/dashboardNextStep";
import "../DashboardShared.css";

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, delay },
});

function KpiCard({ icon, label, value, sub, accent = "#6366f1" }) {
  return (
    <motion.div className="db-kpi" {...fade(0)}>
      <div className="db-kpi__icon" style={{ background: `${accent}18`, color: accent }}>{icon}</div>
      <div className="db-kpi__body">
        <span className="db-kpi__label">{label}</span>
        <strong className="db-kpi__value">{value ?? "—"}</strong>
        {sub && <span className="db-kpi__sub">{sub}</span>}
      </div>
    </motion.div>
  );
}

function ScoreBadge({ score }) {
  const s = Math.round(score ?? 0);
  const cls = s >= 75 ? "excellent" : s >= 55 ? "good" : s >= 40 ? "average" : "low";
  return <span className={`ds-grade ${cls}`}>{s}%</span>;
}

const shortDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : null);

function LatestResult({ recent }) {
  const latest = latestSummary(recent);
  const step = nextStep(recent);
  const goTo = (e) => {
    if (step.to.startsWith("/#")) { e.preventDefault(); window.location.href = step.to; }
  };
  return (
    <motion.section className="db-card db-latest" {...fade(0.04)} aria-labelledby="db-latest-title">
      {latest && (
        <div className="db-latest__score">
          <span className="db-latest__label">Latest ATS score</span>
          <div className="db-latest__num">
            {latest.ats ?? "—"}<span>/100</span>
          </div>
          <span className="db-latest__meta">
            {latest.name}{latest.date ? ` · ${shortDate(latest.date)}` : ""}
          </span>
          <span className="db-latest__meta">
            {latest.change === null
              ? "Check another version to see your change"
              : latest.change === 0
                ? "No change since your previous check"
                : `${latest.change > 0 ? "+" : ""}${latest.change} since your previous check`}
          </span>
        </div>
      )}
      <div className="db-latest__next">
        <span className="db-latest__label">Next step</span>
        <h2 id="db-latest-title" className="db-latest__title">{step.title}</h2>
        <p className="db-latest__body">{step.body}</p>
        <Link to={step.to} onClick={goTo} className="ds-btn-primary db-latest__cta">
          {step.cta} <ArrowRight size={15} />
        </Link>
      </div>
    </motion.section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.token) { toast.error("Session expired."); navigate("/login"); return; }
    (async () => {
      try {
        const [sr, rr] = await Promise.allSettled([fetchHistoryStats(), fetchRecentHistory(8)]);
        if (sr.status === "fulfilled") setStats(sr.value);
        if (rr.status === "fulfilled") setRecent(rr.value);
      } catch { toast.error("Failed to load dashboard."); }
      finally { setLoading(false); }
    })();
  }, [user, navigate]);

  const firstName = user?.name?.split(" ")[0] ?? "there";
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  // With no analyses the stats endpoint reports 0s; show those as unknown, not as a score of 0.
  const hasRuns = (stats?.count ?? 0) > 0;
  const avgATS = hasRuns ? stats?.avg_ats_score ?? null : null;
  const best = hasRuns ? stats?.best_score ?? null : null;
  const total = stats?.count ?? null;
  const lastScan = recent[0]?.created_at ? new Date(recent[0].created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : null;

  if (loading) return (
    <div className="db-loading">
      <div className="ds-spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
    </div>
  );

  return (
    <div className="db-page nh2-dashboard">
      <SEO title="Dashboard" noindex={true} />
      {/* Background */}
      <div className="db-bg" aria-hidden>
        <div className="db-bg__orb" />
      </div>

      <div className="db-container">
        {/* Header */}
        <motion.div className="db-header" {...fade(0)}>
          <div>
            <p className="db-header__greeting">{greeting}, {firstName}</p>
            <h1 className="db-header__title">Your dashboard</h1>
          </div>
          <Link to="/#analyzer" className="ds-btn-primary" onClick={e => { e.preventDefault(); window.location.href = "/#analyzer"; }}>
            <Plus size={15} /> New Analysis
          </Link>
        </motion.div>

        <LatestResult recent={recent} />

        {/* KPI row */}
        <motion.div className="db-kpi-row" {...fade(0.08)}>
          <KpiCard icon={<FileText size={18} />} label="Resumes checked" value={total} accent="#6366f1" />
          <KpiCard icon={<BarChart2 size={18} />} label="Average ATS score" value={avgATS != null ? `${Math.round(avgATS)}` : null} accent="#10b981" />
          <KpiCard icon={<TrendingUp size={18} />} label="Best ATS score" value={best != null ? `${Math.round(best)}` : null} accent="#f59e0b" />
          <KpiCard icon={<Clock size={18} />} label="Last check" value={lastScan} accent="#8b5cf6" />
        </motion.div>

        {/* Score trend: a line needs a few points to mean anything */}
        {recent.length >= 3 ? (
          <motion.div className="db-card" {...fade(0.12)}>
            <div className="db-card__header">
              <h2 className="db-card__title">Score trend</h2>
            </div>
            <ScoreHistoryChart records={[...recent].reverse()} />
          </motion.div>
        ) : recent.length > 0 ? (
          <p className="db-notice">
            <TrendingUp size={14} aria-hidden /> Your score trend appears after three checks. You have {recent.length}.
          </p>
        ) : null}

        <motion.div {...fade(0.14)}>
          <CareerProgressionPanel />
        </motion.div>

        {/* Recent analyses */}
        <motion.div className="db-card" {...fade(0.16)}>
          <div className="db-card__header">
            <h2 className="db-card__title">Recent analyses</h2>
            <Link to="/my-reports" className="db-card__viewall">
              View all <ChevronRight size={14} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="db-empty">
              <FileText size={32} color="var(--text-3)" />
              <p>No analyses yet. Your checks will be listed here.</p>
            </div>
          ) : (
            <div className="db-table-wrapper">
              <div className="db-table">
                <div className="db-table__head">
                  <span>File</span>
                  <span>ATS</span>
                  <span>Job relevance</span>
                  <span>Date</span>
                </div>
                {recent.map((r, i) => (
                  <motion.div key={r.id ?? i} className="db-table__row" {...fade(0.18 + i * 0.04)}>
                    <span className="db-table__file">
                      <FileText size={13} color="var(--text-3)" />
                      <span>{r.resume_name || `Resume ${recent.length - i}`}</span>
                    </span>
                    <span><ScoreBadge score={r.ats_score} /></span>
                    <span><ScoreBadge score={r.ai_score} /></span>
                    <span className="db-table__date">
                      {r.created_at ? new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "2-digit" }) : "—"}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        <motion.div {...fade(0.18)}>
          <ActivityFeed recent={recent} />
        </motion.div>

        {/* Extras: XP and achievements, career twin, skill map */}
        <GamificationPanel stats={stats} recent={recent} />

        <motion.div {...fade(0.2)}>
          <FindMyTwinPanel />
        </motion.div>

        <motion.div className="db-card" {...fade(0.22)}>
          <div className="db-card__header">
            <h2 className="db-card__title">Skill map</h2>
          </div>
          <CareerConstellation />
        </motion.div>

        {/* Quick links */}
        <motion.div className="db-quicklinks" {...fade(0.24)}>
          {[
            { to: "/ai-interview", label: "Practice interview", icon: <BarChart2 size={16} />, desc: "Answer real questions, get a report" },
            { to: "/opportunities", label: "Job matches", icon: <TrendingUp size={16} />, desc: "Live jobs scored against your skills" },
            { to: "/my-reports", label: "My reports", icon: <FileText size={16} />, desc: "Every analysis, with downloads" },
          ].map(({ to, label, icon, desc }) => (
            <Link key={to} to={to} className="db-quicklink">
              <div className="db-quicklink__icon">{icon}</div>
              <div>
                <strong>{label}</strong>
                <span>{desc}</span>
              </div>
              <ChevronRight size={14} className="db-quicklink__arrow" />
            </Link>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
