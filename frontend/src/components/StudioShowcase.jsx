// ============================================================
// StudioShowcase.jsx — Track 5
// Cinematic Resume Studio reveal. Apple product showcase energy.
// ============================================================
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { triggerDevelopmentModal } from "./UnderDevelopmentModal";
import { Sparkles, Wand2, Eye, Brain, ArrowRight } from "lucide-react";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const FEATURES = [
  {
    icon: <Wand2 size={16} />,
    label: "Inline AI Editing",
    desc: "Hover any bullet to reveal AI rewrite suggestions. Accept, refine, or undo without leaving the document.",
    color: "#818cf8",
    accent: "rgba(99,102,241,0.08)",
  },
  {
    icon: <Eye size={16} />,
    label: "Recruiter Simulation",
    desc: "NeuraHire simulates how a hiring manager scans your resume in the first 6 seconds, surfacing exactly what they notice, and what they skip.",
    color: "#10b981",
    accent: "rgba(16,185,129,0.08)",
  },
  {
    icon: <Brain size={16} />,
    label: "Ambient Intelligence",
    desc: "Score pills and insights appear subtly beside each section, never interrupting your flow. Intelligence that knows when to speak and when to listen.",
    color: "#f59e0b",
    accent: "rgba(245,158,11,0.08)",
  },
];

// Minimal document preview for the showcase panel
function StudioPreviewPanel({ activeFeature }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.97)",
      borderRadius: "16px",
      overflow: "hidden",
      boxShadow: "0 0 0 1px rgba(0,0,0,0.07), 0 40px 100px rgba(0,0,0,0.5)",
      fontFamily: "Georgia, serif",
      minHeight: "520px",
      position: "relative",
    }}>
      {/* Toolbar */}
      <div style={{
        height: "38px", background: "#f9f9f7",
        display: "flex", alignItems: "center",
        justifyContent: "space-between",
        padding: "0 1rem",
      }}>
        <div style={{ display: "flex", gap: "6px" }}>
          {["#ff5f57","#febc2e","#28c840"].map(c => (
            <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
          ))}
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: "0.4rem",
          fontSize: "0.68rem", color: "#818cf8", fontFamily: "Inter, sans-serif",
          background: "rgba(99,102,241,0.08)", padding: "3px 8px", borderRadius: "6px",
        }}>
          <Sparkles size={10} /> AI Active
        </div>
      </div>

      {/* Document content */}
      <div style={{ padding: "2rem 2.5rem" }}>
        {/* Name block */}
        <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
          <div style={{ fontSize: "1.4rem", fontWeight: "700", color: "#111827", letterSpacing: "-0.02em" }}>
            Jordan Park
          </div>
          <div style={{ fontSize: "0.7rem", color: "#6b7280", marginTop: "0.2rem" }}>
            Engineering Manager · New York · jordan@domain.com
          </div>
          <div style={{ height: "1px", background: "#e5e7eb", margin: "0.75rem 0 0" }} />
        </div>

        {/* Experience */}
        <div style={{ fontSize: "0.6rem", fontWeight: "800", color: "#374151", textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "0.6rem" }}>
          Experience
        </div>

        {/* Entry with AI hover highlight */}
        <div style={{
          padding: "0.6rem 0.5rem",
          borderRadius: "8px",
          background: activeFeature === 0
            ? "rgba(99,102,241,0.06)"
            : activeFeature === 1
            ? "rgba(16,185,129,0.04)"
            : "transparent",
          transition: "background 0.4s ease",
          borderLeft: activeFeature !== null ? `2px solid ${FEATURES[activeFeature]?.color}33` : "2px solid transparent",
          marginBottom: "0.75rem",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: "0.8rem", fontWeight: "700", color: "#111827" }}>Engineering Manager</span>
            <span style={{ fontSize: "0.65rem", color: "#9ca3af" }}>2022 - Present</span>
          </div>
          <div style={{ fontSize: "0.7rem", color: "#6b7280", marginBottom: "0.4rem" }}>Stripe</div>

          {/* Bullet lines */}
          {[92, 78, 85, 70].map((w, i) => (
            <div key={i} style={{
              height: "7px", borderRadius: "4px", marginBottom: "5px",
              background: i === 0 && activeFeature === 0
                ? "rgba(99,102,241,0.2)"
                : "rgba(0,0,0,0.05)",
              width: `${w}%`,
              transition: "background 0.3s",
            }} />
          ))}

          {/* AI inline action (visible on feature 0) */}
          <AnimatePresence>
            {activeFeature === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                style={{
                  display: "flex", gap: "0.4rem", marginTop: "0.5rem",
                }}
              >
                {["✦ Strengthen impact", "Make concise", "Undo"].map((action, i) => (
                  <div key={i} style={{
                    fontSize: "0.62rem", padding: "3px 8px", borderRadius: "6px",
                    background: i === 2 ? "rgba(245,158,11,0.1)" : "rgba(99,102,241,0.1)",
                    color: i === 2 ? "#f59e0b" : "#818cf8",
                    border: `1px solid ${i === 2 ? "rgba(245,158,11,0.2)" : "rgba(99,102,241,0.2)"}`,
                    fontFamily: "Inter, sans-serif",
                    cursor: "pointer",
                  }}>
                    {action}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Ambient score pill (visible on feature 2) */}
        <AnimatePresence>
          {activeFeature === 2 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.4, ease: EASE_SMOOTH }}
              style={{
                position: "absolute", top: "110px", right: "1.5rem",
                display: "flex", alignItems: "center", gap: "0.4rem",
                background: "rgba(10,10,18,0.85)", backdropFilter: "blur(12px)",
                border: "1px solid rgba(245,158,11,0.25)", borderRadius: "999px",
                padding: "0.3rem 0.7rem",
                fontSize: "0.7rem", fontFamily: "Inter, sans-serif",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
              <span style={{ color: "#f59e0b", fontWeight: "700" }}>87</span>
              <span style={{ color: "#9ca3af" }}>Impact</span>
              <span style={{
                background: "rgba(245,158,11,0.15)", color: "#f59e0b",
                borderRadius: "4px", padding: "1px 5px", fontSize: "0.62rem",
              }}>2 hints</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Recruiter eye-path (visible on feature 1) */}
        <AnimatePresence>
          {activeFeature === 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              style={{
                position: "absolute", top: "80px", left: 0, right: 0, bottom: 0,
                pointerEvents: "none",
                background: "linear-gradient(180deg, rgba(16,185,129,0.04) 0%, transparent 40%)",
              }}
            >
              <div style={{
                position: "absolute", top: "28px", left: "50%", transform: "translateX(-50%)",
                display: "flex", alignItems: "center", gap: "0.4rem",
                background: "rgba(10,10,18,0.85)", backdropFilter: "blur(12px)",
                border: "1px solid rgba(16,185,129,0.25)", borderRadius: "8px",
                padding: "0.4rem 0.75rem",
                fontSize: "0.7rem", fontFamily: "Inter, sans-serif", color: "#10b981",
              }}>
                <Eye size={11} /> Recruiter view active: 6-second scan
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function StudioShowcase() {
  const [activeFeature, setActiveFeature] = useState(0);
  const { user } = useAuth();

  return (
    <section
      id="studio"
      style={{
        padding: "4rem 1.5rem 10rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Glow */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0,
        background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(99,102,241,0.06), transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: "1160px", margin: "0 auto", position: "relative", zIndex: 1 }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          style={{ textAlign: "center", marginBottom: "3.5rem" }}
        >
          <div style={{
            display: "inline-block",
            fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.1em",
            textTransform: "uppercase", color: "#6366f1", marginBottom: "1rem",
          }}>
            Resume Studio V3
          </div>
          <h2 style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)",
            fontWeight: "800", letterSpacing: "-0.035em",
            color: "#f9fafb", margin: "0 auto", lineHeight: 1.15, maxWidth: "640px",
          }}>
            A document-first editor with{" "}
            <span style={{ color: "#818cf8" }}>ambient intelligence.</span>
          </h2>
          <p style={{
            marginTop: "1.25rem", fontSize: "1rem", lineHeight: 1.75,
            color: "#9ca3af", maxWidth: "500px", margin: "1.25rem auto 0",
          }}>
            The AI is always present, never intrusive. Like having a senior
            recruiter looking over your shoulder, quietly and strategically.
          </p>
        </motion.div>

        {/* Main layout: features left, preview right */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "400px 1fr",
          gap: "3.5rem",
          alignItems: "center",
        }}
          className="nh5-studio-grid"
        >
          {/* Feature tabs */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: EASE_SMOOTH }}
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {FEATURES.map((f, i) => (
              <div
                key={i}
                onClick={() => setActiveFeature(i)}
                style={{
                  padding: "1.25rem 1.5rem",
                  borderRadius: "16px",
                  border: activeFeature === i
                    ? `1px solid ${f.color}33`
                    : "1px solid rgba(255,255,255,0.06)",
                  background: activeFeature === i
                    ? f.accent
                    : "rgba(255,255,255,0.02)",
                  cursor: "pointer",
                  transition: "all 0.25s ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.5rem" }}>
                  <span style={{ color: f.color }}>{f.icon}</span>
                  <span style={{ fontSize: "0.9rem", fontWeight: "700", color: "#f4f4f5" }}>{f.label}</span>
                </div>
                <p style={{ margin: 0, fontSize: "0.85rem", color: "#9ca3af", lineHeight: 1.6 }}>
                  {f.desc}
                </p>
              </div>
            ))}

            <Link
              to={user ? "/resume-studio" : "/register"}
              onClick={(e) => {
                if (user) {
                  e.preventDefault();
                  triggerDevelopmentModal();
                }
              }}
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.5rem",
                padding: "0.75rem 1.5rem", borderRadius: "12px",
                background: "rgba(99,102,241,0.1)",
                border: "1px solid rgba(99,102,241,0.2)",
                color: "#818cf8", fontWeight: "600", fontSize: "0.9rem",
                textDecoration: "none", marginTop: "0.5rem",
                transition: "all 0.2s ease",
              }}
              className="nh5-studio-link"
            >
              {user ? "Open Resume Studio" : "Get Started Free"} <ArrowRight size={14} />
            </Link>
          </motion.div>

          {/* Preview panel */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE_SMOOTH }}
          >
            <StudioPreviewPanel activeFeature={activeFeature} />
          </motion.div>
        </div>
      </div>

      <style>{`
        .nh5-studio-link:hover {
          background: rgb(var(--indigo-500-rgb) / 0.16);
          border-color: rgb(var(--indigo-500-rgb) / 0.35);
        }
        @media (max-width: 900px) {
          .nh5-studio-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
