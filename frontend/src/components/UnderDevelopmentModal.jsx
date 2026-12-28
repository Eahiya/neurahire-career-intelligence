import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hammer, Sparkles, X, Wrench, ArrowRight, Zap, Brain, Target } from 'lucide-react';

export const triggerDevelopmentModal = () => {
  window.dispatchEvent(new Event('show-development-modal'));
};

const FEATURES = [
  { icon: Brain,   label: "ATS-friendly layouts",       sub: "Clean templates applicant systems can read" },
  { icon: Zap,     label: "AI bullet rewriting",        sub: "Suggestions you approve, never invented facts" },
  { icon: Target,  label: "Live job matching",          sub: "See your score against a job as you edit" },
];

const UnderDevelopmentModal = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleShow = () => setIsOpen(true);
    window.addEventListener('show-development-modal', handleShow);
    return () => window.removeEventListener('show-development-modal', handleShow);
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="ud-overlay" onClick={() => setIsOpen(false)}>

          {/* Blurred backdrop */}
          <motion.div
            className="ud-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          />

          {/* Modal */}
          <motion.div
            className="ud-card"
            initial={{ opacity: 0, y: 32, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 22, stiffness: 280 }}
            onClick={e => e.stopPropagation()}
          >
            {/* Top shimmer border */}
            <div className="ud-top-shimmer" />

            {/* Close */}
            <button className="ud-close" onClick={() => setIsOpen(false)}>
              <X size={18} />
            </button>

            {/* Background orbs inside card */}
            <div className="ud-orb ud-orb-1" />
            <div className="ud-orb ud-orb-2" />

            {/* Icon section */}
            <div className="ud-icon-wrap">
              <div className="ud-ring ud-ring-1" />
              <div className="ud-ring ud-ring-2" />
              <motion.div
                className="ud-icon-box"
                animate={{ rotate: [0, -8, 8, -4, 4, 0] }}
                transition={{ duration: 3, repeat: Infinity, repeatType: "loop", ease: "easeInOut" }}
              >
                <Hammer size={28} className="ud-icon-primary" />
                <Wrench size={18} className="ud-icon-secondary" />
              </motion.div>
              <Sparkles size={14} className="ud-sparkle ud-sp1" />
              <Sparkles size={18} className="ud-sparkle ud-sp2" />
            </div>

            {/* Label badge */}
            <div className="ud-badge">
              <span className="ud-badge-dot" />
              IN DEVELOPMENT
            </div>

            {/* Heading */}
            <h3 className="ud-title">
              Resume Studio<br />is being rebuilt
            </h3>

            {/* Shimmer divider */}
            <div className="ud-divider" />

            <p className="ud-desc">
              It isn&apos;t available yet. Until it is, you can check your resume, tailor it to a role with the Role Optimizer, and practise interviews.
            </p>

            {/* Features list */}
            <div className="ud-features">
              {FEATURES.map(({ icon: Icon, label, sub }) => (
                <div className="ud-feat" key={label}>
                  <div className="ud-feat-icon">
                    <Icon size={15} />
                  </div>
                  <div>
                    <div className="ud-feat-label">{label}</div>
                    <div className="ud-feat-sub">{sub}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <button className="ud-btn" onClick={() => setIsOpen(false)}>
              Got it, I'll explore other tools
              <ArrowRight size={17} />
            </button>
          </motion.div>

          <style>{`
            .ud-overlay {
              position: fixed; inset: 0; z-index: 999999;
              display: flex; align-items: center; justify-content: center;
              padding: 1.25rem;
            }
            .ud-backdrop {
              position: absolute; inset: 0;
              background: rgba(3, 4, 10, 0.8);
              backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
            }
            .ud-card {
              position: relative; z-index: 10;
              width: 100%; max-width: 440px;
              background: rgba(12, 13, 18, 0.9);
              border: 1px solid rgba(255,255,255,0.07);
              border-radius: 28px; padding: 2.25rem 1.75rem;
              text-align: center; overflow: hidden;
              box-shadow: 0 40px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04) inset,
                          0 0 80px rgb(var(--indigo-500-rgb) / 0.08);
              font-family: 'Inter', 'DM Sans', sans-serif;
            }

            /* Animated shimmer border at top */
            .ud-top-shimmer {
              position: absolute; top: 0; left: 0; right: 0; height: 2px;
              background: linear-gradient(90deg, transparent 0%, var(--indigo-500) 30%, var(--purple-500) 60%, var(--sky-400) 80%, transparent 100%);
              background-size: 200% auto;
              animation: ud-shimmer 3s linear infinite;
            }
            @keyframes ud-shimmer {
              0%   { background-position: -200% center; }
              100% { background-position: 200% center; }
            }

            /* Background orbs */
            .ud-orb {
              position: absolute; border-radius: 50%; pointer-events: none;
              filter: blur(40px);
            }
            .ud-orb-1 {
              width: 200px; height: 200px; top: -60px; left: -60px;
              background: radial-gradient(circle, rgb(var(--indigo-500-rgb) / 0.2) 0%, transparent 70%);
            }
            .ud-orb-2 {
              width: 160px; height: 160px; bottom: -40px; right: -40px;
              background: radial-gradient(circle, rgb(var(--purple-500-rgb) / 0.18) 0%, transparent 70%);
            }

            /* Close button */
            .ud-close {
              position: absolute; top: 18px; right: 18px;
              background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.07);
              color: var(--zinc-500); cursor: pointer; padding: 7px; border-radius: 10px;
              display: flex; align-items: center; justify-content: center;
              transition: all 0.2s ease;
            }
            .ud-close:hover { background: rgba(255,255,255,0.1); color: #fff; transform: rotate(90deg); }

            /* Icon */
            .ud-icon-wrap {
              position: relative; width: 90px; height: 90px;
              margin: 0 auto 1.5rem; display: flex; align-items: center; justify-content: center;
            }
            .ud-ring {
              position: absolute; border-radius: 50%;
              border: 1px solid rgb(var(--indigo-500-rgb) / 0.25);
              animation: ud-ring-pulse 3s ease-in-out infinite;
            }
            .ud-ring-1 { width: 110px; height: 110px; animation-delay: 0s; }
            .ud-ring-2 { width: 140px; height: 140px; animation-delay: 0.7s; opacity: 0.5; }
            @keyframes ud-ring-pulse {
              0%, 100% { transform: scale(1); opacity: 0.5; }
              50%       { transform: scale(1.08); opacity: 0.15; }
            }
            .ud-icon-box {
              position: relative; z-index: 2;
              width: 76px; height: 76px;
              background: linear-gradient(135deg, var(--indigo-600) 0%, var(--violet-600) 100%);
              border-radius: 22px; display: flex; align-items: center; justify-content: center;
              box-shadow: 0 0 0 1px rgba(255,255,255,0.12), 0 16px 40px rgb(var(--indigo-500-rgb) / 0.45);
              transform: rotate(-5deg);
            }
            .ud-icon-primary { color: #fff; filter: drop-shadow(0 2px 6px rgba(255,255,255,0.4)); }
            .ud-icon-secondary {
              color: var(--violet-300); position: absolute; bottom: 14px; right: 14px; opacity: 0.85;
            }
            .ud-sparkle {
              position: absolute; color: var(--amber-400);
              animation: ud-twinkle 2s ease-in-out infinite;
            }
            .ud-sp1 { top: -6px; right: -2px; animation-delay: 0s; }
            .ud-sp2 { bottom: 6px; left: -10px; animation-delay: 1s; }
            @keyframes ud-twinkle {
              0%, 100% { opacity: 0.2; transform: scale(0.8) rotate(0deg); }
              50%       { opacity: 1; transform: scale(1.2) rotate(15deg); filter: drop-shadow(0 0 6px var(--amber-400)); }
            }

            /* Badge */
            .ud-badge {
              display: inline-flex; align-items: center; gap: 6px;
              background: rgb(var(--indigo-500-rgb) / 0.1); border: 1px solid rgb(var(--indigo-500-rgb) / 0.2);
              border-radius: 999px; padding: 4px 12px; margin-bottom: 1rem;
              font-size: 0.65rem; font-weight: 700; letter-spacing: 0.1em; color: var(--indigo-400);
            }
            .ud-badge-dot {
              width: 5px; height: 5px; border-radius: 50%; background: var(--indigo-400);
              box-shadow: 0 0 6px var(--indigo-400);
              animation: ud-blink 1.8s ease-in-out infinite;
            }
            @keyframes ud-blink {
              0%, 100% { opacity: 1; } 50% { opacity: 0.2; }
            }

            /* Title */
            .ud-title {
              font-size: clamp(1.4rem, 5vw, 1.75rem);
              font-weight: 800; line-height: 1.15; margin: 0 0 0.85rem;
              background: linear-gradient(135deg, #ffffff 0%, var(--violet-300) 60%, var(--indigo-300) 100%);
              -webkit-background-clip: text; -webkit-text-fill-color: transparent;
              background-clip: text; letter-spacing: -0.03em;
            }

            /* Divider */
            .ud-divider {
              height: 1px; margin: 0 0 1rem;
              background: linear-gradient(90deg, transparent, rgb(var(--indigo-500-rgb) / 0.4), rgb(var(--purple-500-rgb) / 0.3), transparent);
              background-size: 200% auto;
              animation: ud-shimmer 3s linear infinite;
            }

            /* Description */
            .ud-desc {
              color: var(--zinc-500); font-size: 0.875rem; line-height: 1.65;
              margin: 0 0 1.5rem;
            }
            .ud-desc strong { color: var(--zinc-400); font-weight: 600; }

            /* Features */
            .ud-features {
              display: flex; flex-direction: column; gap: 0.6rem;
              margin-bottom: 1.75rem; text-align: left;
            }
            .ud-feat {
              display: flex; align-items: center; gap: 12px;
              background: rgba(255,255,255,0.025); border: 1px solid rgba(255,255,255,0.05);
              border-radius: 12px; padding: 0.7rem 0.9rem;
              transition: border-color 0.2s ease;
            }
            .ud-feat:hover { border-color: rgb(var(--indigo-500-rgb) / 0.25); }
            .ud-feat-icon {
              width: 32px; height: 32px; flex-shrink: 0; border-radius: 9px;
              background: linear-gradient(135deg, rgb(var(--indigo-500-rgb) / 0.15), rgb(var(--purple-500-rgb) / 0.1));
              border: 1px solid rgb(var(--indigo-500-rgb) / 0.2);
              display: flex; align-items: center; justify-content: center;
              color: var(--indigo-400);
            }
            .ud-feat-label { font-size: 0.85rem; font-weight: 600; color: var(--slate-200); margin-bottom: 1px; }
            .ud-feat-sub   { font-size: 0.72rem; color: var(--zinc-600); }

            /* CTA */
            .ud-btn {
              width: 100%; padding: 0.9rem; border: none; border-radius: 14px;
              background: linear-gradient(135deg, var(--indigo-600) 0%, var(--violet-600) 100%);
              color: #fff; font-weight: 700; font-size: 0.95rem; cursor: pointer;
              display: flex; align-items: center; justify-content: center; gap: 10px;
              box-shadow: 0 8px 30px rgb(var(--indigo-500-rgb) / 0.4), inset 0 1px 0 rgba(255,255,255,0.15);
              transition: transform 0.2s ease, box-shadow 0.2s ease;
              letter-spacing: 0.01em; font-family: inherit;
            }
            .ud-btn:hover {
              transform: translateY(-2px);
              box-shadow: 0 14px 40px rgb(var(--indigo-500-rgb) / 0.55), inset 0 1px 0 rgba(255,255,255,0.15);
            }
            .ud-btn:active { transform: scale(0.98); }

            @media (max-width: 480px) {
              .ud-card { padding: 2rem 1.35rem; border-radius: 22px; }
            }
          `}</style>
        </div>
      )}
    </AnimatePresence>
  );
};

export default UnderDevelopmentModal;
