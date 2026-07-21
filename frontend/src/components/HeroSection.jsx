import React, { useRef } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring, useMotionTemplate } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ArrowRight, Play, CheckCircle2, Target, Brain, ShieldCheck, Sparkles, Home, FileText, Layers, Link as LinkIcon, Settings } from "lucide-react";
import { triggerDevelopmentModal } from "./UnderDevelopmentModal";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const fadeUp = (delay = 0, y = 20) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE_SMOOTH },
});

// ── Radar Floor ───────────────────────────────────────────
function RadarFloor() {
  return (
    <div style={{
      position: "absolute",
      bottom: "-15%",
      left: "50%",
      transform: "translateX(-50%) rotateX(75deg)",
      width: "1200px",
      height: "1200px",
      pointerEvents: "none",
      zIndex: 0,
      opacity: 0.6
    }}>
      <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="15" stroke="rgba(99, 102, 241, 0.3)" strokeWidth="0.2" />
        <circle cx="50" cy="50" r="30" stroke="rgba(99, 102, 241, 0.2)" strokeWidth="0.2" />
        <circle cx="50" cy="50" r="45" stroke="rgba(99, 102, 241, 0.1)" strokeWidth="0.2" />
        {/* Glow point */}
        <circle cx="20" cy="50" r="1" fill="#818cf8" style={{ filter: "drop-shadow(0 0 4px #818cf8)" }} />
        <circle cx="75" cy="25" r="1.5" fill="#a5b4fc" style={{ filter: "drop-shadow(0 0 4px #a5b4fc)" }} />
      </svg>
      {/* Central glow */}
      <div style={{
        position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        width: "600px", height: "600px",
        background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 60%)",
        filter: "blur(20px)"
      }} />
    </div>
  );
}

// ── Connective SVG Lines ──────────────────────────────────
function ConnectiveLines() {
  return (
    <svg style={{
      position: "absolute", top: 0, left: 0, width: "100%", height: "100%",
      pointerEvents: "none", zIndex: 5, overflow: "visible"
    }}>
      <defs>
        <linearGradient id="line-glow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(129, 140, 248, 0)" />
          <stop offset="50%" stopColor="rgba(129, 140, 248, 0.8)" />
          <stop offset="100%" stopColor="rgba(129, 140, 248, 0)" />
        </linearGradient>
      </defs>
      
      {/* Left to Recruiter View */}
      <path d="M -100 150 Q -50 150 0 200" fill="none" stroke="url(#line-glow)" strokeWidth="1.5" strokeDasharray="4 4" style={{ filter: "drop-shadow(0 0 4px rgba(129,140,248,0.5))" }} />
      {/* Right to Career AI */}
      <path d="M 600 200 Q 650 200 680 180" fill="none" stroke="url(#line-glow)" strokeWidth="1.5" strokeDasharray="4 4" style={{ filter: "drop-shadow(0 0 4px rgba(129,140,248,0.5))" }} />
    </svg>
  );
}

// ── Floating Insight Cards ────────────────────────────────
function RecruiterViewCard() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8, duration: 0.8 }}
      style={{ position: "absolute", top: "12%", left: "-28%", zIndex: 20 }}
    >
      <motion.div
        animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
        style={{
          background: "rgba(15, 23, 42, 0.8)", backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px",
          padding: "1.2rem", width: "240px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.5)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "0.8rem" }}>
          <Target size={14} color="#10b981" />
          <span style={{ fontSize: "0.65rem", fontWeight: "700", color: "#10b981", letterSpacing: "0.1em" }}>RECRUITER VIEW</span>
        </div>
        <p style={{ fontSize: "0.85rem", color: "#e2e8f0", lineHeight: 1.5, margin: 0 }}>
          Strong product leadership signals for Series B companies.
        </p>
      </motion.div>
    </motion.div>
  );
}

function CareerAICard() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.0, duration: 0.8 }}
      style={{ position: "absolute", top: "15%", right: "-25%", zIndex: 20 }}
    >
      <motion.div
        animate={{ y: [0, -12, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
        style={{
          background: "rgba(15, 23, 42, 0.8)", backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px",
          padding: "1.2rem", width: "220px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.5)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "0.8rem" }}>
          <Brain size={14} color="#818cf8" />
          <span style={{ fontSize: "0.65rem", fontWeight: "700", color: "#818cf8", letterSpacing: "0.1em" }}>CAREER AI</span>
        </div>
        <p style={{ fontSize: "0.8rem", color: "#cbd5e1", lineHeight: 1.4, margin: "0 0 1rem 0" }}>
          High career trajectory probability
        </p>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <span style={{ fontSize: "2rem", fontWeight: "700", color: "#fff", lineHeight: 1 }}>92%</span>
          <svg width="60" height="24" viewBox="0 0 60 24" fill="none">
            <path d="M0 20 L15 10 L30 15 L45 5 L60 8" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ATSSignalCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 0.8 }}
      style={{ position: "absolute", bottom: "25%", right: "-30%", zIndex: 20 }}
    >
      <motion.div
        animate={{ y: [0, -8, 0] }} transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
        style={{
          background: "rgba(15, 23, 42, 0.8)", backdropFilter: "blur(12px)",
          border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px",
          padding: "1.2rem", width: "220px",
          boxShadow: "0 20px 40px rgba(0,0,0,0.5)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "0.8rem" }}>
          <ShieldCheck size={14} color="#f59e0b" />
          <span style={{ fontSize: "0.65rem", fontWeight: "700", color: "#f59e0b", letterSpacing: "0.1em" }}>ATS SIGNAL</span>
        </div>
        <p style={{ fontSize: "0.8rem", color: "#e2e8f0", lineHeight: 1.5, margin: 0 }}>
          Resume passes 94% of Fortune 500 ATS filters
        </p>
      </motion.div>
    </motion.div>
  );
}

function AnalyzingBar() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.8 }}
      style={{ position: "absolute", bottom: "-5%", left: "10%", width: "80%", zIndex: 30 }}
    >
      <motion.div
        animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: "rgba(30, 27, 75, 0.8)", backdropFilter: "blur(12px)",
          border: "1px solid rgba(99,102,241,0.3)", borderRadius: "999px",
          padding: "0.8rem 1.5rem", width: "100%",
          boxShadow: "0 12px 30px rgba(0,0,0,0.4), 0 0 20px rgba(99,102,241,0.2)",
          display: "flex", alignItems: "center", justifyContent: "space-between"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Sparkles size={16} color="#818cf8" />
          <span style={{ fontSize: "0.85rem", color: "#e2e8f0" }}>AI is analyzing impact, clarity & alignment...</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Analyzing</span>
          <div style={{ width: "14px", height: "14px", border: "2px solid rgba(129,140,248,0.2)", borderTopColor: "#818cf8", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
        </div>
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </motion.div>
    </motion.div>
  );
}

// ── 3D UI Container ───────────────────────────────────────
function Scene3D() {
  return (
    <div style={{ position: "relative", width: "600px", height: "650px", transformStyle: "preserve-3d" }}>
      
      {/* Container Frame */}
      <div style={{
        position: "absolute", inset: 0,
        background: "rgba(15, 23, 42, 0.6)", backdropFilter: "blur(12px)",
        border: "1px solid rgba(255,255,255,0.08)", borderRadius: "20px",
        boxShadow: "-30px 40px 80px rgba(0,0,0,0.8), inset 1px 1px 0 rgba(255,255,255,0.1)",
        display: "flex", overflow: "hidden", zIndex: 10
      }}>
        {/* Sidebar */}
        <div style={{ width: "56px", borderRight: "1px solid rgba(255,255,255,0.05)", display: "flex", flexDirection: "column", alignItems: "center", padding: "1.5rem 0", gap: "1.5rem", background: "rgba(0,0,0,0.2)" }}>
          <motion.div whileHover={{ scale: 1.2 }} style={{ cursor: "pointer" }}><Home size={18} color="#64748b" /></motion.div>
          <motion.div whileHover={{ scale: 1.2 }} style={{ cursor: "pointer" }}><FileText size={18} color="#818cf8" /></motion.div>
          <motion.div whileHover={{ scale: 1.2 }} style={{ cursor: "pointer" }}><Layers size={18} color="#64748b" /></motion.div>
          <motion.div whileHover={{ scale: 1.2 }} style={{ cursor: "pointer" }}><Target size={18} color="#64748b" /></motion.div>
          <motion.div whileHover={{ scale: 1.2 }} style={{ cursor: "pointer" }}><LinkIcon size={18} color="#64748b" /></motion.div>
          <div style={{ flex: 1 }} />
          <motion.div whileHover={{ scale: 1.2 }} style={{ cursor: "pointer" }}><Settings size={18} color="#64748b" /></motion.div>
        </div>
        
        {/* Main Content Area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {/* Top Bar */}
          <div style={{ height: "40px", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", padding: "0 1rem", gap: "1rem" }}>
            <div style={{ display: "flex", gap: "6px" }}>
              <span style={{ fontSize: "0.7rem", color: "#94a3b8" }}>&lt; &gt;</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.03)", padding: "4px 12px", borderRadius: "6px", fontSize: "0.75rem", color: "#cbd5e1", cursor: "pointer", transition: "background 0.2s" }} className="hover-highlight">
              Resume Studio V3
              <div style={{ display: "flex", alignItems: "center", gap: "4px", marginLeft: "12px" }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 6px #10b981" }} />
                <span style={{ color: "#10b981", fontSize: "0.65rem" }}>Live</span>
              </div>
            </div>
          </div>
          
          {/* Inner Document */}
          <div style={{ flex: 1, padding: "1.5rem", background: "#0f172a" }}>
            <div style={{ background: "#f8fafc", width: "100%", height: "100%", borderRadius: "12px", padding: "3rem", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", overflow: "hidden", cursor: "text" }}>
              {/* Fake Resume Content */}
              <h2 style={{ margin: "0 0 0.5rem 0", fontSize: "1.8rem", color: "#0f172a", fontFamily: "Georgia, serif" }}>Alexandra Chen</h2>
              <p style={{ margin: "0 0 1.5rem 0", color: "#475569", fontSize: "0.95rem", fontWeight: "600", fontStyle: "italic", fontFamily: "Georgia, serif" }}>Senior Product Manager</p>
              
              <div style={{ display: "flex", gap: "12px", fontSize: "0.7rem", color: "#64748b", marginBottom: "2rem" }}>
                <span>📍 San Francisco, CA</span>
                <span>✉️ alex@domain.com</span>
                <span>🔗 linkedin.com/in/alexchen</span>
              </div>
              
              <h3 style={{ fontSize: "0.65rem", fontWeight: "700", color: "#334155", letterSpacing: "0.1em", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.4rem", marginBottom: "1rem" }}>PROFESSIONAL EXPERIENCE</h3>
              
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ fontWeight: "700", color: "#1e293b", fontSize: "0.85rem", fontFamily: "Georgia, serif" }}>Senior Product Manager</span>
                <span style={{ fontSize: "0.7rem", color: "#64748b" }}>2022 – Present</span>
              </div>
              <p style={{ margin: "0 0 0.8rem 0", fontSize: "0.8rem", color: "#475569" }}>Stripe</p>
              
              <ul style={{ paddingLeft: "1.2rem", margin: "0 0 1.5rem 0", fontSize: "0.75rem", color: "#475569", lineHeight: 1.6 }}>
                <li>Led growth initiatives that improved activation by 27%</li>
                <li>Shipped 3 major products impacting $50M+ ARR</li>
                <li>Partnered across eng, design, and data to drive execution</li>
              </ul>
              
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4rem" }}>
                <span style={{ fontWeight: "700", color: "#1e293b", fontSize: "0.85rem", fontFamily: "Georgia, serif" }}>Product Manager</span>
                <span style={{ fontSize: "0.7rem", color: "#64748b" }}>2020 – 2022</span>
              </div>
              <p style={{ margin: "0 0 0.8rem 0", fontSize: "0.8rem", color: "#475569" }}>Figma</p>
              
              <ul style={{ paddingLeft: "1.2rem", margin: "0 0 1.5rem 0", fontSize: "0.75rem", color: "#475569", lineHeight: 1.6 }}>
                <li>Owned core collaboration workflows used by 4M+ users</li>
                <li>Increased user retention by 32% through product iterations</li>
                <li>Built analytics dashboards adopted across the company</li>
              </ul>
              
              <h3 style={{ fontSize: "0.65rem", fontWeight: "700", color: "#334155", letterSpacing: "0.1em", borderBottom: "1px solid #e2e8f0", paddingBottom: "0.4rem", marginBottom: "1rem" }}>SKILLS</h3>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {["Product Strategy", "Analytics", "AI/ML", "GTM", "Leadership", "A/B Testing"].map(s => (
                  <motion.span 
                    key={s} 
                    whileHover={{ scale: 1.05, background: "#cbd5e1" }}
                    style={{ background: "#e2e8f0", color: "#475569", padding: "4px 8px", borderRadius: "4px", fontSize: "0.65rem", cursor: "pointer" }}
                  >
                    {s}
                  </motion.span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="nh-hero-floating"><ConnectiveLines /></div>
      <div className="nh-hero-floating"><RecruiterViewCard /></div>
      <div className="nh-hero-floating"><CareerAICard /></div>
      <div className="nh-hero-floating"><ATSSignalCard /></div>
      <div className="nh-hero-floating"><AnalyzingBar /></div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────
export default function HeroSection() {
  const containerRef = useRef(null);
  const { user } = useAuth();

  // Mouse tracking for interactive 3D tilt
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { damping: 40, stiffness: 100, mass: 1.5 });
  const smoothY = useSpring(mouseY, { damping: 40, stiffness: 100, mass: 1.5 });

  // Add the base rotation (X: 6, Y: -16) directly into the transform mapping to prevent 3D stretching/skew
  const tiltX = useTransform(smoothY, [-0.5, 0.5], [6 + 8, 6 - 8]); 
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-16 - 10, -16 + 10]); 

  const transformTemplate = useMotionTemplate`rotateX(${tiltX}deg) rotateY(${tiltY}deg) rotateZ(2deg)`;

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      id="hero-content"
      className="nh-hero-section"
    >
      <div className="nh-hero-container" style={{
        width: "100%", maxWidth: "1400px", margin: "-6rem auto 0", // Shifted upwards
        display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: "4rem", position: "relative", zIndex: 10
      }}>
        
        {/* ── Left Column: Narrative ── */}
        <div className="nh-hero-left" style={{ 
          flex: "0 1 540px", // slightly narrower
          zIndex: 20,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          textAlign: "left"
        }}>
          {/* Eyebrow */}
          <motion.div {...fadeUp(0.1, 20)} style={{ marginBottom: "1.2rem" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "0.4rem",
              padding: "0.35rem 1rem",
              background: "rgba(99, 102, 241, 0.08)",
              border: "1px solid rgba(99, 102, 241, 0.2)",
              borderRadius: "999px",
              fontSize: "0.6rem", fontWeight: "700",
              color: "#818cf8", letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}>
              <Sparkles size={12} />
              AI-Career Intelligence System
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            {...fadeUp(0.2, 30)}
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "clamp(2rem, 3.5vw, 3.25rem)",
              fontWeight: "700",
              lineHeight: 1.1,
              letterSpacing: "-0.04em",
              color: "#ffffff",
              margin: "0 0 1.2rem 0",
            }}
          >
            Master your<br/>
            career with <span style={{
              background: "linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>unified<br/>intelligence.</span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            {...fadeUp(0.3, 30)}
            style={{
              fontSize: "1rem", // Reduced size
              lineHeight: 1.6,
              color: "#94a3b8",
              margin: "0 0 2rem 0",
              maxWidth: "460px",
            }}
          >
            NeuraHire understands your ambitions, simulates how top recruiters think, and builds a persistent intelligence layer that grows with your career.
          </motion.p>

          {/* CTAs */}
          <motion.div className="nh-hero-ctas" {...fadeUp(0.4, 30)}>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to={user ? "/resume-studio" : "/register"}
                onClick={(e) => {
                  if (user) {
                    e.preventDefault();
                    triggerDevelopmentModal();
                  }
                }}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "0.6rem",
                  padding: "0.9rem 1.8rem",
                  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                  color: "#ffffff",
                  fontWeight: "600", fontSize: "0.95rem",
                  borderRadius: "12px",
                  textDecoration: "none",
                  boxShadow: "0 8px 24px rgba(99,102,241,0.3)",
                  transition: "all 0.2s ease",
                }}
                className="nh7-cta-primary"
              >
                {user ? "Enter Resume Studio" : "Get Started Free"}
                <ArrowRight size={18} />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to={user ? "/ai-interview" : "/register"}
                style={{
                  display: "inline-flex", alignItems: "center", gap: "0.8rem",
                  padding: "1rem 1.5rem",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#e2e8f0",
                  fontWeight: "600", fontSize: "0.95rem",
                  borderRadius: "12px",
                  textDecoration: "none",
                  transition: "all 0.2s ease",
                }}
                className="nh7-cta-ghost"
              >
                <Play size={16} color="#94a3b8" />
                {user ? "Take Interview" : "See How it Works"}
              </Link>
            </motion.div>
          </motion.div>

          {/* Mobile-only feature highlights (fills the space where the desktop preview sits) */}
          <motion.div className="nh-hero-mobile-features" {...fadeUp(0.55, 30)}>
            {[
              { icon: <Target size={18} />, title: "ATS Score", sub: "Beat resume filters" },
              { icon: <Sparkles size={18} />, title: "AI Interviews", sub: "Live mock sessions" },
              { icon: <Layers size={18} />, title: "Skill Roadmap", sub: "Close your gaps" },
              { icon: <ShieldCheck size={18} />, title: "Recruiter POV", sub: "See how they read you" },
            ].map((f, i) => (
              <div key={i} className="nh-hf-card">
                <div className="nh-hf-icon">{f.icon}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="nh-hf-title">{f.title}</div>
                  <div className="nh-hf-sub">{f.sub}</div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── Right Column: 3D Scene ── */}
        <div className="nh-hero-3d" style={{ flex: "1", display: "flex", justifyContent: "flex-end", perspective: "1600px", zIndex: 10 }}>
          {/* Base offset container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, x: -80, y: -20 }}
            animate={{ opacity: 1, scale: 0.85, x: -120, y: -20 }}
            transition={{ duration: 1.5, delay: 0.2, ease: EASE_SMOOTH }}
            style={{ position: "relative" }}
          >
            {/* Interactive Tilt Container */}
            <motion.div
              style={{
                transform: transformTemplate,
                transformStyle: "preserve-3d"
              }}
            >
              <RadarFloor />
              <Scene3D />
            </motion.div>
          </motion.div>
        </div>
      </div>

      <style>{`
        /* ── Base Styles ── */
        .nh-hero-section {
          position: relative;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: transparent;
          padding: 8rem 2rem 4rem;
        }

        .nh-hero-ctas {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2.5rem;
          width: 100%;
        }

        .nh-hero-mobile-features { display: none; }

        /* ── Hero Mobile Optimizations ── */
        @media (max-width: 900px) {
          .nh-hero-section {
            min-height: 100vh;
            min-height: 100dvh; /* fill the mobile viewport so content can center */
            padding: 5rem 1.25rem 3rem; /* navbar clearance; content centers vertically */
          }
          .nh-hero-container {
            flex-direction: column;
            margin-top: 0 !important; /* Removed negative margin to restore top space */
            text-align: left !important;
            align-items: flex-start !important;
          }
          .nh-hero-left {
            align-items: flex-start !important;
            text-align: left !important;
            flex: 1 1 auto !important;
          }
          .nh-hero-3d {
            display: none !important;
          }
          /* Both CTAs side by side, sharing the row equally */
          .nh-hero-ctas {
            flex-direction: row;
            align-items: stretch;
            gap: 0.7rem;
            width: 100%;
            margin-bottom: 1.75rem;
          }
          .nh-hero-ctas > div {
            flex: 1;
            min-width: 0;
          }
          .nh-hero-ctas a {
            width: 100%;
            min-width: 0;
            justify-content: center;
            white-space: nowrap;
            padding: 0.85rem 0.6rem !important;
            font-size: 0.85rem !important;
            gap: 0.4rem !important;
          }
          .nh-hero-mobile-features {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 0.7rem;
            width: 100%;
            max-width: 420px;
          }
          .nh-hf-card {
            display: flex;
            align-items: center;
            gap: 0.6rem;
            background: rgba(255, 255, 255, 0.03);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 14px;
            padding: 0.7rem 0.75rem;
          }
          .nh-hf-icon {
            width: 34px;
            height: 34px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 10px;
            background: rgba(99, 102, 241, 0.12);
            color: #818cf8;
          }
          .nh-hf-title {
            font-size: 0.82rem;
            font-weight: 700;
            color: #f1f5f9;
            line-height: 1.2;
          }
          .nh-hf-sub {
            font-size: 0.68rem;
            color: #94a3b8;
            line-height: 1.2;
            margin-top: 1px;
          }
          /* Align the social proof block and stack it */
          .nh-hero-social {
            flex-direction: row !important;
            gap: 0.8rem !important;
            justify-content: flex-start !important;
            align-items: center !important;
          }
          .nh-hero-social-text {
            align-items: flex-start !important;
            text-align: left !important;
          }
          
          /* Hide the floating elements that overlap text */
          .nh-hero-floating {
            display: none !important;
          }
          /* Keep the base 3D scene but scale it down and counter the framer-motion x:-120 */
          .nh-hero-3d {
            transform: scale(0.65) translateY(-20px);
            width: 100%;
            justify-content: center !important;
            margin-bottom: -220px;
            margin-left: 80px; /* Counteracts the Framer motion x offset to visually center */
          }
        }
      `}</style>
    </section>
  );
}
