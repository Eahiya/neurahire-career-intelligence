// ============================================================
// IntelligenceShowcase.jsx — Track 5
// Career Intelligence OS reveal. Persistent AI. Strategic advantage.
// ============================================================
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Brain, Target, TrendingUp, Map, ArrowRight, Zap } from "lucide-react";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const INTELLIGENCE_LAYERS = [
  {
    icon: <Target size={20} />,
    title: "Recruiter Simulation",
    desc: "Understand exactly how a hiring manager processes your resume — before they ever see it.",
    color: "#818cf8",
    glow: "rgba(99,102,241,0.12)",
  },
  {
    icon: <Brain size={20} />,
    title: "Career Memory",
    desc: "NeuraHire remembers your goals, gaps, and growth. Intelligence that evolves with every application.",
    color: "#10b981",
    glow: "rgba(16,185,129,0.1)",
  },
  {
    icon: <TrendingUp size={20} />,
    title: "Resume Evolution",
    desc: "Track how your career narrative strengthens over time. See the arc from where you started to where you're headed.",
    color: "#f59e0b",
    glow: "rgba(245,158,11,0.08)",
  },
  {
    icon: <Map size={20} />,
    title: "Strategic Roadmaps",
    desc: "AI-generated career paths based on your skills, market signals, and the roles you're targeting.",
    color: "#06b6d4",
    glow: "rgba(6,182,212,0.08)",
  },
];

// Floating intelligence card mockup
function IntelligenceCard({ layer, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: EASE_SMOOTH }}
      style={{
        background: layer.glow,
        border: `1px solid ${layer.color}22`,
        borderRadius: "20px",
        padding: "1.75rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Corner glow */}
      <div style={{
        position: "absolute", top: 0, right: 0,
        width: "120px", height: "120px",
        background: `radial-gradient(circle at top right, ${layer.color}18, transparent 70%)`,
        pointerEvents: "none",
      }} />

      <div style={{
        width: "44px", height: "44px", borderRadius: "14px",
        background: `${layer.color}18`,
        border: `1px solid ${layer.color}30`,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: layer.color, marginBottom: "1rem",
      }}>
        {layer.icon}
      </div>

      <h3 style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: "1rem", fontWeight: "700",
        color: "#f4f4f5", margin: "0 0 0.5rem",
        letterSpacing: "-0.02em",
      }}>
        {layer.title}
      </h3>
      <p style={{ margin: 0, fontSize: "0.875rem", color: "#9ca3af", lineHeight: 1.65 }}>
        {layer.desc}
      </p>
    </motion.div>
  );
}

export default function IntelligenceShowcase() {
  return (
    <section
      id="intelligence"
      style={{
        padding: "10rem 1.5rem",
        position: "relative",
        overflow: "hidden",
        borderBottom: "none",
      }}
    >
      {/* Background */}
      <div style={{
        position: "absolute", inset: 0, zIndex: 0,
        background: "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(6,182,212,0.05), transparent 70%)",
        pointerEvents: "none",
      }} />

      <div style={{ maxWidth: "1100px", margin: "0 auto", position: "relative", zIndex: 1 }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: EASE_SMOOTH }}
          style={{ marginBottom: "3.5rem" }}
        >
          <div style={{
            display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem",
          }}>
            <div style={{
              padding: "0.3rem 0.75rem",
              background: "rgba(6,182,212,0.08)",
              border: "1px solid rgba(6,182,212,0.2)",
              borderRadius: "999px",
              display: "flex", alignItems: "center", gap: "0.4rem",
            }}>
              <Zap size={11} style={{ color: "#06b6d4" }} />
              <span style={{ fontSize: "0.7rem", fontWeight: "700", color: "#06b6d4", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                Career Intelligence
              </span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "3rem", alignItems: "end" }}
            className="nh5-intel-header"
          >
            <div>
              <h2 style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)",
                fontWeight: "800", letterSpacing: "-0.035em",
                color: "#f9fafb", margin: "0 0 1rem", lineHeight: 1.15,
                maxWidth: "560px",
              }}>
                Not a tool. An{" "}
                <span style={{
                  background: "linear-gradient(135deg, #06b6d4, #818cf8)",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text",
                }}>
                  operating system
                </span>
                {" "}for your career.
              </h2>
              <p style={{ fontSize: "1rem", color: "#9ca3af", lineHeight: 1.75, maxWidth: "480px", margin: 0 }}>
                Every interaction deepens NeuraHire's understanding of your career.
                It's not just analyzing resumes — it's building a persistent model
                of who you are professionally, and who you're becoming.
              </p>
            </div>

            <Link
              to="/career-profile"
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.5rem",
                padding: "0.8rem 1.5rem", borderRadius: "12px",
                background: "rgba(6,182,212,0.08)",
                border: "1px solid rgba(6,182,212,0.2)",
                color: "#06b6d4", fontWeight: "600", fontSize: "0.9rem",
                textDecoration: "none", transition: "all 0.2s ease",
                whiteSpace: "nowrap",
              }}
              className="nh5-intel-link"
            >
              View Intelligence <ArrowRight size={14} />
            </Link>
          </div>
        </motion.div>

        {/* Intelligence cards grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: "1.25rem",
        }}
          className="nh5-intel-grid"
        >
          {INTELLIGENCE_LAYERS.map((layer, i) => (
            <IntelligenceCard key={i} layer={layer} index={i} />
          ))}
        </div>

        {/* Bottom narrative bridge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3, ease: EASE_SMOOTH }}
          style={{
            marginTop: "4rem",
            padding: "2rem 2.5rem",
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
            borderRadius: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1.5rem",
          }}
        >
          <div>
            <div style={{ fontSize: "1rem", fontWeight: "700", color: "#f4f4f5", marginBottom: "0.25rem" }}>
              Ready to build your career intelligence?
            </div>
            <div style={{ fontSize: "0.875rem", color: "#9ca3af" }}>
              Start free. No credit card required.
            </div>
          </div>
          <Link
            to="/register"
            style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              padding: "0.8rem 1.75rem", borderRadius: "12px",
              background: "linear-gradient(135deg, #6366f1, #818cf8)",
              color: "#fff", fontWeight: "700", fontSize: "0.9rem",
              textDecoration: "none",
              boxShadow: "0 4px 20px rgba(99,102,241,0.3)",
              transition: "all 0.2s ease",
            }}
            className="nh5-intel-cta"
          >
            Get Started Free <ArrowRight size={14} />
          </Link>
        </motion.div>
      </div>

      <style>{`
        .nh5-intel-link:hover { background: rgb(var(--cyan-500-rgb) / 0.14); border-color: rgb(var(--cyan-500-rgb) / 0.35); }
        .nh5-intel-cta:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgb(var(--indigo-500-rgb) / 0.45); }
        @media (max-width: 700px) {
          .nh5-intel-grid { grid-template-columns: 1fr !important; }
          .nh5-intel-header { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
