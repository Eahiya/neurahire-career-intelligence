// ============================================
// ForgotPassword.jsx — Premium v3.0 — Animated Edition
// Split-panel: vibrant brand left, glass form right
// ============================================
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, Mail, Sparkles, Lock } from "lucide-react";
import logo from "../assets/neurahire-logo.png";
import SEO from "../components/SEO";
import { forgotPassword } from "../utils/apiEngineV2.js";

const BRAND_FEATURES = [
  "ATS compatibility scoring matrix",
  "AI-driven semantic skill gap analysis",
  "Real-time recruiter POV simulation",
  "Smart critical action plan generation",
];

// Floating particles for right panel
const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  size: Math.random() * 4 + 2,
  x: Math.random() * 100,
  y: Math.random() * 100,
  duration: Math.random() * 12 + 8,
  delay: Math.random() * 5,
}));

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0.1, duration: 0.65 } },
};

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    setError("");
    setLoading(true);

    const data = await forgotPassword(email);
    setLoading(false);

    if (data.error) {
      setError(data.error);
    } else {
      setSuccess(true);
    }
  };

  return (
    <div className="nh-auth">
      <SEO title="Forgot Password" description="Reset your NeuraHire password." />

      {/* ─── LEFT BRAND PANEL ─── */}
      <div className="nh-auth__brand">
        <div className="nh-orb nh-orb--1" />
        <div className="nh-orb nh-orb--2" />
        <div className="nh-orb nh-orb--3" />
        <div className="nh-orb nh-orb--4" />

        <div className="nh-auth__brand-inner">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="nh-auth__brand-logo"
          >
            <img src={logo} alt="NeuraHire" width="40" height="40" style={{ objectFit: "contain", display: "block", filter: "drop-shadow(0 0 10px rgba(99,102,241,0.5))" }} />
            <span className="nh-logo-text">NeuraHire</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="nh-auth__brand-headline"
          >
            Your resume,<br />optimized for<br />
            <span className="nh-auth__brand-accent">every opportunity</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="nh-auth__brand-sub"
          >
            Accelerate your interview pipeline with AI-driven Career Intelligence.
          </motion.p>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="nh-auth__brand-features"
          >
            {BRAND_FEATURES.map((f, i) => (
              <motion.li
                key={f}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.45 + i * 0.1, type: "spring", bounce: 0.2 }}
              >
                <CheckCircle2 size={15} className="nh-feat-icon" />
                <span>{f}</span>
              </motion.li>
            ))}
          </motion.ul>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="nh-brand-badge"
          >
            <Sparkles size={13} />
            <span>Powered by Advanced AI</span>
          </motion.div>
        </div>
      </div>

      {/* ─── RIGHT FORM PANEL ─── */}
      <div className="nh-auth__form-panel">
        {/* Animated background */}
        <div className="nh-form-bg">
          <div className="nh-form-bg__gradient" />
          <div className="nh-form-bg__grid" />
          {mounted && PARTICLES.map((p) => (
            <motion.div
              key={p.id}
              className="nh-particle"
              style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
              animate={{ y: [0, -28, 0], opacity: [0.12, 0.45, 0.12] }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
          <div className="nh-form-bg__glow nh-form-bg__glow--1" />
          <div className="nh-form-bg__glow nh-form-bg__glow--2" />
        </div>

        <div className="nh-auth__form-box">
          <motion.div variants={staggerContainer} initial="hidden" animate="show" className="nh-auth__form-content">

            <AnimatePresence mode="wait">
              {success ? (
                /* ── Success State ── */
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.92, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  className="nh-success-panel"
                >
                  <motion.div
                    className="nh-success-icon"
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", bounce: 0.4, delay: 0.15 }}
                  >
                    <Mail size={32} />
                  </motion.div>
                  <motion.h2
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="nh-success-title"
                  >
                    Check your inbox
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.45 }}
                    className="nh-success-body"
                  >
                    We've sent a password reset link to<br />
                    <strong style={{ color: "#a5b4fc" }}>{email}</strong>
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    style={{ marginTop: "1.75rem", textAlign: "center" }}
                  >
                    <Link to="/login" className="nh-auth__switch-link">
                      ← Back to Sign In
                    </Link>
                  </motion.div>
                </motion.div>
              ) : (
                /* ── Form State ── */
                <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <motion.div variants={fadeUp} className="nh-auth__form-header">
                    <h1 className="nh-auth__form-title">Reset Password</h1>
                    <p className="nh-auth__form-sub">
                      Enter your email and we'll send you a link to reset your password.
                    </p>
                  </motion.div>

                  <motion.form
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                    className="nh-auth__form"
                    onSubmit={onSubmit}
                    noValidate
                  >
                    <motion.div variants={fadeUp} className="nh-auth__field">
                      <label className="ds-label" htmlFor="forgot-email">Email address</label>
                      <div className="nh-input-wrapper">
                        <input
                          id="forgot-email"
                          type="email"
                          className="ds-input"
                          placeholder="name@domain.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                        <div className="nh-input-glow" />
                      </div>
                    </motion.div>

                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, height: 0, scale: 0.95 }}
                          animate={{ opacity: 1, height: "auto", scale: 1 }}
                          exit={{ opacity: 0, height: 0 }}
                          className="nh-auth__error-wrapper"
                        >
                          <div className="nh-auth__error">{error}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <motion.div variants={fadeUp}>
                      <motion.button
                        type="submit"
                        className="nh-auth__submit"
                        disabled={loading}
                        whileHover={!loading ? { scale: 1.02, y: -2 } : {}}
                        whileTap={!loading ? { scale: 0.98 } : {}}
                      >
                        {loading ? (
                          <div className="ds-btn-shimmer"><span className="ds-spinner" /></div>
                        ) : (
                          <>Send Reset Link <ArrowRight size={16} /></>
                        )}
                      </motion.button>
                    </motion.div>
                  </motion.form>

                  <motion.div
                    variants={fadeUp}
                    style={{ marginTop: "1.75rem", textAlign: "center", fontSize: "0.85rem", color: "var(--nh-text-muted)" }}
                  >
                    Remember your password?{" "}
                    <Link to="/login" className="nh-auth__switch-link">Log in</Link>
                  </motion.div>

                  <motion.div variants={fadeUp} className="nh-auth__trust">
                    <Lock size={12} />
                    <span>Your data is safe and encrypted</span>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .nh-auth {
          --nh-primary: var(--indigo-500);
          --nh-primary-hover: var(--indigo-600);
          --nh-bg: #0b0b0f;
          --nh-surface: rgba(255,255,255,0.04);
          --nh-border: rgba(255,255,255,0.1);
          --nh-text-main: #f1f1f5;
          --nh-text-muted: #9494a8;

          display: flex;
          min-height: 100vh;
          width: 100vw;
          font-family: 'Inter', system-ui, sans-serif;
          overflow: hidden;
        }

        /* ── LEFT BRAND PANEL ── */
        .nh-auth__brand {
          position: relative;
          flex: 1.15;
          overflow: hidden;
          background: linear-gradient(145deg, #0e0e1a 0%, #141430 45%, #1a1640 100%);
          border-right: 1px solid rgb(var(--indigo-500-rgb) / 0.15);
          padding: 4rem;
          display: flex;
          align-items: center;
        }

        .nh-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(20px);
          animation: pulse-orb 18s ease-in-out infinite alternate;
          pointer-events: none;
        }
        .nh-orb--1 {
          width: 550px; height: 550px;
          background: radial-gradient(circle, rgb(var(--indigo-500-rgb) / 0.28) 0%, transparent 65%);
          top: -12%; left: -10%;
        }
        .nh-orb--2 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgb(var(--violet-500-rgb) / 0.22) 0%, transparent 65%);
          top: 35%; right: -15%; left: auto;
          animation-delay: -6s;
        }
        .nh-orb--3 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgb(var(--emerald-500-rgb) / 0.15) 0%, transparent 65%);
          bottom: -15%; left: 15%; top: auto;
          animation-delay: -12s;
        }
        .nh-orb--4 {
          width: 300px; height: 300px;
          background: radial-gradient(circle, rgb(var(--pink-500-rgb) / 0.12) 0%, transparent 65%);
          top: 60%; left: 40%;
          animation-delay: -9s;
        }
        @keyframes pulse-orb {
          0%   { transform: scale(1) translate(0, 0); opacity: 0.75; }
          50%  { transform: scale(1.18) translate(5%, 4%); opacity: 1; }
          100% { transform: scale(0.9) translate(-4%, -5%); opacity: 0.7; }
        }

        .nh-auth__brand-inner {
          position: relative;
          z-index: 2;
          max-width: 460px;
        }

        /* Logo */
        .nh-auth__brand-logo {
          display: flex;
          align-items: center;
          gap: 0.85rem;
          margin-bottom: 3.5rem;
        }
        .nh-logo-text {
          font-size: 1.85rem;
          font-weight: 800;
          color: var(--nh-text-main);
          letter-spacing: -0.03em;
        }

        .nh-auth__brand-headline {
          font-size: clamp(2.2rem, 3.8vw, 3.1rem);
          font-weight: 800;
          line-height: 1.12;
          color: var(--nh-text-main);
          margin: 0 0 1.5rem 0;
          letter-spacing: -0.03em;
        }
        .nh-auth__brand-accent {
          background: linear-gradient(135deg, var(--indigo-400) 0%, var(--violet-400) 50%, var(--pink-500) 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .nh-auth__brand-sub {
          color: #b0b0c8;
          line-height: 1.65;
          margin: 0 0 2.5rem 0;
          font-size: 0.97rem;
        }
        .nh-auth__brand-features {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.9rem;
          padding: 0;
          margin: 0 0 2.5rem 0;
        }
        .nh-auth__brand-features li {
          display: flex;
          align-items: center;
          gap: 0.7rem;
          font-size: 0.92rem;
          color: #c0c0d8;
        }
        .nh-feat-icon { color: var(--emerald-400); flex-shrink: 0; }

        .nh-brand-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.45rem;
          background: rgb(var(--indigo-500-rgb) / 0.12);
          border: 1px solid rgb(var(--indigo-500-rgb) / 0.25);
          border-radius: 100px;
          padding: 0.4rem 0.9rem;
          font-size: 0.78rem;
          font-weight: 600;
          color: var(--indigo-300);
          backdrop-filter: blur(4px);
        }

        /* ── RIGHT FORM PANEL ── */
        .nh-auth__form-panel {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2.5rem;
          position: relative;
          background: #0b0b0f;
          overflow: hidden;
        }

        .nh-form-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }
        .nh-form-bg__gradient {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 80% 60% at 50% 0%, rgb(var(--indigo-500-rgb) / 0.09) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 100%, rgb(var(--violet-500-rgb) / 0.07) 0%, transparent 60%),
            linear-gradient(180deg, #0d0d14 0%, #0b0b0f 50%, #0d0a16 100%);
        }
        .nh-form-bg__grid {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px);
          background-size: 48px 48px;
          mask-image: radial-gradient(ellipse 90% 90% at 50% 50%, black 20%, transparent 100%);
        }
        .nh-form-bg__glow {
          position: absolute;
          border-radius: 50%;
          filter: blur(20px);
          animation: glow-drift 20s ease-in-out infinite alternate;
        }
        .nh-form-bg__glow--1 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgb(var(--indigo-500-rgb) / 0.12) 0%, transparent 70%);
          top: -10%; right: -10%;
        }
        .nh-form-bg__glow--2 {
          width: 350px; height: 350px;
          background: radial-gradient(circle, rgb(var(--violet-500-rgb) / 0.1) 0%, transparent 70%);
          bottom: -10%; left: -5%;
          animation-delay: -8s;
        }
        @keyframes glow-drift {
          0%   { transform: translate(0, 0) scale(1); }
          50%  { transform: translate(5%, 8%) scale(1.1); }
          100% { transform: translate(-5%, -5%) scale(0.95); }
        }

        .nh-particle {
          position: absolute;
          border-radius: 50%;
          background: radial-gradient(circle, rgb(var(--indigo-500-rgb) / 0.6), rgb(var(--violet-500-rgb) / 0.3));
          pointer-events: none;
        }

        /* ── FORM CONTENT ── */
        .nh-auth__form-box {
          width: 100%;
          max-width: 390px;
          position: relative;
          z-index: 2;
        }
        .nh-auth__form-header { margin-bottom: 2rem; }
        .nh-auth__form-title {
          font-size: 1.9rem;
          font-weight: 700;
          color: var(--nh-text-main);
          margin: 0 0 0.4rem 0;
          letter-spacing: -0.02em;
        }
        .nh-auth__form-sub { color: var(--nh-text-muted); font-size: 0.9rem; margin: 0; line-height: 1.5; }

        .nh-auth__form { display: flex; flex-direction: column; gap: 1.25rem; }
        .nh-auth__field { display: flex; flex-direction: column; gap: 0.5rem; }

        .ds-label {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--nh-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .nh-input-wrapper { position: relative; border-radius: 10px; z-index: 1; }
        .ds-input {
          width: 100%;
          padding: 0.85rem 1rem;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.09);
          border-radius: 10px;
          color: var(--nh-text-main);
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.25s, background 0.25s, box-shadow 0.25s;
          box-sizing: border-box;
          position: relative;
          z-index: 2;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .nh-input-glow {
          position: absolute;
          inset: -1px;
          border-radius: 11px;
          background: linear-gradient(135deg, var(--indigo-500), var(--purple-500));
          opacity: 0;
          z-index: 0;
          transition: opacity 0.3s;
          filter: blur(4px);
        }
        .ds-input:focus {
          border-color: rgb(var(--indigo-500-rgb) / 0.65);
          background: rgb(var(--indigo-500-rgb) / 0.05);
          box-shadow: 0 0 0 3px rgb(var(--indigo-500-rgb) / 0.1);
        }
        .ds-input:focus + .nh-input-glow { opacity: 0.35; }
        .ds-input::placeholder { color: rgba(255,255,255,0.18); }
        .ds-input:focus::placeholder { opacity: 0.4; }

        .nh-auth__error-wrapper { overflow: hidden; }
        .nh-auth__error {
          font-size: 0.825rem;
          color: var(--red-300);
          background: rgb(var(--red-500-rgb) / 0.08);
          border: 1px solid rgb(var(--red-500-rgb) / 0.25);
          border-radius: 8px;
          padding: 0.65rem 0.9rem;
          line-height: 1.45;
        }

        .nh-auth__submit {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: linear-gradient(135deg, var(--indigo-500) 0%, var(--violet-600) 100%);
          color: #ffffff;
          font-weight: 700;
          font-size: 0.92rem;
          padding: 0.88rem;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgb(var(--indigo-500-rgb) / 0.35);
          position: relative;
          overflow: hidden;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .nh-auth__submit::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, transparent 100%);
          opacity: 0;
          transition: opacity 0.3s;
        }
        .nh-auth__submit:hover:not(:disabled)::before { opacity: 1; }
        .nh-auth__submit:hover:not(:disabled) {
          box-shadow: 0 8px 28px rgb(var(--indigo-500-rgb) / 0.45);
        }
        .nh-auth__submit:disabled { opacity: 0.6; cursor: not-allowed; }

        .ds-btn-shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%);
          animation: shimmer 1.4s infinite linear;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        .ds-spinner {
          width: 17px; height: 17px;
          border: 2px solid rgba(255,255,255,0.25);
          border-top-color: #fff;
          border-radius: 50%;
          animation: auth-spin 0.65s linear infinite;
        }
        @keyframes auth-spin { to { transform: rotate(360deg); } }

        .nh-auth__switch-link {
          color: var(--nh-primary);
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s;
        }
        .nh-auth__switch-link:hover { color: var(--indigo-400); }

        .nh-auth__trust {
          margin-top: 2rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          color: var(--nh-text-muted);
          font-size: 0.73rem;
          opacity: 0.5;
        }

        /* Success panel */
        .nh-success-panel {
          text-align: center;
          padding: 1rem;
        }
        .nh-success-icon {
          width: 72px; height: 72px;
          background: linear-gradient(135deg, rgb(var(--indigo-500-rgb) / 0.2), rgb(var(--violet-500-rgb) / 0.15));
          border: 1px solid rgb(var(--indigo-500-rgb) / 0.35);
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          color: var(--indigo-400);
          box-shadow: 0 0 30px rgb(var(--indigo-500-rgb) / 0.2);
        }
        .nh-success-title {
          font-size: 1.7rem;
          font-weight: 700;
          color: var(--nh-text-main);
          margin: 0 0 0.85rem 0;
          letter-spacing: -0.02em;
        }
        .nh-success-body {
          font-size: 0.93rem;
          color: var(--nh-text-muted);
          line-height: 1.65;
          margin: 0;
        }

        @media (max-width: 768px) {
          .nh-auth__brand { display: none; }
          .nh-auth__form-panel {
            padding: 1.5rem;
            padding-top: 3rem;
            align-items: flex-start;
          }
          .nh-auth__form-box { max-width: 100%; }
        }
      `}</style>
    </div>
  );
}
