// ============================================================
// TrustSection.jsx — Track 5
// Authentic recruiter social proof. Restrained. Premium.
// ============================================================
import React from "react";
import { motion } from "framer-motion";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const QUOTES = [
  {
    text: "I review 200+ resumes a week. The difference between candidates who get interviews and those who don't usually comes down to strategic positioning, not just keywords. NeuraHire understands that.",
    author: "Hiring Manager",
    role: "Series B SaaS Company · 12 years recruiting",
    initial: "K",
    color: "#6366f1",
  },
  {
    text: "Most resume tools optimize for robots. NeuraHire actually simulates how I read a candidate's story — which is exactly the edge job seekers need in this market.",
    author: "Senior Talent Partner",
    role: "FAANG Recruiter · 8 years in tech hiring",
    initial: "M",
    color: "#10b981",
  },
  {
    text: "The career intelligence layer is genuinely different. It's not about getting past ATS — it's about being remembered by the human on the other side.",
    author: "Executive Recruiter",
    role: "Financial Services · C-Suite & Director Level",
    initial: "S",
    color: "#f59e0b",
  },
];

export default function TrustSection() {
  return (
    <section
      id="trust"
      className="trust-section"
      style={{
        position: "relative",
        overflow: "hidden",
        borderBottom: "none",
      }}
    >
      <style>{`
        .trust-section {
          padding: 10rem 1.5rem 4rem;
        }
        @media (max-width: 900px) {
          .trust-section {
            padding: 4rem 1.5rem;
          }
        }
      `}</style>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>

        {/* Section label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          style={{ textAlign: "center", marginBottom: "3rem" }}
        >
          <div style={{
            display: "inline-block",
            fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.1em",
            textTransform: "uppercase", color: "#4b5563", marginBottom: "1rem",
          }}>
            Recruiter Perspective
          </div>
          <h2 style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: "clamp(1.8rem, 3vw, 2.4rem)",
            fontWeight: "800", letterSpacing: "-0.03em",
            color: "#f9fafb", margin: 0, lineHeight: 1.2,
          }}>
            Built around how hiring{" "}
            <span style={{ color: "#818cf8" }}>actually works</span>
          </h2>
        </motion.div>

        {/* Quotes */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: "1.5rem",
          marginBottom: "0",
        }}>
          {QUOTES.map((q, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease: EASE_SMOOTH }}
              style={{
                background: "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: "20px",
                padding: "2rem",
                position: "relative",
              }}
            >
              {/* Quote mark */}
              <div style={{
                fontFamily: "Georgia, serif",
                fontSize: "4rem", lineHeight: 0.8,
                color: q.color, opacity: 0.25,
                marginBottom: "1rem",
              }}>"</div>

              <p style={{
                fontSize: "0.95rem", lineHeight: 1.75,
                color: "#d1d5db", margin: "0 0 1.5rem",
                fontStyle: "italic",
              }}>
                {q.text}
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{
                  width: "36px", height: "36px", borderRadius: "50%",
                  background: `linear-gradient(135deg, ${q.color}33, ${q.color}55)`,
                  border: `1px solid ${q.color}44`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.8rem", fontWeight: "800", color: q.color,
                  flexShrink: 0,
                }}>
                  {q.initial}
                </div>
                <div>
                  <div style={{ fontSize: "0.82rem", fontWeight: "600", color: "#f4f4f5" }}>
                    {q.author}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#6b7280" }}>{q.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>


      </div>
    </section>
  );
}
