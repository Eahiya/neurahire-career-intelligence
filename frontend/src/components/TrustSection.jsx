// ============================================================
// TrustSection.jsx — Track 5
// What the product does, as plain feature cards (these are not testimonials).
// ============================================================
import { motion } from "framer-motion";
import { FileText, Video, Compass } from "lucide-react";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const FEATURES = [
  {
    text: "NeuraHire goes beyond keyword matching. It analyzes how your resume tells a story, helping you position yourself strategically for the roles you actually want.",
    author: "Resume Intelligence",
    icon: FileText,
    role: "How the AI reads your resume",
    color: "#6366f1",
  },
  {
    text: "Practise with an AI interviewer that asks follow-up questions and, with your camera on, tracks eye contact and head position on your device. You get a report on what to improve.",
    author: "Interview Simulator",
    icon: Video,
    role: "AI-powered mock interviews",
    color: "#10b981",
  },
  {
    text: "From resume scoring to cover letters to live job discovery, every tool is connected. Your improvements in one area inform your strategy across the platform.",
    author: "Career Intelligence",
    icon: Compass,
    role: "Unified career toolkit",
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
            What you get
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
          {FEATURES.map((q, i) => (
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
              <div style={{
                width: "36px", height: "36px", borderRadius: "10px",
                background: `${q.color}1f`, border: `1px solid ${q.color}44`,
                marginBottom: "1.25rem",
                display: "flex", alignItems: "center", justifyContent: "center", color: q.color,
              }} aria-hidden="true"><q.icon size={18} /></div>
              <h3 style={{ fontSize: "1.05rem", fontWeight: "700", color: "#f4f4f5", margin: "0 0 0.25rem" }}>
                {q.author}
              </h3>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8", marginBottom: "1rem" }}>{q.role}</div>
              <p style={{ fontSize: "0.95rem", lineHeight: 1.65, color: "#d1d5db", margin: 0 }}>
                {q.text}
              </p>
            </motion.div>
          ))}
        </div>


      </div>
    </section>
  );
}
