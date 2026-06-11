// ============================================================
// ConversionSection.jsx — Track 5
// Elegant aspirational closing CTA. No desperation, no manipulation.
// ============================================================
import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

export default function ConversionSection() {
  return (
    <section
      id="get-started"
      style={{
        padding: "10rem 1.5rem 12rem",
        position: "relative",
        overflow: "hidden",
        textAlign: "center",
      }}
    >
      {/* Ambient light */}
      <div style={{
        position: "absolute", top: "10%", left: "50%", transform: "translateX(-50%)",
        width: "600px", height: "400px",
        background: "radial-gradient(ellipse at center, rgba(99,102,241,0.12) 0%, transparent 70%)",
        pointerEvents: "none",
        zIndex: 0,
      }} />

      {/* Top separator */}
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: "1px", height: "80px",
        background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.08))",
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: "680px", margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          style={{
            display: "inline-flex", alignItems: "center", gap: "0.5rem",
            padding: "0.35rem 0.9rem",
            background: "rgba(99,102,241,0.07)",
            border: "1px solid rgba(99,102,241,0.18)",
            borderRadius: "999px",
            marginBottom: "2rem",
          }}
        >
          <Sparkles size={11} style={{ color: "#818cf8" }} />
          <span style={{ fontSize: "0.75rem", fontWeight: "600", color: "#818cf8", letterSpacing: "0.06em", textTransform: "uppercase" }}>
            Your Career OS Awaits
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE_SMOOTH }}
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            fontWeight: "800",
            letterSpacing: "-0.04em",
            lineHeight: 1.1,
            color: "#f9fafb",
            margin: "0 0 1.5rem",
          }}
        >
          The next chapter of your
          <br />
          career starts{" "}
          <span style={{
            background: "linear-gradient(135deg, #a5b4fc, #6366f1)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
          }}>
            here.
          </span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2, ease: EASE_SMOOTH }}
          style={{
            fontSize: "1.05rem", lineHeight: 1.75,
            color: "#9ca3af", margin: "0 auto 2.5rem",
            maxWidth: "480px",
          }}
        >
          Join thousands of professionals who've stopped
          guessing and started building careers with
          strategic intelligence.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3, ease: EASE_SMOOTH }}
          style={{ display: "flex", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}
        >
          <Link
            to="/register"
            style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              padding: "0.95rem 2.25rem",
              background: "linear-gradient(135deg, #6366f1, #818cf8)",
              color: "#fff", fontWeight: "700", fontSize: "1rem",
              borderRadius: "14px", textDecoration: "none",
              boxShadow: "0 4px 28px rgba(99,102,241,0.4), inset 0 1px 0 rgba(255,255,255,0.1)",
              transition: "all 0.25s ease",
              letterSpacing: "-0.01em",
            }}
            className="nh5-final-cta"
          >
            Start for Free <ArrowRight size={16} />
          </Link>

          {/* <Link
            to="/pricing"
            style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              padding: "0.95rem 2.25rem",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#d1d5db", fontWeight: "600", fontSize: "1rem",
              borderRadius: "14px", textDecoration: "none",
              transition: "all 0.25s ease",
            }}
            className="nh5-final-ghost"
          >
            View Pricing
          </Link> */}
        </motion.div>

        {/* Soft reassurance line */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.45 }}
          style={{ marginTop: "1.5rem", fontSize: "0.78rem", color: "#4b5563" }}
        >
          Free plan includes 5 analyses per month · No credit card required
        </motion.div>
      </div>

      <style>{`
        .nh5-final-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 40px rgba(99,102,241,0.5), inset 0 1px 0 rgba(255,255,255,0.1);
        }
        .nh5-final-ghost:hover {
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.18);
          color: #f4f4f5;
        }
      `}</style>
    </section>
  );
}
