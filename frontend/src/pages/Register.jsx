// ============================================
// Register.jsx — Premium v3.0 — Animated Edition
// Split-panel: vibrant brand left, glass form right
// ============================================
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, Shield, Star, TrendingUp, Lock, CheckCircle2, Sparkles } from "lucide-react";
import OAuthGroup from "../components/OAuthGroup";
import logo from "../assets/neurahire-logo.png";
import SEO from "../components/SEO";

const BENEFITS = [
  { icon: <Shield size={15} color="#818cf8" />, text: "Save & track all your analyses" },
  { icon: <Star size={15} color="#f59e0b" />, text: "Unlock AI Career Studio" },
  { icon: <TrendingUp size={15} color="#34d399" />, text: "Monitor your score over time" },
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

export default function Register() {
  const { handleSignup } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [pwdStrength, setPwdStrength] = useState({ score: 0, label: "" });
  const [mounted, setMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    let score = 0;
    if (password.length > 0) score++;
    if (password.length >= 6) score++;
    if (password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
    if (password.length >= 10 && /[^A-Za-z0-9]/.test(password)) score++;

    let label = "";
    if (score === 0) label = "";
    else if (score <= 1) label = "Weak";
    else if (score === 2) label = "Fair";
    else if (score === 3) label = "Good";
    else label = "Strong";

    setPwdStrength({ score, label });
  }, [password]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setLoading(true);
    const ok = await handleSignup(name, email, password);
    if (ok) {
      setSuccess(true);
      setTimeout(() => navigate("/"), 600);
    } else {
      setLoading(false);
      setError("That email is already registered. Try logging in.");
    }
  };

  const getStrengthColor = (index) => {
    if (index >= pwdStrength.score) return "rgba(255,255,255,0.08)";
    if (pwdStrength.score <= 1) return "#ef4444";
    if (pwdStrength.score === 2) return "#f59e0b";
    return "#10b981";
  };

  const strengthLabelColor = () => {
    if (pwdStrength.score <= 1) return "#f87171";
    if (pwdStrength.score === 2) return "#fbbf24";
    return "#34d399";
  };

  return (
    <div className="nh-auth">
      <SEO
        title="Create Account"
        description="Register for NeuraHire to unlock AI Career Intelligence, ATS scoring, and interview prep."
        keywords="NeuraHire register, sign up, career intelligence"
      />

      {/* ─── LEFT BRAND PANEL ─── */}
      <div className="nh-auth__brand nh-auth__brand--register">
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
            Land more<br />interviews with<br />
            <span className="nh-auth__brand-accent">smarter data</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="nh-auth__brand-sub"
          >
            Create your free account and get AI-powered career profile analysis in under 60 seconds.
          </motion.p>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="nh-auth__brand-features"
          >
            {BENEFITS.map(({ icon, text }, i) => (
              <motion.li
                key={text}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.45 + i * 0.1, type: "spring", bounce: 0.2 }}
              >
                {icon}
                <span>{text}</span>
              </motion.li>
            ))}
          </motion.ul>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.75 }}
            className="nh-auth__brand-stat-row"
          >
            <div className="nh-auth__brand-stat"><strong>Free</strong><span>To start</span></div>
            <div className="nh-auth__brand-stat"><strong>7+</strong><span>AI Tools</span></div>
            <div className="nh-auth__brand-stat"><strong>60s</strong><span>To results</span></div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.0 }}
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

            <motion.div variants={fadeUp} className="nh-auth__form-header">
              <h1 className="nh-auth__form-title">Create your account</h1>
              <p className="nh-auth__form-sub">Join NeuraHire • Free forever</p>
            </motion.div>

            <motion.div variants={fadeUp}>
              <OAuthGroup />
            </motion.div>

            <motion.form variants={staggerContainer} className="nh-auth__form" onSubmit={onSubmit} noValidate>

              <motion.div variants={fadeUp} className="nh-auth__field">
                <label className="ds-label" htmlFor="reg-name">Full name</label>
                <div className="nh-input-wrapper">
                  <input id="reg-name" type="text" className="ds-input" placeholder="Alex Johnson" value={name} onChange={e => setName(e.target.value)} required />
                  <div className="nh-input-glow" />
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="nh-auth__field">
                <label className="ds-label" htmlFor="reg-email">Email address</label>
                <div className="nh-input-wrapper">
                  <input id="reg-email" type="email" className="ds-input" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                  <div className="nh-input-glow" />
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="nh-auth__field">
                <div className="nh-auth__field-header">
                  <label className="ds-label" htmlFor="reg-pwd">Password</label>
                  {pwdStrength.label && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="nh-auth__pwd-hint"
                      style={{ color: strengthLabelColor() }}
                    >
                      {pwdStrength.label}
                    </motion.span>
                  )}
                </div>
                <div className="nh-auth__pwd-container nh-input-wrapper">
                  <input id="reg-pwd" type={showPwd ? "text" : "password"} className="ds-input ds-input--password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
                  <div className="nh-input-glow" />
                  <button type="button" className="nh-auth__eye" onClick={() => setShowPwd(!showPwd)} aria-label={showPwd ? "Hide password" : "Show password"}>
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {password.length > 0 && (
                  <motion.div className="nh-auth__strength" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                    {[0, 1, 2, 3].map((i) => (
                      <motion.div
                        key={i}
                        className="nh-strength-bar"
                        animate={{ backgroundColor: getStrengthColor(i) }}
                        transition={{ duration: 0.35 }}
                      />
                    ))}
                  </motion.div>
                )}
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
                  className={`nh-auth__submit ${success ? "is-success" : ""}`}
                  disabled={loading || success}
                  whileHover={!loading && !success ? { scale: 1.02, y: -2 } : {}}
                  whileTap={!loading && !success ? { scale: 0.98 } : {}}
                >
                  {success ? (
                    <motion.div initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }}>
                      <CheckCircle2 size={18} />
                    </motion.div>
                  ) : loading ? (
                    <div className="ds-btn-shimmer"><span className="ds-spinner" /></div>
                  ) : (
                    <><span>Create account</span><ArrowRight size={15} /></>
                  )}
                </motion.button>
              </motion.div>

              <motion.p variants={fadeUp} className="nh-auth__terms">
                By signing up, you agree to our Terms of Service &amp; Privacy Policy.
              </motion.p>
            </motion.form>

            <motion.p variants={fadeUp} className="nh-auth__switch">
              Already have an account?{" "}
              <Link to="/login" className="nh-auth__switch-link">Sign in</Link>
            </motion.p>

            <motion.div variants={fadeUp} className="nh-auth__trust">
              <Lock size={12} />
              <span>Secure encrypted authentication</span>
            </motion.div>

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
        .nh-auth__brand--register {
          background: linear-gradient(145deg, #0d1117 0%, #121428 45%, #161538 100%);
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
          background: radial-gradient(circle, rgb(var(--emerald-500-rgb) / 0.2) 0%, transparent 65%);
          top: -12%; left: -10%;
        }
        .nh-orb--2 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgb(var(--indigo-500-rgb) / 0.22) 0%, transparent 65%);
          top: 35%; right: -15%; left: auto;
          animation-delay: -6s;
        }
        .nh-orb--3 {
          width: 400px; height: 400px;
          background: radial-gradient(circle, rgb(var(--violet-500-rgb) / 0.18) 0%, transparent 65%);
          bottom: -15%; left: 15%; top: auto;
          animation-delay: -12s;
        }
        .nh-orb--4 {
          width: 280px; height: 280px;
          background: radial-gradient(circle, rgb(var(--amber-500-rgb) / 0.1) 0%, transparent 65%);
          top: 55%; left: 35%;
          animation-delay: -9s;
        }
        @keyframes pulse-orb {
          0%   { transform: scale(1) translate(0, 0); opacity: 0.7; }
          50%  { transform: scale(1.2) translate(5%, 4%); opacity: 1; }
          100% { transform: scale(0.9) translate(-4%, -5%); opacity: 0.65; }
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
          margin-bottom: 3rem;
          text-decoration: none;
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
          background: linear-gradient(135deg, var(--emerald-400) 0%, var(--indigo-500) 50%, var(--violet-400) 100%);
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

        .nh-auth__brand-stat-row {
          display: flex;
          gap: 2rem;
          margin-bottom: 2rem;
          padding-top: 1.75rem;
          border-top: 1px solid rgba(255,255,255,0.07);
        }
        .nh-auth__brand-stat { display: flex; flex-direction: column; gap: 0.25rem; }
        .nh-auth__brand-stat strong {
          font-size: 1.55rem;
          font-weight: 800;
          color: var(--nh-text-main);
          letter-spacing: -0.03em;
        }
        .nh-auth__brand-stat span {
          font-size: 0.72rem;
          color: var(--nh-text-muted);
          text-transform: uppercase;
          font-weight: 600;
          letter-spacing: 0.06em;
        }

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
            radial-gradient(ellipse 80% 60% at 50% 0%, rgb(var(--indigo-500-rgb) / 0.08) 0%, transparent 60%),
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
          background: radial-gradient(circle, rgb(var(--emerald-500-rgb) / 0.09) 0%, transparent 70%);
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
        .nh-auth__form-sub { color: var(--nh-text-muted); font-size: 0.9rem; margin: 0; }

        .nh-auth__form { display: flex; flex-direction: column; gap: 1.15rem; }
        .nh-auth__field { display: flex; flex-direction: column; gap: 0.5rem; }
        .nh-auth__field-header { display: flex; justify-content: space-between; align-items: baseline; }

        .ds-label {
          font-size: 0.72rem;
          font-weight: 700;
          color: var(--nh-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .nh-auth__pwd-hint { font-size: 0.72rem; font-weight: 700; }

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

        .nh-auth__pwd-container { position: relative; }
        .ds-input--password { padding-right: 2.9rem; }
        .nh-auth__eye {
          position: absolute;
          right: 0.85rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          color: var(--nh-text-muted);
          padding: 0.25rem;
          display: flex;
          align-items: center;
          z-index: 3;
          transition: color 0.15s;
        }
        .nh-auth__eye:hover { color: var(--nh-text-main); }

        .nh-auth__strength { display: flex; gap: 5px; margin-top: 4px; }
        .nh-strength-bar { flex: 1; height: 4px; border-radius: 2px; }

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
          margin-top: 0.35rem;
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
        .nh-auth__submit.is-success {
          background: linear-gradient(135deg, var(--emerald-500), var(--emerald-600));
          box-shadow: 0 4px 20px rgb(var(--emerald-500-rgb) / 0.35);
        }
        .nh-auth__submit:disabled:not(.is-success) { opacity: 0.6; cursor: not-allowed; }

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

        .nh-auth__terms {
          font-size: 0.73rem;
          color: var(--nh-text-muted);
          text-align: center;
          margin: 0;
          opacity: 0.75;
          line-height: 1.5;
        }
        .nh-auth__switch {
          margin-top: 1.5rem;
          font-size: 0.85rem;
          color: var(--nh-text-muted);
          text-align: center;
        }
        .nh-auth__switch-link {
          color: var(--nh-primary);
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s;
        }
        .nh-auth__switch-link:hover { color: var(--indigo-400); }

        .nh-auth__trust {
          margin-top: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          color: var(--nh-text-muted);
          font-size: 0.73rem;
          opacity: 0.5;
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
