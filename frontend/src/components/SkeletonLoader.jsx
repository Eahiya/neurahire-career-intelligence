// ============================================
// SkeletonLoader.jsx — v2.0
// Matches the new design system card styling
// ============================================
import React from "react";
import { motion } from "framer-motion";

function Shimmer({ width = "100%", height = "14px", radius = "8px", style = {} }) {
  return (
    <div
      className="skel-shimmer"
      style={{ width, height, borderRadius: radius, ...style }}
    />
  );
}

export default function SkeletonLoader() {
  return (
    <section className="skel">
      {/* Header block */}
      <motion.div
        className="skel__header"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Shimmer width="180px" height="12px" />
        <Shimmer width="320px" height="28px" radius="10px" />
        <Shimmer width="260px" height="14px" />
      </motion.div>

      {/* Score bar cards */}
      <div className="skel__bars">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="skel__bar-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
          >
            <div className="skel__bar-top">
              <Shimmer width="42px" height="42px" radius="10px" />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "8px" }}>
                <Shimmer width="140px" height="14px" />
                <Shimmer width="220px" height="10px" />
              </div>
              <Shimmer width="52px" height="32px" radius="8px" />
            </div>
            <Shimmer width="100%" height="6px" radius="4px" style={{ marginTop: "16px" }} />
          </motion.div>
        ))}
      </div>

      {/* Skills + Action plan grid */}
      <div className="skel__lower">
        <motion.div
          className="skel__card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Shimmer width="120px" height="12px" style={{ marginBottom: "12px" }} />
          <div className="skel__pill-row">
            {[70, 90, 55, 80, 65].map((w, i) => (
              <Shimmer key={i} width={`${w}px`} height="26px" radius="999px" />
            ))}
          </div>
          <Shimmer width="100px" height="12px" style={{ marginTop: "20px", marginBottom: "12px" }} />
          <div className="skel__pill-row">
            {[60, 75, 85].map((w, i) => (
              <Shimmer key={i} width={`${w}px`} height="26px" radius="999px" />
            ))}
          </div>
        </motion.div>

        <motion.div
          className="skel__card"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42 }}
        >
          <Shimmer width="140px" height="12px" style={{ marginBottom: "16px" }} />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skel__action-row">
              <Shimmer width="22px" height="22px" radius="6px" />
              <Shimmer width="80%" height="12px" />
            </div>
          ))}
        </motion.div>
      </div>

      <style>{`
        .skel { max-width: 1100px; margin: 3rem auto 0; padding: 0 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
        .skel__header { display: flex; flex-direction: column; align-items: center; gap: 12px; margin-bottom: 0.5rem; }
        .skel__bars { display: flex; flex-direction: column; gap: 1rem; }
        .skel__bar-card {
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: var(--radius-lg); padding: 1.5rem 1.75rem;
        }
        .skel__bar-top { display: flex; align-items: center; gap: 1rem; }
        .skel__lower { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
        .skel__card {
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: var(--radius-lg); padding: 1.5rem;
        }
        .skel__pill-row { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .skel__action-row { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }

        .skel-shimmer {
          background: linear-gradient(90deg,
            rgba(255,255,255,0.04) 25%,
            rgba(255,255,255,0.09) 50%,
            rgba(255,255,255,0.04) 75%
          );
          background-size: 200% 100%;
          animation: skelShimmer 1.6s ease infinite;
        }
        @keyframes skelShimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        @media (max-width: 768px) {
          .skel__lower { grid-template-columns: 1fr; }
        }
      `}</style>
    </section>
  );
}
