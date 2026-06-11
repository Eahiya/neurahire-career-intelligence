import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, Lock, Server, CheckCircle2, Key, Database, Globe } from "lucide-react";
import Footer from "../components/Footer";

const EASE = [0.22, 1, 0.36, 1];

const SECURITY_FEATURES = [
  {
    icon: Lock,
    title: "End-to-End Encryption",
    desc: "All data transmitted between your device and our servers is encrypted using industry-standard TLS 1.3. Your data is also encrypted at rest using AES-256.",
  },
  {
    icon: Server,
    title: "Isolated Infrastructure",
    desc: "Our processing environments are strictly isolated. Your career data never leaves our secure perimeter and is processed in transient, memory-only environments where possible.",
  },
  {
    icon: Key,
    title: "Strict Access Controls",
    desc: "We enforce the principle of least privilege. Only essential automated systems have access to process your resumes. Human access is strictly audited and limited.",
  },
  {
    icon: Globe,
    title: "Global Compliance",
    desc: "Our infrastructure is designed to comply with major global data protection regulations, ensuring your data is handled with the highest legal standards.",
  },
  {
    icon: Database,
    title: "No Third-Party Brokers",
    desc: "We do not sell, rent, or share your career data with third-party data brokers or marketing agencies. Your career remains entirely yours.",
  },
  {
    icon: Shield,
    title: "Continuous Auditing",
    desc: "We run continuous automated security scans and partner with independent security researchers to identify and mitigate vulnerabilities before they happen.",
  }
];

export default function Security() {
  useEffect(() => {
    document.title = "Security | NeuraHire";
  }, []);

  return (
    <div style={{ background: "#020617", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" }}>
      
      {/* ─── HEADER ─── */}
      <header style={{ position: "relative", padding: "10rem 1.5rem 6rem", overflow: "hidden" }}>
        <div style={{
          position: "absolute", top: "-20%", left: "50%", transform: "translateX(-50%)",
          width: "800px", height: "800px",
          background: "radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 60%)",
          pointerEvents: "none", zIndex: 0
        }} />
        
        <div style={{ maxWidth: "900px", margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", fontWeight: "600", color: "#34d399", background: "rgba(16,185,129,0.1)", padding: "6px 16px", borderRadius: "30px", marginBottom: "1.5rem", border: "1px solid rgba(16,185,129,0.2)" }}>
              <Shield size={14} /> Enterprise-Grade Security
            </div>
            <h1 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem", letterSpacing: "-0.03em" }}>
              Your career data is <span style={{ color: "#34d399" }}>secure</span>.
            </h1>
            <p style={{ fontSize: "1.15rem", color: "#94a3b8", maxWidth: "650px", margin: "0 auto", lineHeight: 1.6 }}>
              We treat your professional information with the same rigorous security protocols used by financial institutions. No compromises.
            </p>
          </motion.div>
        </div>
      </header>

      {/* ─── SECURITY FEATURES GRID ─── */}
      <section style={{ padding: "4rem 1.5rem 8rem", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
            {SECURITY_FEATURES.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: EASE }}
                style={{
                  background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
                  borderRadius: "16px", padding: "2.5rem", transition: "all 0.3s ease"
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(16, 185, 129, 0.2)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.02)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; }}
              >
                <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "rgba(16, 185, 129, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.5rem", border: "1px solid rgba(16, 185, 129, 0.2)" }}>
                  <feature.icon size={22} style={{ color: "#34d399" }} />
                </div>
                <h3 style={{ fontSize: "1.25rem", fontWeight: "600", color: "#f8fafc", marginBottom: "1rem" }}>{feature.title}</h3>
                <p style={{ color: "#94a3b8", lineHeight: 1.6, fontSize: "0.95rem" }}>{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── INFRASTRUCTURE COMMITMENT ─── */}
      <section style={{ padding: "4rem 1.5rem 10rem" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", background: "linear-gradient(145deg, rgba(30,41,59,0.5) 0%, rgba(15,23,42,0.5) 100%)", borderRadius: "24px", padding: "4rem", border: "1px solid rgba(255,255,255,0.05)", textAlign: "center" }}>
          <Shield size={48} style={{ color: "#34d399", margin: "0 auto 1.5rem" }} />
          <h2 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "2rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1rem" }}>
            Our Security Commitment
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "1.1rem", lineHeight: 1.7, marginBottom: "2.5rem" }}>
            If you ever identify a potential vulnerability in our systems, we want to hear from you immediately. We take all reports seriously and act swiftly to protect our community.
          </p>
          <button style={{
            background: "rgba(255,255,255,0.05)", color: "#f8fafc", border: "1px solid rgba(255,255,255,0.1)",
            padding: "0.8rem 2rem", borderRadius: "30px", fontSize: "0.95rem", fontWeight: "600",
            cursor: "pointer", transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
          >
            Report an Issue
          </button>
        </div>
      </section>

      <Footer />
    </div>
  );
}
