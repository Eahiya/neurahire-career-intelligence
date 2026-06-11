import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Brain, Target, Compass, Lock, Eye, Zap, Sparkles, Scale, TrendingUp } from "lucide-react";
import Footer from "../components/Footer";
import SEO from "../components/SEO";

const EASE = [0.22, 1, 0.36, 1];

const PHILOSOPHY_CARDS = [
  {
    icon: Target,
    title: "Strategic Growth",
    desc: "Career growth shouldn't be accidental. We believe in providing the intelligence to make intentional, strategic moves.",
  },
  {
    icon: Brain,
    title: "AI as an Amplifier",
    desc: "AI should empower your unique narrative, not replace it. We build tools that highlight your authenticity.",
  },
  {
    icon: Eye,
    title: "Absolute Clarity",
    desc: "Opportunity should be understandable. We decode the black box of modern hiring so you know exactly where you stand.",
  },
  {
    icon: Compass,
    title: "Intentional Trajectory",
    desc: "Professional development should feel purposeful. We help you navigate the chaos of the modern job market.",
  },
  {
    icon: Scale,
    title: "Unbiased Fairness",
    desc: "Talent is evenly distributed, but opportunity often isn't. We engineer algorithms to remove systemic bias and level the playing field.",
  },
  {
    icon: TrendingUp,
    title: "Continuous Evolution",
    desc: "The professional landscape shifts rapidly. We build tools that adapt to industry trends so your career never stagnates.",
  },
];

const TRUST_METRICS = [
  {
    icon: Lock,
    title: "Privacy-First Architecture",
    desc: "Your career data is yours. We employ state-of-the-art encryption and never sell your information to third parties.",
  },
  {
    icon: Shield,
    title: "Secure AI Processing",
    desc: "Our models process your experience locally where possible, ensuring maximum security and isolation.",
  },
  {
    icon: Sparkles,
    title: "Transparent Recommendations",
    desc: "No hidden manipulation. We show you exactly why our intelligence suggests a specific career move.",
  },
];

export default function About() {
  const navigate = useNavigate();

  return (
    <div style={{ background: "#020617", minHeight: "100vh", color: "#f8fafc", fontFamily: "'Inter', sans-serif" }}>
      <SEO 
        title="About Us" 
        description="Learn about NeuraHire's mission to bring strategic clarity to modern careers using AI."
        keywords="About NeuraHire, Career Intelligence, AI Recruitment, Founders"
      />
      
      {/* ─── HERO SECTION ─── */}
      <section style={{ position: "relative", paddingTop: "14rem", paddingBottom: "8rem", overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: "-20%", left: "50%", transform: "translateX(-50%)",
          width: "800px", height: "800px",
          background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 60%)",
          pointerEvents: "none", zIndex: 0
        }} />
        
        <div style={{ maxWidth: "900px", margin: "0 auto", padding: "0 1.5rem", position: "relative", zIndex: 1, textAlign: "center" }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div style={{
              display: "inline-block", fontSize: "0.8rem", fontWeight: "600", letterSpacing: "0.1em",
              textTransform: "uppercase", color: "#818cf8", marginBottom: "1.5rem",
              padding: "6px 16px", border: "1px solid rgba(99, 102, 241, 0.2)", borderRadius: "30px",
              background: "rgba(99, 102, 241, 0.05)"
            }}>
              Our Mission
            </div>
            <h1 style={{
              fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(2.5rem, 5.5vw, 4.5rem)",
              fontWeight: "700", letterSpacing: "-0.03em", lineHeight: 1.1, marginBottom: "1.5rem"
            }}>
              <span style={{ whiteSpace: "nowrap" }}>Building the <span style={{ color: "#a5b4fc" }}>intelligence layer</span></span><br />for modern careers.
            </h1>
            <p style={{
              fontSize: "clamp(1.1rem, 2vw, 1.3rem)", color: "#94a3b8", lineHeight: 1.6,
              maxWidth: "600px", margin: "0 auto"
            }}>
              We are on a mission to bring clarity, strategy, and profound intelligence to the chaotic world of professional growth.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── THE PROBLEM ─── */}
      <section style={{ padding: "10rem 1.5rem", background: "rgba(255,255,255,0.01)", borderTop: "1px solid rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, ease: EASE }}
            style={{ textAlign: "center", marginBottom: "4rem" }}
          >
            <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2rem", fontWeight: "700", color: "#e2e8f0", marginBottom: "1rem" }}>
              The system is broken.
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "1.1rem", lineHeight: 1.6, maxWidth: "700px", margin: "0 auto" }}>
              The hiring process has evolved into an adversarial game. Resumes are stuffed with keywords, recruiters are overwhelmed, and authentic talent is lost in the noise. Modern professionals deserve more than generic templates—they need strategic intelligence.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── WHY WE EXIST ─── */}
      <section style={{ padding: "10rem 1.5rem", position: "relative" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#818cf8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "1rem" }}>
              The NeuraHire Story
            </div>
            <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2.5rem", fontWeight: "700", color: "#f8fafc", marginBottom: "2rem", lineHeight: 1.2 }}>
              From chaos to strategic clarity.
            </h2>
            <div style={{ fontSize: "1.1rem", color: "#cbd5e1", lineHeight: 1.8, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <p>
                We built NeuraHire because we saw brilliant minds struggling to communicate their value. The tools available were purely syntactic—focused on formatting margins and injecting buzzwords rather than understanding the trajectory of a human career.
              </p>
              <p>
                NeuraHire was engineered to be the antidote. It isn't just an optimizer; it's a strategic partner. We leverage advanced models to understand context, extract latent potential, and align your unique narrative with the exact demands of the market.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── MEET THE FOUNDER ─── */}
      <section style={{ padding: "10rem 1.5rem", background: "rgba(2, 6, 23, 0.5)", borderTop: "1px solid rgba(255,255,255,0.02)" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <div className="nh-founder-flex">
            {/* Image Placeholder */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: EASE }}
              style={{
                width: "100%", maxWidth: "400px", aspectRatio: "4/5",
                background: "rgba(255,255,255,0.02)", borderRadius: "24px",
                border: "1px dashed rgba(255,255,255,0.1)", display: "flex",
                alignItems: "center", justifyContent: "center", flexShrink: 0,
                position: "relative", overflow: "hidden"
              }}
            >
              <div style={{ color: "#64748b", fontSize: "0.9rem", textAlign: "center", padding: "2rem" }}>
                <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "rgba(99, 102, 241, 0.05)", margin: "0 auto 1rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Eye size={24} style={{ color: "#818cf8", opacity: 0.5 }} />
                </div>
                Founder Profile Picture<br/>(Drop image here)
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#818cf8", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "1rem" }}>
                Meet the Founder
              </div>
              <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2.5rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem", lineHeight: 1.2 }}>
                Eahiya
              </h2>
              <div style={{ fontSize: "1.1rem", color: "#cbd5e1", lineHeight: 1.8, display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <p>
                  The journey to build NeuraHire started from a personal frustration. Eahiya noticed that brilliant candidates were constantly being rejected simply because their resumes didn't perfectly align with rigid, outdated parsing algorithms. The system wasn't selecting for talent—it was selecting for formatting tricks.
                </p>
                <p>
                  Determined to level the playing field, Eahiya engineered NeuraHire to act as a deeply intelligent career partner. The goal was never to build just another keyword scanner, but to create a sophisticated layer of intelligence that understands human trajectory, mitigates systemic bias, and empowers professionals to reclaim control over their career stories.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── PHILOSOPHY ─── */}
      <section style={{ padding: "10rem 1.5rem", background: "radial-gradient(ellipse at center, rgba(30, 27, 75, 0.3) 0%, #020617 100%)" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "5rem" }}>
            <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2.5rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1rem" }}>
              Our Philosophy
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "1.1rem" }}>The principles that guide our engineering and design.</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
            {PHILOSOPHY_CARDS.map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: EASE }}
                style={{
                  background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
                  borderRadius: "16px", padding: "2.5rem 2rem", transition: "all 0.3s ease",
                  cursor: "default"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.2)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; }}
              >
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(99, 102, 241, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.5rem", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                  <card.icon size={20} style={{ color: "#818cf8" }} />
                </div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: "600", color: "#f8fafc", marginBottom: "1rem" }}>{card.title}</h3>
                <p style={{ color: "#94a3b8", lineHeight: 1.6, fontSize: "0.95rem" }}>{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TRUST & TRANSPARENCY ─── */}
      <section style={{ padding: "10rem 1.5rem" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "4rem" }}>
            <div style={{ fontSize: "0.8rem", fontWeight: "600", color: "#10b981", letterSpacing: "0.1em", textTransform: "uppercase" }}>
              Trust & Security
            </div>
            <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2.5rem", fontWeight: "700", color: "#f8fafc" }}>
              Engineered for absolute trust.
            </h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {TRUST_METRICS.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
                style={{
                  display: "flex", gap: "1.5rem", alignItems: "flex-start",
                  padding: "2rem", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", borderRadius: "16px"
                }}
              >
                <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <item.icon size={18} style={{ color: "#34d399" }} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "600", color: "#e2e8f0", marginBottom: "0.5rem" }}>{item.title}</h3>
                  <p style={{ color: "#94a3b8", lineHeight: 1.5, fontSize: "0.95rem", maxWidth: "600px" }}>{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FUTURE VISION & CTA ─── */}
      <section style={{ padding: "10rem 1.5rem 12rem", position: "relative", overflow: "hidden" }}>
        <div style={{
          position: "absolute", bottom: "0", left: "50%", transform: "translateX(-50%)",
          width: "100%", height: "400px",
          background: "radial-gradient(ellipse at bottom, rgba(79, 70, 229, 0.15) 0%, transparent 70%)",
          pointerEvents: "none", zIndex: 0
        }} />
        
        <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>
              The future of your career begins with clarity.
            </h2>
            <p style={{ color: "#94a3b8", fontSize: "1.2rem", lineHeight: 1.6, marginBottom: "3rem", maxWidth: "600px", margin: "0 auto 3rem" }}>
              Join thousands of professionals who have stopped guessing and started building strategic career momentum.
            </p>
            <button style={{
              background: "linear-gradient(to right, #4f46e5, #7c3aed)",
              color: "#fff", border: "none", padding: "1rem 2.5rem", borderRadius: "30px",
              fontSize: "1rem", fontWeight: "600", cursor: "pointer",
              boxShadow: "0 10px 25px -5px rgba(79, 70, 229, 0.4)",
              transition: "transform 0.2s ease, box-shadow 0.2s ease"
            }}
            onClick={() => navigate("/register")}
            onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 15px 35px -5px rgba(79, 70, 229, 0.5)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 10px 25px -5px rgba(79, 70, 229, 0.4)"; }}
            >
              Start Building Momentum
            </button>
          </motion.div>
        </div>
      </section>

      <style>{`
        .nh-founder-flex { display: flex; flex-direction: column; gap: 4rem; align-items: center; }
        @media (min-width: 900px) {
          .nh-founder-flex { flex-direction: row; align-items: stretch; }
        }
      `}</style>

      <Footer />
    </div>
  );
}
