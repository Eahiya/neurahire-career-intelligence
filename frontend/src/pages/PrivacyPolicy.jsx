import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, Eye, Database, Cookie, Lock, FileText, UserCheck, Share2, Mail, Zap } from "lucide-react";
import Footer from "../components/Footer";
import SEO from "../components/SEO";

const EASE = [0.22, 1, 0.36, 1];

const SECTIONS = [
  { id: "intro", title: "Introduction", icon: FileText },
  { id: "collection", title: "Information We Collect", icon: Database },
  { id: "ai-transparency", title: "AI & Resume Processing", icon: Eye },
  { id: "usage", title: "How We Use Data", icon: Zap },
  { id: "sharing", title: "Third-Party Services", icon: Share2 },
  { id: "security", title: "Data Security", icon: Lock },
  { id: "cookies", title: "Cookies & Analytics", icon: Cookie },
  { id: "rights", title: "Your Rights", icon: UserCheck },
  { id: "contact", title: "Contact Us", icon: Mail },
];

export default function PrivacyPolicy() {
  const [activeSection, setActiveSection] = useState("intro");

  useEffect(() => {
    const handleScroll = () => {
      const sectionElements = SECTIONS.map(s => document.getElementById(s.id));
      let current = "intro";
      
      for (const el of sectionElements) {
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 150) {
            current = el.id;
          }
        }
      }
      setActiveSection(current);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <div style={{ background: "#020617", minHeight: "100vh", color: "#e2e8f0", fontFamily: "'Inter', sans-serif" }}>
      <SEO 
        title="Privacy Policy" 
        description="Learn how NeuraHire protects your career data and ensures privacy with our AI Career Intelligence."
        keywords="Privacy Policy, NeuraHire Privacy, data protection"
      />
      {/* ─── HEADER ─── */}
      <header style={{ padding: "10rem 1.5rem 4rem", background: "linear-gradient(to bottom, rgba(30,27,75,0.4), transparent)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto", textAlign: "center" }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", fontWeight: "600", color: "#34d399", background: "rgba(16,185,129,0.1)", padding: "6px 16px", borderRadius: "30px", marginBottom: "1.5rem", border: "1px solid rgba(16,185,129,0.2)" }}>
              <Shield size={14} /> Trust & Transparency
            </div>
            <h1 style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "clamp(2.5rem, 5vw, 4rem)", fontWeight: "700", color: "#f8fafc", marginBottom: "1rem", letterSpacing: "-0.03em" }}>
              Privacy Policy
            </h1>
            <p style={{ fontSize: "1.15rem", color: "#94a3b8", maxWidth: "600px", margin: "0 auto", lineHeight: 1.6 }}>
              We believe in profound transparency. Here is exactly how we handle, process, and protect your career data.
            </p>
          </motion.div>
        </div>
      </header>

      {/* ─── CONTENT GRID ─── */}
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "4rem 1.5rem", display: "flex", gap: "4rem", alignItems: "flex-start" }}>
        
        {/* SIDEBAR NAVIGATION */}
        <aside style={{ width: "260px", flexShrink: 0, position: "sticky", top: "100px", display: "flex", flexDirection: "column", gap: "4px" }} className="privacy-sidebar">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => scrollToSection(s.id)}
              style={{
                display: "flex", alignItems: "center", gap: "12px", width: "100%", padding: "10px 16px",
                background: activeSection === s.id ? "rgba(255,255,255,0.04)" : "transparent",
                border: "none", borderRadius: "8px", textAlign: "left", cursor: "pointer",
                color: activeSection === s.id ? "#f8fafc" : "#94a3b8",
                fontWeight: activeSection === s.id ? "600" : "400",
                fontSize: "0.95rem", transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => { if (activeSection !== s.id) e.currentTarget.style.color = "#cbd5e1"; }}
              onMouseLeave={(e) => { if (activeSection !== s.id) e.currentTarget.style.color = "#94a3b8"; }}
            >
              <s.icon size={16} style={{ color: activeSection === s.id ? "#818cf8" : "#64748b" }} />
              {s.title}
            </button>
          ))}
        </aside>

        {/* MAIN CONTENT */}
        <main style={{ flex: 1, maxWidth: "700px" }} className="privacy-content">
          
          <section id="intro" style={{ marginBottom: "5rem" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>Introduction</h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              <p>Welcome to NeuraHire. Your privacy and the security of your professional data are our highest priorities.</p>
              <p>This Privacy Policy explains how we collect, use, and protect your information when you use our platform. We've written this to be clear, direct, and completely devoid of confusing legal jargon. You have a right to know exactly what happens to your data.</p>
            </div>
          </section>

          <section id="collection" style={{ marginBottom: "5rem" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>Information We Collect</h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              <p>To provide you with strategic career intelligence, we collect:</p>
              <ul style={{ paddingLeft: "1.5rem", display: "flex", flexDirection: "column", gap: "0.5rem", color: "#94a3b8" }}>
                <li><strong style={{ color: "#e2e8f0" }}>Account Information:</strong> Your name, email address, and authentication credentials.</li>
                <li><strong style={{ color: "#e2e8f0" }}>Career Data:</strong> Resumes, cover letters, and professional profiles you upload.</li>
                <li><strong style={{ color: "#e2e8f0" }}>Usage Data:</strong> How you interact with our tools, which helps us improve the user experience.</li>
              </ul>
            </div>
          </section>

          <section id="ai-transparency" style={{ marginBottom: "5rem", padding: "2rem", background: "rgba(99,102,241,0.03)", border: "1px solid rgba(99,102,241,0.15)", borderRadius: "16px" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "12px" }}>
              <Eye size={24} style={{ color: "#818cf8" }} />
              AI & Resume Processing
            </h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              <p>We believe in AI transparency. Here is exactly how our intelligence layer handles your data:</p>
              <ul style={{ paddingLeft: "1.5rem", display: "flex", flexDirection: "column", gap: "0.8rem", color: "#94a3b8" }}>
                <li><strong>Analysis, Not Storage:</strong> Resumes are analyzed by our AI models to provide real-time recommendations, skill gap analysis, and formatting improvements.</li>
                <li><strong>Probabilistic Outputs:</strong> AI outputs are probabilistic. While we strive for absolute precision, we encourage users to review all AI-generated content before sending it to an employer.</li>
                <li><strong>No Training on Your Private Data:</strong> We do not use your private, personally identifiable career data to train public baseline AI models.</li>
              </ul>
            </div>
          </section>

          <section id="usage" style={{ marginBottom: "5rem" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>How We Use Your Data</h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem" }}>
              <p>We use your data exclusively to:</p>
              <ul style={{ paddingLeft: "1.5rem", marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem", color: "#94a3b8" }}>
                <li>Deliver our core service: intelligent resume and career analysis.</li>
                <li>Maintain the security and stability of our platform.</li>
                <li>Communicate with you regarding your account, updates, and support requests.</li>
              </ul>
            </div>
          </section>

          <section id="sharing" style={{ marginBottom: "5rem" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>Third-Party Services</h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
              <p>We do not sell your personal data. Never have, never will.</p>
              <p>We share data only with strictly vetted third-party service providers required to operate our platform (e.g., secure cloud hosting providers, payment processors like Stripe). These providers are legally bound to protect your data.</p>
            </div>
          </section>

          <section id="security" style={{ marginBottom: "5rem" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>Data Security</h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem" }}>
              <p>We implement enterprise-grade security measures to protect your career data. This includes encryption in transit (TLS) and encryption at rest. While no system is 100% impenetrable, we architect our infrastructure to meet the highest security standards.</p>
            </div>
          </section>

          <section id="cookies" style={{ marginBottom: "5rem" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>Cookies & Analytics</h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem" }}>
              <p>We use essential cookies to keep you logged in and functional cookies to remember your preferences. We use minimal, privacy-respecting analytics to understand how our platform is used so we can improve the experience.</p>
            </div>
          </section>

          <section id="rights" style={{ marginBottom: "5rem" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>Your Rights</h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem" }}>
              <p>You have the absolute right to access, correct, or delete your personal data at any time. You can delete your account yourself at the bottom of your Career Profile page. This immediately deletes your account, your stored resume and every other record kept for you from our database. Payment records are kept for accounting, with your account removed from them.</p>
            </div>
          </section>

          <section id="contact" style={{ paddingBottom: "10rem" }}>
            <h2 style={{ fontSize: "1.8rem", fontWeight: "700", color: "#f8fafc", marginBottom: "1.5rem" }}>Contact Us</h2>
            <div style={{ color: "#cbd5e1", lineHeight: 1.8, fontSize: "1.05rem", padding: "2rem", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px" }}>
              <p>If you have any questions or concerns regarding this policy, our data practices, or your privacy rights, please reach out to our dedicated privacy team at:</p>
              <p style={{ marginTop: "1rem", fontWeight: "600", color: "#818cf8" }}>eahiyaazad@gmail.com</p>
            </div>
          </section>

        </main>
      </div>
      
      <Footer />
      <style>{`
        @media (max-width: 768px) {
          .privacy-sidebar { display: none !important; }
        }
      `}</style>
    </div>
  );
}
