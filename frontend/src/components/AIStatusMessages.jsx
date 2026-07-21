// ============================================================================
// AIStatusMessages.jsx — Glassmorphic Status Ticker
// Premium Status Ticker for AI Data Synthesis Operations
// ============================================================================
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Check } from "lucide-react";

const STATUS_STEPS = [
  { text: "Resume Parsed" },
  { text: "Skill Matching" },
  { text: "Role Intelligence" },
  { text: "Career Analysis" },
  { text: "Recommendations" },
];

export default function AIStatusMessages({ active = true }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!active) { setIndex(0); return; }

    const timer = setInterval(() => {
      setIndex((prev) => (prev < STATUS_STEPS.length - 1 ? prev + 1 : prev));
    }, 1500);

    return () => clearInterval(timer);
  }, [active]);

  if (!active) return null;

  return (
    <div className="asm-container">
      <div className="asm-layout">
        {/* Animated Text Sequence Block */}
        <div className="asm-ticker">
          <span className="asm-label">Current Pipeline Stage:</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={index}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="asm-message"
            >
              {STATUS_STEPS[index].text}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Visual Progress Steps Checkpoints */}
        <div className="asm-steps">
          {STATUS_STEPS.map((step, idx) => {
            const isDone = idx < index;
            const isActive = idx === index;

            return (
              <div 
                key={idx} 
                className={`asm-step-dot-wrap ${isDone ? "is-done" : isActive ? "is-active" : ""}`}
                title={step.text}
              >
                {isDone ? (
                  <div className="asm-dot asm-dot--done">✓</div>
                ) : isActive ? (
                  <div className="asm-dot asm-dot--active">
                    <Loader2 className="asm-spin" size={8} />
                  </div>
                ) : (
                  <div className="asm-dot asm-dot--pending">⏳</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        .asm-container {
            width: 100%;
            max-width: 440px;
            margin: 1.5rem auto 0 auto;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            -webkit-font-smoothing: antialiased;
        }

        .asm-layout {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 1rem;
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(16px);
            border: 1px solid rgba(255, 255, 255, 0.08);
            padding: 1.25rem;
            border-radius: 16px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }

        /* Ticker styling */
        .asm-ticker {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            height: 20px;
        }
        
        .asm-label {
            font-size: 0.78rem;
            font-weight: 600;
            color: #71717a;
            text-transform: uppercase;
            letter-spacing: 0.04em;
        }

        .asm-message {
            font-size: 0.85rem;
            font-weight: 700;
            color: #ffffff;
            letter-spacing: -0.01em;
            min-width: 130px;
            text-align: left;
        }

        /* Checkpoints steps alignment */
        .asm-steps {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.55rem;
            width: 100%;
            padding-top: 0.25rem;
        }

        .asm-step-dot-wrap {
            display: flex;
            align-items: center;
            justify-content: center;
            position: relative;
            opacity: 0.4;
            transition: opacity 0.3s ease;
        }
        
        .asm-step-dot-wrap.is-active {
            opacity: 1;
        }
        
        .asm-step-dot-wrap.is-done {
            opacity: 0.85;
        }

        .asm-dot {
            width: 22px;
            height: 22px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.65rem;
            font-weight: bold;
            transition: all 0.2s ease;
        }

        .asm-dot--done {
            background: rgba(16, 185, 129, 0.15);
            border: 1px solid rgba(16, 185, 129, 0.3);
            color: #34d399;
        }

        .asm-dot--active {
            background: rgba(99, 102, 241, 0.15);
            border: 1px solid rgba(99, 102, 241, 0.3);
            color: #818cf8;
        }

        .asm-dot--pending {
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.06);
            color: #71717a;
        }

        /* Spin Utility */
        .asm-spin {
            animation: asm-spinning 1s linear infinite;
        }
        @keyframes asm-spinning {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
