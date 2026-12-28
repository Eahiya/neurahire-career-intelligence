// ================================================================
// GamificationPanel — turns the user's real activity (resume analyses
// + DSA solves) into XP, levels, streaks, achievements and an activity
// heatmap. Fully client-side & derived from existing signals, so it
// needs no backend changes. Animations run once on mount (no loops).
// ================================================================
import { useMemo, useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Flame, Trophy, Star, Zap, Target, Rocket, Award, Code2,
  TrendingUp, Sparkles, ChevronRight, Medal, Crown,
} from "lucide-react";

/* ── XP & level model ── */
const LEVELS = [
  { name: "Novice", min: 0, color: "#94a3b8" },
  { name: "Apprentice", min: 250, color: "#38bdf8" },
  { name: "Analyst", min: 600, color: "#22d3ee" },
  { name: "Strategist", min: 1100, color: "#34d399" },
  { name: "Specialist", min: 1800, color: "#a78bfa" },
  { name: "Expert", min: 2800, color: "#f59e0b" },
  { name: "Master", min: 4200, color: "#fb7185" },
  { name: "Grandmaster", min: 6200, color: "#facc15" },
];

function levelFromXp(xp) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].min) idx = i;
  const cur = LEVELS[idx];
  const next = LEVELS[idx + 1] || null;
  const span = next ? next.min - cur.min : 1;
  const into = xp - cur.min;
  const pct = next ? Math.min(100, Math.round((into / span) * 100)) : 100;
  return { idx, level: idx + 1, cur, next, pct, toNext: next ? next.min - xp : 0 };
}

/* Count-up hook (rAF, runs once) */
function useCountUp(target, duration = 900) {
  const [val, setVal] = useState(0);
  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) { setVal(target); return; }
    startedRef.current = true;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) { setVal(target); return; }
    let raf, start;
    const step = (t) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

const dayKey = (d) => {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};

export default function GamificationPanel({ stats, recent = [] }) {
  const navigate = useNavigate();

  // Pull DSA solves from localStorage: { id: { date } }
  const dsa = useMemo(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("neurahire_dsa_solved") || "{}");
      const entries = Array.isArray(raw)
        ? raw.map((id) => ({ id, date: Date.now() }))
        : Object.entries(raw).map(([id, v]) => ({ id, date: v?.date || Date.now() }));
      return entries;
    } catch { return []; }
  }, []);

  const totalAnalyses = stats?.count ?? recent.length ?? 0;
  const bestScore = Math.round(stats?.best_score ?? 0);
  const avgScore = Math.round(stats?.avg_ats_score ?? 0);
  const dsaSolved = dsa.length;

  // ── XP ──
  const xp = useMemo(() => {
    let x = totalAnalyses * 40 + dsaSolved * 30;
    if (bestScore >= 90) x += 200;
    else if (bestScore >= 80) x += 120;
    else if (bestScore >= 70) x += 60;
    return x;
  }, [totalAnalyses, dsaSolved, bestScore]);

  const lv = useMemo(() => levelFromXp(xp), [xp]);

  // ── Activity day-set (for streak + heatmap) ──
  const activityByDay = useMemo(() => {
    const map = new Map();
    const add = (d) => { const k = dayKey(d); map.set(k, (map.get(k) || 0) + 1); };
    recent.forEach((r) => r?.created_at && add(r.created_at));
    dsa.forEach((s) => add(s.date));
    return map;
  }, [recent, dsa]);

  // ── Current streak (today or yesterday must have activity) ──
  const streak = useMemo(() => {
    if (activityByDay.size === 0) return 0;
    const today = new Date();
    let count = 0;
    // grace: allow streak to be "alive" if last activity was yesterday
    const start = new Date(today);
    if (!activityByDay.has(dayKey(today))) start.setDate(start.getDate() - 1);
    if (!activityByDay.has(dayKey(start))) return 0;
    const cursor = new Date(start);
    while (activityByDay.has(dayKey(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [activityByDay]);

  // Persist best streak
  const bestStreak = useMemo(() => {
    try {
      const prev = parseInt(localStorage.getItem("neurahire_best_streak") || "0", 10);
      const next = Math.max(prev, streak);
      if (next !== prev) localStorage.setItem("neurahire_best_streak", String(next));
      return next;
    } catch { return streak; }
  }, [streak]);

  // ── Heatmap: last 12 weeks (84 days), aligned to weeks ──
  const heatmap = useMemo(() => {
    const days = [];
    const today = new Date();
    // start 83 days ago
    const start = new Date(today);
    start.setDate(start.getDate() - 83);
    for (let i = 0; i < 84; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const n = activityByDay.get(dayKey(d)) || 0;
      const intensity = n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 5 ? 3 : 4;
      days.push({ key: dayKey(d), n, intensity, label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) });
    }
    // group into 12 columns of 7
    const cols = [];
    for (let c = 0; c < 12; c++) cols.push(days.slice(c * 7, c * 7 + 7));
    const activeDays = days.filter((d) => d.n > 0).length;
    return { cols, activeDays };
  }, [activityByDay]);

  // ── Achievements ──
  const achievements = useMemo(() => ([
    { id: "first", icon: Star, label: "First Steps", desc: "Ran your first analysis", got: totalAnalyses >= 1 },
    { id: "five", icon: Medal, label: "Getting Serious", desc: "5 resume analyses", got: totalAnalyses >= 5 },
    { id: "ats80", icon: Target, label: "ATS Ready", desc: "Scored 80%+ on ATS", got: bestScore >= 80 },
    { id: "ats90", icon: Crown, label: "Recruiter Magnet", desc: "Scored 90%+ on ATS", got: bestScore >= 90 },
    { id: "dsa1", icon: Code2, label: "Code Breaker", desc: "Solved 1 DSA problem", got: dsaSolved >= 1 },
    { id: "dsa10", icon: Zap, label: "Algorithm Ace", desc: "Solved 10 DSA problems", got: dsaSolved >= 10 },
    { id: "streak3", icon: Flame, label: "On a Roll", desc: "3-day activity streak", got: bestStreak >= 3 },
    { id: "streak7", icon: Rocket, label: "Unstoppable", desc: "7-day activity streak", got: bestStreak >= 7 },
    { id: "lvl5", icon: Award, label: "Rising Star", desc: "Reached level 5", got: lv.level >= 5 },
  ]), [totalAnalyses, bestScore, dsaSolved, bestStreak, lv.level]);

  const unlocked = achievements.filter((a) => a.got).length;

  // ── Next best actions (rule-based, pick 3) ──
  const actions = useMemo(() => {
    const all = [];
    if (totalAnalyses === 0)
      all.push({ icon: TrendingUp, label: "Run your first analysis", xp: "+40 XP", to: "/#analyzer", tone: "#6366f1" });
    if (bestScore < 80)
      all.push({ icon: Target, label: bestScore ? "Push your ATS score past 80" : "Aim for an 80% ATS score", xp: "+120 XP", to: "/resume-studio", tone: "#10b981" });
    if (dsaSolved === 0)
      all.push({ icon: Code2, label: "Solve your first DSA problem", xp: "+30 XP", to: "/dsa", tone: "#8b5cf6" });
    else if (dsaSolved < 10)
      all.push({ icon: Zap, label: `Solve ${10 - dsaSolved} more DSA problems`, xp: "+30 XP each", to: "/dsa", tone: "#8b5cf6" });
    if (streak === 0)
      all.push({ icon: Flame, label: "Start a daily streak today", xp: "streak +1", to: "/dsa", tone: "#f59e0b" });
    all.push({ icon: Sparkles, label: "Tailor a resume to a job", xp: "+40 XP", to: "/resume-studio", tone: "#38bdf8" });
    return all.slice(0, 3);
  }, [totalAnalyses, bestScore, dsaSolved, streak]);

  const xpDisplay = useCountUp(xp);
  const [ringPct, setRingPct] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setRingPct(lv.pct), 120);
    return () => clearTimeout(t);
  }, [lv.pct]);

  // SVG ring geometry
  const R = 46, C = 2 * Math.PI * R;

  return (
    <div className="nh-gamify nh-anim-fade-up">
      <div className="nh-gamify__grid">
        {/* Level ring */}
        <div className="nh-gamify__level">
          <div className="nh-gamify__ring">
            <svg viewBox="0 0 110 110" width="110" height="110">
              <circle cx="55" cy="55" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" />
              <circle
                cx="55" cy="55" r={R} fill="none" stroke={lv.cur.color} strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C - (C * ringPct) / 100}
                transform="rotate(-90 55 55)"
                style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1)" }}
              />
            </svg>
            <div className="nh-gamify__ring-center">
              <span className="nh-gamify__ring-lvl">LVL</span>
              <strong className="nh-gamify__ring-num" style={{ color: lv.cur.color }}>{lv.level}</strong>
            </div>
          </div>
          <div className="nh-gamify__level-meta">
            <span className="nh-gamify__rank" style={{ color: lv.cur.color }}>{lv.cur.name}</span>
            <strong className="nh-gamify__xp">{xpDisplay.toLocaleString()} XP</strong>
            <span className="nh-gamify__tonext">
              {lv.next ? `${lv.toNext.toLocaleString()} XP to ${lv.next.name}` : "Max rank reached 🎉"}
            </span>
            <div className="nh-gamify__bar"><div className="nh-gamify__bar-fill" style={{ width: `${ringPct}%`, background: lv.cur.color }} /></div>
          </div>
        </div>

        {/* Stat pills */}
        <div className="nh-gamify__stats">
          <div className="nh-gamify__stat">
            <div className="nh-gamify__stat-icon" style={{ color: "#fb923c", background: "rgba(251,146,60,0.12)" }}><Flame size={18} /></div>
            <div>
              <strong>{streak} day{streak === 1 ? "" : "s"}</strong>
              <span>Current streak</span>
            </div>
          </div>
          <div className="nh-gamify__stat">
            <div className="nh-gamify__stat-icon" style={{ color: "#facc15", background: "rgba(250,204,21,0.12)" }}><Trophy size={18} /></div>
            <div>
              <strong>{unlocked}/{achievements.length}</strong>
              <span>Achievements</span>
            </div>
          </div>
          <div className="nh-gamify__stat">
            <div className="nh-gamify__stat-icon" style={{ color: "#34d399", background: "rgba(52,211,153,0.12)" }}><TrendingUp size={18} /></div>
            <div>
              <strong>{avgScore ? `${avgScore}%` : "—"}</strong>
              <span>Avg ATS</span>
            </div>
          </div>
          <div className="nh-gamify__stat">
            <div className="nh-gamify__stat-icon" style={{ color: "#a78bfa", background: "rgba(167,139,250,0.12)" }}><Code2 size={18} /></div>
            <div>
              <strong>{dsaSolved}</strong>
              <span>DSA solved</span>
            </div>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="nh-gamify__section-title">Achievements</div>
      <div className="nh-gamify__badges nh-scroll-x">
        {achievements.map((a) => {
          const Icon = a.icon;
          return (
            <div key={a.id} className={`nh-gamify__badge ${a.got ? "is-unlocked" : ""}`} title={`${a.label} — ${a.desc}`}>
              <div className="nh-gamify__badge-icon"><Icon size={18} /></div>
              <span className="nh-gamify__badge-label">{a.label}</span>
            </div>
          );
        })}
      </div>

      {/* Activity heatmap */}
      <div className="nh-gamify__section-title">
        Activity <span className="nh-gamify__muted">· {heatmap.activeDays} active days in 12 weeks</span>
      </div>
      <div className="nh-gamify__heat nh-scroll-x">
        <div className="nh-gamify__heat-grid">
          {heatmap.cols.map((col, ci) => (
            <div key={ci} className="nh-gamify__heat-col">
              {col.map((d) => (
                <span key={d.key} className={`nh-gamify__heat-cell i${d.intensity}`} title={`${d.label}: ${d.n} activit${d.n === 1 ? "y" : "ies"}`} />
              ))}
            </div>
          ))}
        </div>
        <div className="nh-gamify__heat-legend">
          <span>Less</span>
          <span className="nh-gamify__heat-cell i0" />
          <span className="nh-gamify__heat-cell i1" />
          <span className="nh-gamify__heat-cell i2" />
          <span className="nh-gamify__heat-cell i3" />
          <span className="nh-gamify__heat-cell i4" />
          <span>More</span>
        </div>
      </div>

      {/* Next best actions */}
      <div className="nh-gamify__section-title">Earn your next XP</div>
      <div className="nh-gamify__actions">
        {actions.map((a, i) => {
          const Icon = a.icon;
          return (
            <button
              key={i}
              className="nh-gamify__action nh-hover-lift"
              onClick={() => { if (a.to.startsWith("/#")) { window.location.href = a.to; } else navigate(a.to); }}
            >
              <span className="nh-gamify__action-icon" style={{ color: a.tone, background: `${a.tone}1f` }}><Icon size={16} /></span>
              <span className="nh-gamify__action-body">
                <strong>{a.label}</strong>
                <span style={{ color: a.tone }}>{a.xp}</span>
              </span>
              <ChevronRight size={15} className="nh-gamify__action-arrow" />
            </button>
          );
        })}
      </div>

      <style>{`
        .nh-gamify {
          background: linear-gradient(160deg, rgb(var(--indigo-500-rgb) / 0.06), rgba(255,255,255,0.02));
          border: 1px solid var(--border, rgba(255,255,255,0.07));
          border-radius: var(--radius-xl, 24px);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }
        .nh-gamify__grid {
          display: grid; grid-template-columns: minmax(0, 340px) 1fr;
          gap: 1.5rem; align-items: center;
        }
        .nh-gamify__level { display: flex; align-items: center; gap: 1.1rem; }
        .nh-gamify__ring { position: relative; width: 110px; height: 110px; flex-shrink: 0; }
        .nh-gamify__ring-center {
          position: absolute; inset: 0; display: flex; flex-direction: column;
          align-items: center; justify-content: center;
        }
        .nh-gamify__ring-lvl { font-size: 0.6rem; letter-spacing: 0.15em; color: var(--text-3, var(--zinc-500)); font-weight: 600; }
        .nh-gamify__ring-num { font-size: 2rem; font-weight: 800; line-height: 1; font-family: var(--font-display, sans-serif); }
        .nh-gamify__level-meta { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
        .nh-gamify__rank { font-size: 0.95rem; font-weight: 700; }
        .nh-gamify__xp { font-size: 1.35rem; color: var(--text-1, var(--zinc-100)); }
        .nh-gamify__tonext { font-size: 0.75rem; color: var(--text-3, var(--zinc-500)); }
        .nh-gamify__bar { margin-top: 6px; height: 6px; background: rgba(255,255,255,0.07); border-radius: 99px; overflow: hidden; }
        .nh-gamify__bar-fill { height: 100%; border-radius: 99px; transition: width 1s cubic-bezier(0.16,1,0.3,1); }

        .nh-gamify__stats {
          display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem;
        }
        .nh-gamify__stat {
          display: flex; align-items: center; gap: 10px;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 0.75rem 0.9rem;
        }
        .nh-gamify__stat-icon {
          width: 36px; height: 36px; border-radius: 10px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .nh-gamify__stat strong { display: block; font-size: 1.05rem; color: var(--text-1, var(--zinc-100)); }
        .nh-gamify__stat span { font-size: 0.72rem; color: var(--text-3, var(--zinc-500)); }

        .nh-gamify__section-title {
          font-size: 0.8rem; font-weight: 600; color: var(--text-2, var(--zinc-400));
          margin: 1.4rem 0 0.7rem; letter-spacing: 0.01em;
        }
        .nh-gamify__muted { color: var(--text-3, var(--zinc-500)); font-weight: 400; }

        .nh-gamify__badges { display: flex; gap: 0.6rem; padding-bottom: 4px; }
        .nh-gamify__badge {
          display: flex; flex-direction: column; align-items: center; gap: 6px;
          min-width: 84px; padding: 0.75rem 0.5rem; border-radius: 14px;
          background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05);
          opacity: 0.45; filter: grayscale(0.6); transition: transform 0.2s var(--ease-out-expo);
        }
        .nh-gamify__badge.is-unlocked {
          opacity: 1; filter: none;
          background: linear-gradient(160deg, rgb(var(--yellow-400-rgb) / 0.1), rgba(255,255,255,0.02));
          border-color: rgb(var(--yellow-400-rgb) / 0.25);
        }
        .nh-gamify__badge.is-unlocked:hover { transform: translateY(-3px); }
        .nh-gamify__badge-icon {
          width: 38px; height: 38px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          background: rgba(255,255,255,0.05); color: var(--text-3, var(--zinc-500));
        }
        .nh-gamify__badge.is-unlocked .nh-gamify__badge-icon { background: rgb(var(--yellow-400-rgb) / 0.15); color: var(--yellow-400); }
        .nh-gamify__badge-label { font-size: 0.66rem; font-weight: 600; color: var(--text-2, var(--zinc-400)); text-align: center; line-height: 1.2; }

        .nh-gamify__heat-grid { display: flex; gap: 3px; }
        .nh-gamify__heat-col { display: flex; flex-direction: column; gap: 3px; }
        .nh-gamify__heat-cell { width: 13px; height: 13px; border-radius: 3px; background: rgba(255,255,255,0.05); display: inline-block; }
        .nh-gamify__heat-cell.i1 { background: rgb(var(--indigo-500-rgb) / 0.35); }
        .nh-gamify__heat-cell.i2 { background: rgb(var(--indigo-500-rgb) / 0.55); }
        .nh-gamify__heat-cell.i3 { background: rgb(var(--indigo-500-rgb) / 0.78); }
        .nh-gamify__heat-cell.i4 { background: var(--indigo-400); }
        .nh-gamify__heat-legend { display: flex; align-items: center; gap: 4px; margin-top: 8px; font-size: 0.68rem; color: var(--text-3, var(--zinc-500)); }

        .nh-gamify__actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.7rem; }
        .nh-gamify__action {
          display: flex; align-items: center; gap: 11px; text-align: left;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; padding: 0.85rem 0.95rem; cursor: pointer;
          color: var(--text-1, var(--zinc-100)); font-family: inherit; width: 100%;
        }
        .nh-gamify__action:hover { border-color: rgb(var(--indigo-500-rgb) / 0.3); background: rgb(var(--indigo-500-rgb) / 0.06); }
        .nh-gamify__action-icon { width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .nh-gamify__action-body { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
        .nh-gamify__action-body strong { font-size: 0.85rem; font-weight: 600; }
        .nh-gamify__action-body span { font-size: 0.72rem; font-weight: 600; }
        .nh-gamify__action-arrow { color: var(--text-3, var(--zinc-500)); flex-shrink: 0; }

        @media (max-width: 760px) {
          .nh-gamify { padding: 1.1rem; }
          .nh-gamify__grid { grid-template-columns: 1fr; gap: 1.2rem; }
          .nh-gamify__stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 420px) {
          .nh-gamify__level { flex-direction: row; }
          .nh-gamify__ring { width: 88px; height: 88px; }
          .nh-gamify__ring svg { width: 88px; height: 88px; }
        }
      `}</style>
    </div>
  );
}
