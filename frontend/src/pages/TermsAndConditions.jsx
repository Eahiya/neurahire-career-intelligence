// src/pages/TermsAndConditions.jsx
// ============================================================================
// ✅ NeuraHire — Terms & Conditions (Ultra Premium Glassmorphic Edition)
// ============================================================================

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, 
  ShieldCheck, 
  Activity, 
  AlertTriangle, 
  FileText, 
  UserCheck, 
  Lock, 
  Briefcase, 
  Scale, 
  UserX, 
  Mail, 
  ChevronDown, 
  Clock 
} from "lucide-react";
import { termsContent } from "../data/termsContent";
import Footer from "../components/Footer";
import SEO from "../components/SEO";

const IconMap = {
  ShieldCheck: ShieldCheck,
  Activity: Activity,
  AlertTriangle: AlertTriangle,
  FileText: FileText,
  UserCheck: UserCheck,
  Lock: Lock,
  Briefcase: Briefcase,
  Scale: Scale,
  UserX: UserX,
  Mail: Mail
};

export default function TermsAndConditions() {
  const [expandedSection, setExpandedSection] = useState("acceptance");
  const [activeNav, setActiveNav] = useState("acceptance");
  const updatedDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

  const sectionRefs = useRef({});

  // 1. Active section scroll indicator
  useEffect(() => {
    const handleScroll = () => {
      // Check active section via scroll position
      let currentActive = "acceptance";
      for (const section of termsContent) {
        const el = sectionRefs.current[section.id];
        if (el) {
          const rect = el.getBoundingClientRect();
          // Mark active if top of section is near browser middle viewport
          if (rect.top <= 200) {
            currentActive = section.id;
          }
        }
      }
      setActiveNav(currentActive);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSmoothScroll = (id) => {
    setExpandedSection(id);
    const element = sectionRefs.current[id];
    if (element) {
      const topOffset = element.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({
        top: topOffset,
        behavior: "smooth"
      });
    }
  };

  return (
    <div style={{ background: "#09090b", color: "#e4e4e7", minHeight: "100vh", position: "relative", overflow: "hidden", fontFamily: "'Inter', sans-serif", paddingTop: "80px" }}>
      <SEO 
        title="Terms and Conditions" 
        description="Read the NeuraHire Terms and Conditions governing the use of our AI Career Intelligence platform."
        keywords="Terms of Service, NeuraHire Terms, Career Intelligence terms"
      />
      {/* Floating neon ambient lights */}
      <div style={{ position: "absolute", top: "10%", left: "20%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 80%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "absolute", bottom: "10%", right: "15%", width: "450px", height: "450px", background: "radial-gradient(circle, rgba(6,182,212,0.04) 0%, transparent 80%)", pointerEvents: "none", zIndex: 0 }} />

      <div style={{ maxWidth: "1280px", margin: "0 auto", position: "relative", zIndex: 1, padding: "0 24px 100px" }}>
        
        {/* ================= HERO TITLE PANEL (Phase 3) ================= */}
        <header style={{ textAlign: "center", marginBottom: "4rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc", fontSize: "11px", fontWeight: "700", textTransform: "uppercase", padding: "6px 14px", borderRadius: "999px", letterSpacing: "0.06em", marginBottom: "1.5rem" }}>
            <Shield size={12} color="#818cf8" />
            Verified Policy
          </div>
          
          <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 3.8rem)", fontWeight: "800", letterSpacing: "-0.04em", lineHeight: "1.1", margin: "0 0 1rem 0", background: "linear-gradient(135deg, #fff 30%, #a5b4fc 70%, #818cf8 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Terms & Conditions
          </h1>
          
          <p style={{ color: "#a1a1aa", fontSize: "1.1rem", lineHeight: "1.6", maxWidth: "600px", margin: "0 auto 1.5rem auto" }}>
            Guidelines and policies governing the use of NeuraHire Career Intelligence.
          </p>

          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1.5rem", fontSize: "0.85rem", color: "#71717a" }}>
            <span>Last Updated: <strong>{updatedDate}</strong></span>
            <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <Clock size={14} />
              ~4 min read
            </span>
          </div>
        </header>

        {/* ================= TWO-COLUMN CONTENT GRID ================= */}
        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: "3rem", alignItems: "start" }} className="terms-grid">
          
          {/* ================= STICKY SIDE NAVIGATION (Phase 4) ================= */}
          <aside style={{ position: "sticky", top: "100px", display: "flex", flexDirection: "column", gap: "0.5rem" }} className="terms-sidebar">
            <h4 style={{ fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.08em", color: "#71717a", marginBottom: "0.8rem", paddingLeft: "10px" }}>
              Sections Navigation
            </h4>
            {termsContent.map(sec => {
              const isActive = activeNav === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => handleSmoothScroll(sec.id)}
                  style={{
                    textAlign: "left",
                    padding: "0.75rem 1rem",
                    borderRadius: "12px",
                    border: "none",
                    background: isActive ? "rgba(99,102,241,0.08)" : "transparent",
                    color: isActive ? "#a5b4fc" : "#71717a",
                    fontWeight: isActive ? "700" : "500",
                    fontSize: "0.88rem",
                    cursor: "pointer",
                    transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                    borderLeft: isActive ? "2px solid #6366f1" : "2px solid transparent",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px"
                  }}
                >
                  <span style={{ fontSize: "1rem" }}>●</span>
                  {sec.title}
                </button>
              );
            })}
          </aside>

          {/* ================= COMPACT GLASS ACCORDION LIST ================= */}
          <main style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {termsContent.map(sec => {
              const Icon = IconMap[sec.icon] || ShieldCheck;
              const isExpanded = expandedSection === sec.id;

              return (
                <div
                  key={sec.id}
                  ref={el => sectionRefs.current[sec.id] = el}
                  style={{
                    background: "rgba(17, 17, 24, 0.65)",
                    border: isExpanded ? "1px solid rgba(99, 102, 241, 0.35)" : "1px solid rgba(255,255,255,0.06)",
                    borderRadius: "24px",
                    padding: "1.5rem",
                    backdropFilter: "blur(16px)",
                    boxShadow: isExpanded ? "0 10px 30px rgba(99,102,241,0.05)" : "0 10px 30px rgba(0,0,0,0.15)",
                    transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                    cursor: "pointer"
                  }}
                  onClick={() => setExpandedSection(isExpanded ? null : sec.id)}
                >
                  
                  {/* Collapsible Section Header Trigger */}
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{
                      width: "44px",
                      height: "44px",
                      borderRadius: "12px",
                      background: isExpanded ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.02)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: isExpanded ? "#a5b4fc" : "#71717a",
                      border: "1px solid rgba(255,255,255,0.06)",
                      transition: "all 0.3s"
                    }}>
                      <Icon size={20} />
                    </div>

                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#fff", margin: 0 }}>
                        {sec.title}
                      </h3>
                      <p style={{ margin: "0.2rem 0 0 0", fontSize: "0.8rem", color: "#71717a" }}>
                        {sec.subtitle}
                      </p>
                    </div>

                    <motion.div
                      animate={{ rotate: isExpanded ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      style={{ color: "#71717a", padding: "4px" }}
                    >
                      <ChevronDown size={18} />
                    </motion.div>
                  </div>

                  {/* Collapsible Content Section Panel */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0, marginTop: 0 }}
                        animate={{ height: "auto", opacity: 1, marginTop: "1rem" }}
                        exit={{ height: 0, opacity: 0, marginTop: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        style={{ overflow: "hidden" }}
                      >
                        <div style={{
                          padding: "1rem 0 0 0",
                          borderTop: "1px solid rgba(255,255,255,0.05)",
                          fontSize: "0.92rem",
                          lineHeight: "1.75",
                          color: "#a1a1aa",
                          textAlign: "justify"
                        }}>
                          {sec.content}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                </div>
              );
            })}
          </main>

        </div>

      </div>

      <style>{`
        @media (max-width: 900px) {
          .terms-grid {
            grid-template-columns: 1fr !important;
            gap: 2rem !important;
          }
          .terms-sidebar {
            display: none !important;
          }
        }
      `}</style>
      <Footer />
    </div>
  );
}
