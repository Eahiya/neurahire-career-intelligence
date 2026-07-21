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
            padding: 3.5rem 1.5rem 4rem;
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
              whileHover={{ 
                y: -8, 
                backgroundColor: "rgba(255,255,255,0.04)",
                boxShadow: "0 20px 40px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(255,255,255,0.12)"
              }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.1, ease: EASE_SMOOTH }}
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "24px",
                padding: "2.5rem 2rem",
                position: "relative",
                display: "flex",
                flexDirection: "column",
                textAlign: "left", // Fix the centering issue
                height: "100%"
              }}
            >
              {/* Quote mark */}
              <div style={{
                fontFamily: "Georgia, serif",
                fontSize: "4rem", lineHeight: 0.8,
                color: q.color, opacity: 0.3,
                marginBottom: "1rem",
              }}>“</div>

              <p style={{
                fontSize: "1rem", lineHeight: 1.7,
                color: "#d1d5db", margin: "0 0 2rem",
                fontStyle: "italic",
                flex: 1, // Pushes author block to the bottom
              }}>
                {q.text}
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{
                  width: "42px", height: "42px", borderRadius: "50%",
                  background: `linear-gradient(135deg, ${q.color}33, ${q.color}55)`,
                  border: `1px solid ${q.color}44`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.9rem", fontWeight: "800", color: q.color,
                  flexShrink: 0,
                }}>
                  {q.initial}
                </div>
                <div>
                  <div style={{ fontSize: "0.9rem", fontWeight: "600", color: "#f4f4f5" }}>
                    {q.author}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#94a3b8", marginTop: "2px" }}>{q.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>


      </div>
    </section>
  );
}
