// ============================================================
// ProblemNarrative.jsx — Track 5
// Narrative section: why keyword-first resume tools fail.
// Cinematic, editorial, emotionally progressive.
// ============================================================
import React from "react";
import { motion } from "framer-motion";
import { X, Check, Quote } from "lucide-react";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const FAILS = [
  "Optimizing for robots, not humans",
  "Keyword stuffing that recruiters see instantly",
  "Missing the strategic narrative of your career",
  "Treating every job application as identical",
  "Zero memory — starting from scratch every time",
];

const WINS = [
  "Simulates how a recruiter actually reads your story",
  "Builds a strategic career narrative, not a keyword list",
  "Remembers your goals, gaps, and evolution",
  "Adapts intelligence across every application",
  "Grows with your career over time",
];

export default function ProblemNarrative() {
  return (
    <section
      id="problem"
      style={{
        padding: "4rem 1.5rem 4rem",
        position: "relative",
        overflow: "hidden",
        borderTop: "none",
      }}
    >
      {/* Background atmosphere */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0,
        background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(99, 102, 241, 0.03), transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 1 }}>

        {/* Section eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          style={{ textAlign: "center", marginBottom: "3.5rem" }}
        >
          <div style={{
            display: "inline-block",
            fontSize: "0.75rem", fontWeight: "600", letterSpacing: "0.05em",
            textTransform: "uppercase", color: "#818cf8", marginBottom: "1.25rem",
            padding: "4px 12px", border: "1px solid rgba(99, 102, 241, 0.15)", borderRadius: "20px",
            background: "rgba(99, 102, 241, 0.05)"
          }}>
            The Problem
          </div>
          <h2 style={{
            fontFamily: "'DM Sans', 'Inter', sans-serif",
            fontSize: "clamp(2rem, 4vw, 3.2rem)",
            fontWeight: "700", letterSpacing: "-0.02em",
            color: "#f8fafc", margin: "0 auto",
            lineHeight: 1.2, maxWidth: "720px",
          }}>
            Resume tools are{" "}
            <span style={{ 
              background: "linear-gradient(135deg, #fca5a5, #f87171)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
            }}>
              optimizing for the wrong thing.
            </span>
          </h2>
          <p style={{
            marginTop: "1.5rem", fontSize: "1.05rem", lineHeight: 1.6,
            color: "#94a3b8", maxWidth: "600px", margin: "1.5rem auto 0",
          }}>
            The hiring process has evolved. Yet most tools still treat
            job searching as a keyword game — and recruiters can tell immediately.
          </p>
        </motion.div>

        {/* Two-column comparison */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "1.5rem",
        }}
          className="nh5-problem-grid"
        >
          {/* Fail column */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            whileHover={{ y: -4, boxShadow: "0 12px 30px rgba(0,0,0,0.4)", borderColor: "rgba(239, 68, 68, 0.15)" }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, ease: EASE_SMOOTH }}
            style={{
              background: "rgba(255,255,255,0.01)",
              border: "1px solid rgba(255,255,255,0.05)",
              borderTop: "2px solid rgba(239, 68, 68, 0.2)",
              borderRadius: "12px",
              padding: "2rem",
              boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
              transition: "border-color 0.3s ease"
            }}
          >
            <div style={{
              fontSize: "0.75rem", fontWeight: "700", color: "#fca5a5",
              textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1.5rem",
              display: "flex", alignItems: "center", gap: "8px"
            }}>
              What Keyword Tools Do
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {FAILS.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                  <div style={{
                    width: "20px", height: "20px", borderRadius: "6px",
                    background: "rgba(239, 68, 68, 0.08)", border: "1px solid rgba(239, 68, 68, 0.15)",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "2px",
                  }}>
                    <X size={12} style={{ color: "#fca5a5" }} />
                  </div>
                  <span style={{ fontSize: "0.95rem", color: "#a1a1aa", lineHeight: 1.5 }}>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Win column */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            whileHover={{ y: -4, boxShadow: "0 12px 30px rgba(99, 102, 241, 0.15)", borderColor: "rgba(99, 102, 241, 0.3)" }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE_SMOOTH }}
            style={{
              background: "rgba(99, 102, 241, 0.02)",
              border: "1px solid rgba(255,255,255,0.05)",
              borderTop: "2px solid rgba(99, 102, 241, 0.4)",
              borderRadius: "12px",
              padding: "2rem",
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
              transition: "border-color 0.3s ease"
            }}
          >
            <div style={{
              fontSize: "0.75rem", fontWeight: "700", color: "#a5b4fc",
              textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1.5rem",
              display: "flex", alignItems: "center", gap: "8px"
            }}>
              What NeuraHire Does
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {WINS.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "1rem" }}>
                  <div style={{
                    width: "20px", height: "20px", borderRadius: "6px",
                    background: "rgba(99, 102, 241, 0.15)", border: "1px solid rgba(99, 102, 241, 0.25)",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "2px",
                  }}>
                    <Check size={12} style={{ color: "#a5b4fc" }} />
                  </div>
                  <span style={{ fontSize: "0.95rem", color: "#f8fafc", lineHeight: 1.5 }}>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>


      </div>

      <style>{`
        @media (max-width: 700px) {
          .nh5-problem-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
