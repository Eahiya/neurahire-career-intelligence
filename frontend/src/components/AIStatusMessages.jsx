// ============================================================================
// AIStatusMessages.jsx — Premium Processing Status Ticker
// ============================================================================
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileSearch, GitBranch, Brain, BarChart2, Lightbulb } from "lucide-react";

const STATUS_STEPS = [
  { text: "Resume Parsed",     sub: "Extracting structure & content",  icon: FileSearch  },
  { text: "Skill Matching",    sub: "Mapping against role taxonomy",    icon: GitBranch   },
  { text: "Role Intelligence", sub: "Identifying best-fit career paths",icon: Brain       },
  { text: "Career Analysis",   sub: "Scoring strengths & gaps",         icon: BarChart2   },
  { text: "Recommendations",   sub: "Generating your action plan",      icon: Lightbulb   },
];

export default function AIStatusMessages({ active = true }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) { setIndex(0); return; }
    const timer = setInterval(() => {
      setIndex(prev => (prev < STATUS_STEPS.length - 1 ? prev + 1 : prev));
    }, 1500);
    return () => clearInterval(timer);
  }, [active]);

  if (!active) return null;

  const progress = ((index) / (STATUS_STEPS.length - 1)) * 100;
  const CurrentIcon = STATUS_STEPS[index].icon;

  return (
    <div className="asm-container">
      <div className="asm-card">

        {/* Top shimmer line */}
        <div className="asm-shimmer-top" />

        {/* Header row */}
        <div className="asm-header">
          <div className="asm-status-badge">
            <span className="asm-pulse-dot" />
            PROCESSING
          </div>
          <span className="asm-step-count">{index + 1} / {STATUS_STEPS.length}</span>
        </div>

        {/* Active step display */}
        <div className="asm-active-step">
          <div className="asm-active-icon">
            <CurrentIcon size={20} />
          </div>
          <div className="asm-active-text">
            <AnimatePresence mode="wait">
              <motion.div
                key={`label-${index}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="asm-active-label"
              >
                {STATUS_STEPS[index].text}
              </motion.div>
            </AnimatePresence>
            <AnimatePresence mode="wait">
              <motion.div
                key={`sub-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, delay: 0.05 }}
                className="asm-active-sub"
              >
                {STATUS_STEPS[index].sub}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Progress bar */}
        <div className="asm-bar-track">
          <motion.div
            className="asm-bar-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        {/* Step dots row */}
        <div className="asm-dots-row">
          {STATUS_STEPS.map((step, idx) => {
            const isDone   = idx < index;
            const isActive = idx === index;
            const StepIcon = step.icon;
            return (
              <div
                key={idx}
                className={`asm-dot-wrap ${isDone ? "done" : isActive ? "active" : "pending"}`}
                title={step.text}
              >
                {isDone ? (
                  <span className="asm-dot-check">✓</span>
                ) : (
                  <StepIcon size={10} />
                )}
              </div>
            );
          })}
        </div>

      </div>

      <style>{`
        .asm-container {
          width: 100%; max-width: 440px;
          margin: 1.5rem auto 0;
          font-family: 'Inter', 'DM Sans', -apple-system, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .asm-card {
          position: relative; overflow: hidden;
          background: rgba(255,255,255,0.025);
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 18px; padding: 1.25rem 1.25rem 1.1rem;
          box-shadow: 0 20px 50px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04);
        }

        /* Animated shimmer at top */
        .asm-shimmer-top {
          position: absolute; top: 0; left: 0; right: 0; height: 1.5px;
          background: linear-gradient(90deg, transparent, var(--indigo-500), var(--purple-500), transparent);
          background-size: 200% auto;
          animation: asm-shimmer 2.5s linear infinite;
        }
        @keyframes asm-shimmer {
          from { background-position: -200% center; }
          to   { background-position: 200% center; }
        }

        /* Header */
        .asm-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 1rem;
        }
        .asm-status-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgb(var(--indigo-500-rgb) / 0.1); border: 1px solid rgb(var(--indigo-500-rgb) / 0.2);
          border-radius: 999px; padding: 3px 10px;
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.1em; color: var(--indigo-400);
        }
        .asm-pulse-dot {
          width: 5px; height: 5px; border-radius: 50%; background: var(--indigo-400);
          box-shadow: 0 0 6px var(--indigo-400);
          animation: asm-blink 1.5s ease-in-out infinite;
          display: inline-block;
        }
        @keyframes asm-blink {
          0%, 100% { opacity: 1; } 50% { opacity: 0.2; }
        }
        .asm-step-count {
          font-size: 0.7rem; font-weight: 600; color: var(--zinc-600);
          letter-spacing: 0.03em;
        }

        /* Active step */
        .asm-active-step {
          display: flex; align-items: center; gap: 12px; margin-bottom: 1rem;
        }
        .asm-active-icon {
          width: 40px; height: 40px; flex-shrink: 0; border-radius: 11px;
          background: linear-gradient(135deg, rgb(var(--indigo-500-rgb) / 0.15), rgb(var(--purple-500-rgb) / 0.1));
          border: 1px solid rgb(var(--indigo-500-rgb) / 0.2);
          display: flex; align-items: center; justify-content: center;
          color: var(--indigo-400);
          box-shadow: 0 0 20px rgb(var(--indigo-500-rgb) / 0.15);
        }
        .asm-active-label {
          font-size: 0.95rem; font-weight: 700; color: var(--zinc-100);
          letter-spacing: -0.02em; line-height: 1.2;
        }
        .asm-active-sub {
          font-size: 0.73rem; color: var(--zinc-600); margin-top: 2px;
        }

        /* Progress bar */
        .asm-bar-track {
          height: 3px; background: rgba(255,255,255,0.06);
          border-radius: 999px; overflow: hidden; margin-bottom: 0.9rem;
        }
        .asm-bar-fill {
          height: 100%; border-radius: 999px;
          background: linear-gradient(90deg, var(--indigo-500), var(--purple-500));
          box-shadow: 0 0 8px rgb(var(--indigo-500-rgb) / 0.5);
        }

        /* Dots row */
        .asm-dots-row {
          display: flex; align-items: center; justify-content: space-between; gap: 0.4rem;
        }
        .asm-dot-wrap {
          flex: 1; height: 26px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.7rem; transition: all 0.3s ease;
        }
        .asm-dot-wrap.pending {
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05);
          color: var(--zinc-700); opacity: 0.5;
        }
        .asm-dot-wrap.active {
          background: rgb(var(--indigo-500-rgb) / 0.12); border: 1px solid rgb(var(--indigo-500-rgb) / 0.3);
          color: var(--indigo-400); box-shadow: 0 0 12px rgb(var(--indigo-500-rgb) / 0.2);
          animation: asm-pulse-active 1.8s ease-in-out infinite;
        }
        @keyframes asm-pulse-active {
          0%, 100% { box-shadow: 0 0 8px rgb(var(--indigo-500-rgb) / 0.15); }
          50%       { box-shadow: 0 0 18px rgb(var(--indigo-500-rgb) / 0.35); }
        }
        .asm-dot-wrap.done {
          background: rgb(var(--emerald-500-rgb) / 0.1); border: 1px solid rgb(var(--emerald-500-rgb) / 0.25);
          color: var(--emerald-400);
        }
        .asm-dot-check { font-size: 0.75rem; font-weight: 700; }
      `}</style>
    </div>
  );
}
