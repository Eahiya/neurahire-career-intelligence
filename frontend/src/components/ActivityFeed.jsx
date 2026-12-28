// ================================================================
// ActivityFeed — a chronological timeline of the user's real actions
// (resume analyses, DSA solves, personal-best milestones, streaks).
// Derived client-side from history + localStorage, so no backend work.
// Reveal animation is staggered and runs once.
// ================================================================
import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText, Code2, Trophy, Flame, Target, Activity as ActivityIcon,
  ChevronRight, Sparkles,
} from "lucide-react";

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 45) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  return new Date(ts).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

const dayKey = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

const TYPE_STYLE = {
  analysis:  { icon: FileText, color: "#818cf8", bg: "rgba(99,102,241,0.14)" },
  dsa:       { icon: Code2,    color: "#c4b5fd", bg: "rgba(139,92,246,0.14)" },
  milestone: { icon: Trophy,   color: "#fbbf24", bg: "rgba(245,158,11,0.14)" },
  streak:    { icon: Flame,    color: "#fb923c", bg: "rgba(251,146,60,0.14)" },
  target:    { icon: Target,   color: "#34d399", bg: "rgba(16,185,129,0.14)" },
};

export default function ActivityFeed({ recent = [], limit = 14 }) {
  const navigate = useNavigate();

  const events = useMemo(() => {
    const out = [];

    // Resume analyses
    const analyses = recent
      .filter((r) => r?.created_at)
      .map((r) => ({ ...r, ts: new Date(r.created_at).getTime() }))
      .filter((r) => !Number.isNaN(r.ts));

    analyses.forEach((r) => {
      const ats = Math.round(r.ats_score ?? 0);
      out.push({
        id: `an-${r.id ?? r.ts}`,
        type: "analysis",
        ts: r.ts,
        title: `Analyzed ${r.filename ?? r.file_name ?? "a resume"}`,
        meta: ats ? `ATS ${ats}%` : null,
        to: "/my-reports",
      });
    });

    // Personal best milestone (highest ATS analysis)
    if (analyses.length) {
      const best = analyses.reduce((a, b) => ((b.ats_score ?? 0) > (a.ats_score ?? 0) ? b : a));
      const bestScore = Math.round(best.ats_score ?? 0);
      if (bestScore >= 60) {
        out.push({
          id: `best-${best.ts}`,
          type: bestScore >= 80 ? "milestone" : "target",
          ts: best.ts + 1, // nudge so it sorts just above its analysis
          title: bestScore >= 90 ? "Recruiter-magnet score reached!" : bestScore >= 80 ? "New personal best — recruiter-ready" : "New personal best score",
          meta: `${bestScore}% ATS`,
          to: "/my-reports",
          highlight: true,
        });
      }
    }

    // DSA solves
    try {
      const raw = JSON.parse(localStorage.getItem("neurahire_dsa_solved") || "{}");
      const entries = Array.isArray(raw)
        ? raw.map((id) => ({ id, ts: Date.now() }))
        : Object.entries(raw).map(([id, v]) => ({ id, ts: v?.date || Date.now() }));

      // Group same-day solves into one line to avoid noise
      const byDay = new Map();
      entries.forEach((e) => {
        const k = dayKey(e.ts);
        const cur = byDay.get(k);
        if (!cur) byDay.set(k, { ts: e.ts, count: 1 });
        else { cur.count += 1; cur.ts = Math.max(cur.ts, e.ts); }
      });
      byDay.forEach((v, k) => {
        out.push({
          id: `dsa-${k}`,
          type: "dsa",
          ts: v.ts,
          title: v.count > 1 ? `Solved ${v.count} DSA problems` : "Solved a DSA problem",
          meta: "Playground",
          to: "/dsa",
        });
      });
    } catch { /* ignore */ }

    return out.sort((a, b) => b.ts - a.ts).slice(0, limit);
  }, [recent, limit]);

  return (
    <div className="nh-feed" data-reveal>
      <div className="nh-feed__header">
        <div className="nh-feed__title">
          <ActivityIcon size={16} /> Activity
        </div>
        <span className="nh-feed__count">{events.length} recent</span>
      </div>

      {events.length === 0 ? (
        <div className="nh-feed__empty">
          <Sparkles size={22} style={{ opacity: 0.5 }} />
          <p>No activity yet — run an analysis or solve a DSA problem to start your timeline.</p>
          <button className="ds-btn-primary" onClick={() => { window.location.href = "/#analyzer"; }}>
            Get started
          </button>
        </div>
      ) : (
        <ol className="nh-feed__list nh-stagger">
          {events.map((e) => {
            const st = TYPE_STYLE[e.type] || TYPE_STYLE.analysis;
            const Icon = st.icon;
            return (
              <li
                key={e.id}
                className={`nh-feed__item ${e.highlight ? "is-highlight" : ""}`}
                onClick={() => e.to && navigate(e.to)}
                role={e.to ? "button" : undefined}
                tabIndex={e.to ? 0 : undefined}
                onKeyDown={(ev) => { if (e.to && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); navigate(e.to); } }}
              >
                <span className="nh-feed__dot" style={{ color: st.color, background: st.bg }}>
                  <Icon size={14} />
                </span>
                <div className="nh-feed__body">
                  <span className="nh-feed__text">{e.title}</span>
                  <span className="nh-feed__sub">
                    {e.meta && <em className="nh-feed__tag" style={{ color: st.color }}>{e.meta}</em>}
                    <span className="nh-feed__time">{timeAgo(e.ts)}</span>
                  </span>
                </div>
                {e.to && <ChevronRight size={14} className="nh-feed__arrow" />}
              </li>
            );
          })}
        </ol>
      )}

      <style>{`
        .nh-feed {
          background: var(--bg-card, rgba(255,255,255,0.035));
          border: 1px solid var(--border, rgba(255,255,255,0.07));
          border-radius: var(--radius-lg, 18px);
          padding: 1.25rem 1.35rem 1.35rem;
        }
        .nh-feed__header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 1rem;
        }
        .nh-feed__title {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 1rem; font-weight: 700; color: var(--text-1, var(--zinc-100));
          font-family: var(--font-display, sans-serif);
        }
        .nh-feed__count { font-size: 0.72rem; color: var(--text-3, var(--zinc-500)); }

        .nh-feed__list { list-style: none; margin: 0; padding: 0; position: relative; }
        /* connector line */
        .nh-feed__list::before {
          content: ""; position: absolute; left: 13px; top: 6px; bottom: 6px;
          width: 2px; background: linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0.02));
        }
        .nh-feed__item {
          display: flex; align-items: flex-start; gap: 12px;
          padding: 0.55rem 0.4rem; border-radius: 10px;
          position: relative; cursor: pointer;
          transition: background 0.15s ease;
        }
        .nh-feed__item:hover { background: rgba(255,255,255,0.04); }
        .nh-feed__item.is-highlight { background: rgb(var(--amber-500-rgb) / 0.05); }
        .nh-feed__dot {
          width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          z-index: 1; box-shadow: 0 0 0 4px var(--bg-base, #08090a);
        }
        .nh-feed__body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; padding-top: 2px; }
        .nh-feed__text {
          font-size: 0.87rem; color: var(--text-1, var(--zinc-100)); font-weight: 500;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .nh-feed__sub { display: flex; align-items: center; gap: 8px; }
        .nh-feed__tag { font-size: 0.72rem; font-weight: 600; font-style: normal; }
        .nh-feed__time { font-size: 0.72rem; color: var(--text-3, var(--zinc-500)); }
        .nh-feed__arrow { color: var(--text-3, var(--zinc-500)); flex-shrink: 0; align-self: center; opacity: 0; transition: opacity 0.15s ease; }
        .nh-feed__item:hover .nh-feed__arrow { opacity: 1; }

        .nh-feed__empty {
          display: flex; flex-direction: column; align-items: center; gap: 10px;
          text-align: center; padding: 1.5rem 1rem;
          color: var(--text-3, var(--zinc-500)); font-size: 0.85rem;
        }
        .nh-feed__empty p { max-width: 280px; line-height: 1.5; }

        @media (max-width: 560px) {
          .nh-feed { padding: 1rem; }
        }
      `}</style>
    </div>
  );
}
