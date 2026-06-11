import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Eye, BrainCircuit, Activity, Cpu, ShieldCheck } from "lucide-react";
import Footer from "../components/Footer";

const EASE = [0.22, 1, 0.36, 1];

const TRANSPARENCY_PILLARS = [
  {
    icon: BrainCircuit,
    title: "Probabilistic Outputs",
    desc: "AI models generate text based on probabilities, not absolute facts. While our intelligence layer is highly tuned for career optimization, we strongly encourage users to review all generated content before using it professionally.",
  },
  {
    icon: ShieldCheck,
    title: "No Covert Training",
    desc: "We do not use your private, personally identifiable career data (names, contact info, specific proprietary project details) to train public foundational AI models.",
  },
  {
    icon: Activity,
    title: "Explainable Intelligence",
    desc: "Whenever NeuraHire suggests a career move, skill gap, or resume optimization, we strive to explain the 'why'. We do not believe in black-box directives.",
  },
  {
    icon: Cpu,
    title: "Model Independence",
    desc: "We route requests dynamically through various state-of-the-art LLMs (Large Language Models) to ensure you always get the best contextual analysis for your specific industry.",
  }
];

export default function AITransparency() {
  useEffect(() => {
    document.title = "AI Transparency | NeuraHire";
  }, []);

  return (
    <div style={{ background: "#020617", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" }}>
      
      {/* ─── HEADER ─── */}
      <header style={{ position: "relative", padding: "10rem 1.5rem 6rem", overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: "-20%", left: "50%", transform: "translateX(-50%)",
          width: "800px", height: "800px",
          background: "radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 60%)",
          pointerEvents: "none", zIndex: 0
        }} />
        
        <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", fontWeight: "600", color: "#c4b5fd", background: "rgba(139, 92, 246, 0.1)", padding: "6px 16px", borderRadius: "30px", marginBottom: "1.5rem", border: "1px solid rgba(139, 92, 246, 0.2)" }}>
              <Eye size={14} /> Radical Clarity
            </div>
            <h1 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem", letterSpacing: "-0.03em" }}>
              AI <span style={{ color: "#a78bfa" }}>Transparency</span>.
            </h1>
            <p style={{ fontSize: "1.15rem", color: "#94a3b8", maxWidth: "650px", margin: "0 auto", lineHeight: 1.6 }}>
              We believe you have a fundamental right to know exactly how artificial intelligence interacts with your career data.
            </p>
          </motion.div>
        </div>
      </header>

      {/* ─── PILLARS ─── */}
      <section style={{ padding: "4rem 1.5rem 8rem", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {TRANSPARENCY_PILLARS.map((pillar, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: EASE }}
                style={{
                  display: "flex", gap: "2rem", alignItems: "flex-start",
                  padding: "3rem", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "20px"
                }}
              >
                <div style={{ width: "56px", height: "56px", borderRadius: "14px", background: "rgba(139, 92, 246, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "1px solid rgba(139, 92, 246, 0.2)" }}>
                  <pillar.icon size={26} style={{ color: "#a78bfa" }} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.4rem", fontWeight: "600", color: "#f8fafc", marginBottom: "1rem" }}>{pillar.title}</h3>
                  <p style={{ color: "#94a3b8", lineHeight: 1.7, fontSize: "1.05rem" }}>{pillar.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
