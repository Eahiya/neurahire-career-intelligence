// ============================================
// HeroSection.jsx — v3.0  (particles + refined alignment)
// ============================================
import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle, Zap } from "lucide-react";

const PROOF = ["ATS Analysis", "Skill Gap Detection", "AI Action Plan"];

export default function HeroSection() {
  return (
    <section id="hero" className="nh-hero">

      {/* ── Content ── */}
      <div className="nh-hero-content">

        {/* Badge */}
        <motion.div className="nh-hero-badge"
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}>
          <Zap size={11} color="#6366f1" fill="#6366f1" />
          <span>Trusted by <strong>2,400+</strong> job seekers · ★ 4.9</span>
        </motion.div>

        {/* Headline */}
        <motion.h1 className="nh-hero-h1"
          initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}>
          Get hired faster with{" "}
          <span className="nh-hero-h1__accent">AI‑powered Career Intelligence Engine</span>
        </motion.h1>

        {/* Sub */}
        <motion.p className="nh-hero-sub"
          initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.4 }}>
          Upload your resume, paste a job description, and get instant AI
          feedback — ATS score, skill gaps, keyword analysis, and a
          personalised action plan.
        </motion.p>

        {/* Feature pills */}
        <motion.div className="nh-hero-pills"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.5 }}>
          {PROOF.map((txt) => (
            <span key={txt} className="nh-hero-pill">
              <CheckCircle size={13} color="#10b981" /> {txt}
            </span>
          ))}
        </motion.div>

        {/* CTAs */}
        <motion.div className="nh-hero-ctas"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.55 }}>
          <a href="#analyzer" className="nh-hero-btn-primary">
            <span>Analyze My Career Profile</span> <ArrowRight size={16} />
          </a>
          <a href="#how-it-works" className="nh-hero-btn-ghost">
            See how it works
          </a>
        </motion.div>

        {/* Stats */}
        <motion.div className="nh-hero-stats"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}>
          {[
            { val: "95%", label: "ATS Pass Rate" },
            { val: "3×", label: "More Callbacks" },
            { val: "60s", label: "Full Analysis" },
          ].map(({ val, label }) => (
            <div key={label} className="nh-hero-stat">
              <strong>{val}</strong>
              <span>{label}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* ── Scoped Styles ── */}
      <style>{`
        /* ── Section ── */
        .nh-hero {
          position: relative;
          min-height: 100vh;
          display: flex; align-items: center; justify-content: center;
        }

        /* ── Content ── */
        .nh-hero-content {
          position: relative; z-index: 3;
          max-width: 960px; width: 100%;
          margin: 0 auto;
          padding: 9rem 1.5rem 5rem;
          display: flex; flex-direction: column;
          align-items: center; text-align: center;
          gap: 1.6rem;
        }

        /* Badge */
        .nh-hero-badge {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 0.4rem 1.1rem;
          background: rgba(99,102,241,0.08);
          border: 1px solid rgba(99,102,241,0.22);
          border-radius: 999px;
          font-size: 0.82rem; color: #a1a1aa;
          backdrop-filter: blur(8px);
        }
        .nh-hero-badge strong { color: #f4f4f5; }

        /* Headline */
        .nh-hero-h1 {
          font-family: 'DM Sans', sans-serif;
          font-size: clamp(2.4rem, 6vw, 4rem);
          font-weight: 800; line-height: 1.12;
          letter-spacing: -0.04em;
          color: var(--text-1);
          margin: 0;
        }
        .nh-hero-h1__accent {
          background: linear-gradient(135deg, #818cf8 0%, #6366f1 40%, #06b6d4 90%);
          -webkit-background-clip: text; background-clip: text;
          -webkit-text-fill-color: transparent;
          background-size: 200% 200%;
          animation: heroGradShift 6s ease infinite alternate;
        }
        @keyframes heroGradShift {
          0%   { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }

        /* Sub */
        .nh-hero-sub {
          max-width: 550px; line-height: 1.78;
          color: var(--text-2); font-size: 1.05rem;
          margin: 0;
        }

        /* Pills */
        .nh-hero-pills {
          display: flex; flex-wrap: wrap;
          align-items: center; justify-content: center;
          gap: 0.55rem;
        }
        .nh-hero-pill {
          display: inline-flex; align-items: center; gap: 5px;
          font-size: 0.82rem; color: var(--text-2);
          background: rgba(255,255,255,0.04);
          border: 1px solid var(--border);
          border-radius: 999px; padding: 0.32rem 0.85rem;
          backdrop-filter: blur(6px);
        }

        /* CTAs */
        .nh-hero-ctas {
          display: flex; align-items: center;
          gap: 1.2rem; flex-wrap: wrap; justify-content: center;
          margin-top: 0.25rem;
        }
        .nh-hero-btn-primary {
          display: inline-flex; align-items: center; gap: 8px;
          background: #6366f1; color: #fff;
          font-weight: 600; font-size: 1rem;
          padding: 0.85rem 2.2rem; border-radius: 999px;
          text-decoration: none; position: relative; overflow: hidden;
          box-shadow: 0 0 0 1px rgba(99,102,241,0.4), 0 8px 28px rgba(99,102,241,0.3);
          transition: all 0.2s ease;
        }
        .nh-hero-btn-primary::before {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 55%);
          border-radius: inherit;
        }
        .nh-hero-btn-primary:hover {
          background: #4f52d9; transform: translateY(-2px);
          box-shadow: 0 0 0 1px rgba(99,102,241,0.5), 0 14px 40px rgba(99,102,241,0.4);
        }
        .nh-hero-btn-ghost {
          color: var(--text-2); font-weight: 500; font-size: 0.95rem;
          text-decoration: none; padding: 0.85rem 1.2rem;
          transition: color 0.15s;
        }
        .nh-hero-btn-ghost:hover { color: var(--text-1); }

        /* Stats */
        .nh-hero-stats {
          display: flex; gap: 3.5rem; flex-wrap: wrap; justify-content: center;
          padding-top: 1rem;
          border-top: 1px solid rgba(255,255,255,0.07);
          width: 100%; max-width: 480px;
        }
        .nh-hero-stat { text-align: center; }
        .nh-hero-stat strong {
          display: block; font-family: 'DM Sans', sans-serif;
          font-size: 1.8rem; font-weight: 800;
          color: var(--text-1); letter-spacing: -0.03em; line-height: 1;
        }
        .nh-hero-stat span {
          font-size: 0.78rem; color: var(--text-3);
          margin-top: 4px; display: block;
        }

        /* ── Mobile ── */
        @media (max-width: 768px) {
          .nh-hero {
            min-height: 90vh;
            padding-top: 80px; /* Account for full-width navbar */
          }
          .nh-hero-content { 
            padding: 2rem 1rem 3rem; 
            gap: 1.5rem;
            text-align: center;
          }
          .nh-hero-badge {
            font-size: 0.75rem;
            padding: 0.35rem 0.9rem;
            margin-bottom: 0.5rem;
          }
          .nh-hero-h1 {
            font-size: clamp(1.8rem, 8vw, 2.5rem);
            line-height: 1.2;
            margin-bottom: 0.5rem;
          }
          .nh-hero-sub {
            font-size: 0.95rem;
            line-height: 1.6;
            max-width: 100%;
            padding: 0 0.5rem;
          }
          .nh-hero-pills {
            gap: 0.5rem;
            margin: 1rem 0;
            justify-content: center;
          }
          .nh-hero-pill {
            font-size: 0.75rem;
            padding: 0.4rem 0.8rem;
          }
          .nh-hero-ctas { 
            flex-direction: column; 
            width: 100%;
            gap: 1rem;
            margin-top: 1rem;
          }
          .nh-hero-btn-primary,
          .nh-hero-btn-ghost { 
            width: 100%; 
            justify-content: center; 
            text-align: center;
            padding: 1rem 2rem;
            font-size: 1rem;
          }
          .nh-hero-stats { 
            gap: 1.5rem;
            margin-top: 2rem;
            width: 100%;
            max-width: none;
          }
          .nh-hero-stat {
            flex: 1;
            min-width: 80px;
          }
          .nh-hero-stat strong {
            font-size: 1.5rem;
          }
          .nh-hero-stat span {
            font-size: 0.7rem;
          }
        }

        @media (max-width: 480px) {
          .nh-hero-content {
            padding: 1.5rem 0.75rem 2rem;
          }
          .nh-hero-h1 {
            font-size: clamp(1.5rem, 10vw, 2rem);
          }
          .nh-hero-sub {
            font-size: 0.9rem;
          }
          .nh-hero-pills {
            flex-direction: column;
            align-items: center;
            gap: 0.75rem;
          }
          .nh-hero-pill {
            width: 100%;
            max-width: 280px;
            justify-content: center;
          }
          .nh-hero-stats {
            flex-direction: column;
            gap: 1rem;
          }
          .nh-hero-stat {
            flex-direction: row;
            justify-content: space-between;
            padding: 1rem;
            background: rgba(255,255,255,0.03);
            border-radius: 12px;
            border: 1px solid rgba(255,255,255,0.08);
          }
        }
      `}</style>
    </section>
  );
}
