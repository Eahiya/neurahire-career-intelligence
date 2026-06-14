// ============================================
// Login.jsx — Premium Professional Edition
// Split-panel layout: brand left, form right
// ============================================
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight, CheckCircle2, Zap, Lock } from "lucide-react";
import OAuthGroup from "../components/OAuthGroup";
import logo from "../assets/neurahire-logo.png";
import SEO from "../components/SEO";

const BRAND_FEATURES = [
  "ATS compatibility scoring matrix",
  "AI-driven semantic skill gap analysis",
  "Real-time recruiter POV simulation",
  "Smart critical action plan generation",
];

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: "spring", bounce: 0, duration: 0.6 } }
};

export default function Login() {
  const { handleLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const ok = await handleLogin(email, password);
    if (ok) {
        setSuccess(true);
        setTimeout(() => navigate("/"), 600);
    } else {
        setLoading(false);
        setError("Invalid credentials vector. Please try again.");
    }
  };

  return (
    <div className="nh-auth">
      <SEO 
        title="Log In" 
        description="Access your NeuraHire account to utilize the AI Career Intelligence platform and Resume Studio."
        keywords="NeuraHire login, sign in, career intelligence account"
      />
      {/* Left brand panel */}
      <div className="nh-auth__brand">
        <div className="nh-auth__brand-orb" />
        <div className="nh-auth__brand-orb nh-auth__brand-orb--2" />
        <div className="nh-auth__brand-orb nh-auth__brand-orb--3" />
        <div className="nh-auth__brand-inner">
          <motion.div 
            initial={{ opacity: 0, x: -20 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ duration: 0.6 }}
            className="nh-auth__brand-logo"
          >
            <img src={logo} alt="NeuraHire Logo" width="18" height="18" style={{ objectFit: 'contain' }} />
            <span>NeuraHire</span>
          </motion.div>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.6, delay: 0.1 }}
            className="nh-auth__brand-headline"
          >
            Your resume,<br />optimized for<br />
            <span className="nh-auth__brand-accent">every opportunity</span>
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ duration: 0.6, delay: 0.2 }}
            className="nh-auth__brand-sub"
          >
            Join thousands of job seekers who have accelerated their interview pipeline with AI-driven Career Intelligence.
          </motion.p>
          <motion.ul 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ duration: 0.6, delay: 0.3 }}
            className="nh-auth__brand-features"
          >
            {BRAND_FEATURES.map((f, i) => (
              <motion.li key={f} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + (i * 0.1) }}>
                <CheckCircle2 size={14} className="text-success" />
                <span>{f}</span>
              </motion.li>
            ))}
          </motion.ul>
        </div>
        <div className="nh-auth__brand-orb" />
      </div>

      {/* Right form panel */}
      <div className="nh-auth__form-panel">
        <div className="nh-auth__form-box">
          <motion.div variants={staggerContainer} initial="hidden" animate="show" className="nh-auth__form-content">
            
            <motion.div variants={fadeUp} className="nh-auth__form-header">
              <h1 className="nh-auth__form-title">Welcome back</h1>
              <p className="nh-auth__form-sub">Sign in to your workspace</p>
            </motion.div>

            <motion.div variants={fadeUp}>
                <OAuthGroup />
            </motion.div>

            <motion.form variants={staggerContainer} className="nh-auth__form" onSubmit={onSubmit} noValidate>
              <motion.div variants={fadeUp} className="nh-auth__field">
                <label className="ds-label" htmlFor="email">Email address</label>
                <div className="nh-input-wrapper">
                    <input
                        id="email"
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

              <motion.div variants={fadeUp} className="nh-auth__field">
                <div className="nh-auth__field-header">
                    <label className="ds-label" htmlFor="password">Password</label>
                    <Link to="/forgot-password" className="nh-auth__forgot">Forgot password?</Link>
                </div>
                <div className="nh-auth__pwd-container nh-input-wrapper">
                  <input
                    id="password"
                    type={showPwd ? "text" : "password"}
                    className="ds-input ds-input--password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <div className="nh-input-glow" />
                  <button
                    type="button"
                    className="nh-auth__eye"
                    onClick={() => setShowPwd(!showPwd)}
                    aria-label={showPwd ? "Hide password" : "Show password"}
                  >
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="nh-auth__options">
                  <label className="nh-auth__checkbox">
                      <input type="checkbox" checked={rememberMe} onChange={()=>setRememberMe(!rememberMe)} />
                      <span className="nh-checkbox-box"><CheckCircle2 size={12} className={rememberMe ? "is-checked" : "is-hidden"} /></span>
                      <span className="nh-checkbox-label">Remember me for 30 days</span>
                  </label>
              </motion.div>

              <AnimatePresence>
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: 'auto' }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="nh-auth__error-wrapper"
                  >
                      <div className="nh-auth__error">{error}</div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div variants={fadeUp}>
                  <button type="submit" className={`nh-auth__submit ${success ? 'is-success' : ''}`} disabled={loading || success}>
                    {success ? (
                        <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }}><CheckCircle2 size={18} /></motion.div>
                    ) : loading ? (
                        <div className="ds-btn-shimmer"><span className="ds-spinner" /></div>
                    ) : (
                        <><span>Sign In</span><ArrowRight size={15} /></>
                    )}
                  </button>
              </motion.div>
            </motion.form>

            <motion.p variants={fadeUp} className="nh-auth__switch">
              Don't have an account?{" "}
              <Link to="/register" className="nh-auth__switch-link">Create one free</Link>
            </motion.p>
            
            <motion.div variants={fadeUp} className="nh-auth__trust">
                <Lock size={12} />
                <span>Secure encrypted authentication</span>
            </motion.div>

          </motion.div>
        </div>
      </div>

      <style>{`
                .nh-auth {
                    --nh-primary: var(--primary, #6366f1);
                    --nh-primary-hover: var(--primary-hover, #4f46e5);
                    --nh-bg: var(--bg-base, #0b0b0d);
                    --nh-surface: var(--bg-card, #111115);
                    --nh-border: var(--border, rgba(255, 255, 255, 0.08));
                    --nh-text-main: var(--text-1, #f4f4f5);
                    --nh-text-muted: var(--text-3, #8f8f9e);
                    
                    display: flex; 
                    min-height: 100vh;
                    width: 100vw;
                    background: var(--nh-bg);
                    font-family: 'Inter', system-ui, sans-serif;
                }

                /* Left Brand Sidebar Panel */
                .nh-auth__brand {
                    position: relative; 
                    flex: 1.1; 
                    overflow: hidden;
                    background: linear-gradient(145deg, #09090f 0%, #121222 100%);
                    border-right: 1px solid var(--nh-border);
                    padding: 4rem; 
                    display: flex; 
                    align-items: center;
                }
                .nh-auth__brand-inner { position: relative; z-index: 2; max-width: 440px; }
                .nh-auth__brand-orb {
                    position: absolute; width: 600px; height: 600px; border-radius: 50%;
                    background: radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 60%);
                    top: -10%; left: -10%; filter: blur(80px);
                    animation: pulse-orb 15s ease-in-out infinite alternate;
                }
                .nh-auth__brand-orb--2 {
                    background: radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 60%);
                    top: 40%; right: -20%; left: auto;
                    animation-delay: -5s;
                }
                .nh-auth__brand-orb--3 {
                    background: radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 60%);
                    bottom: -20%; left: 20%; top: auto;
                    animation-delay: -10s;
                }
                @keyframes pulse-orb {
                    0% { transform: scale(1) translate(0, 0); opacity: 0.8; }
                    50% { transform: scale(1.2) translate(5%, 5%); opacity: 1; }
                    100% { transform: scale(0.9) translate(-5%, -5%); opacity: 0.8; }
                }

                .nh-auth__brand-logo {
                    display: flex; align-items: center; gap: 0.5rem;
                    font-weight: 700; font-size: 1.15rem; color: var(--nh-text-main); 
                    margin-bottom: 4rem; letter-spacing: -0.02em;
                }
                .nh-logo-icon { color: var(--nh-primary); }
                .nh-auth__brand-headline {
                    font-size: clamp(2rem, 3.5vw, 2.75rem);
                    font-weight: 800; line-height: 1.15; color: var(--nh-text-main);
                    margin: 0 0 1.5rem 0; letter-spacing: -0.02em;
                }
                .nh-auth__brand-accent {
                    background: linear-gradient(135deg, #6366f1, #a855f7);
                    -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
                }
                .nh-auth__brand-sub { color: var(--nh-text-muted); line-height: 1.6; margin: 0 0 2.5rem 0; font-size: 0.95rem; }
                .nh-auth__brand-features { list-style: none; display: flex; flex-direction: column; gap: 0.85rem; padding: 0; margin: 0; }
                .nh-auth__brand-features li { display: flex; align-items: center; gap: 0.65rem; font-size: 0.9rem; color: var(--nh-text-muted); }
                .text-success { color: #10b981; flex-shrink: 0; }

                /* Right Workspace Panel */
                .nh-auth__form-panel {
                    flex: 1; display: flex; align-items: center; justify-content: center; padding: 2.5rem;
                }
                .nh-auth__form-box { width: 100%; max-width: 380px; }
                .nh-auth__form-header { margin-bottom: 2rem; }
                .nh-auth__form-title { font-size: 1.75rem; font-weight: 700; color: var(--nh-text-main); margin: 0 0 0.35rem 0; letter-spacing: -0.01em; }
                .nh-auth__form-sub { color: var(--nh-text-muted); font-size: 0.88rem; margin: 0; }
                
                .nh-auth__form { display: flex; flex-direction: column; gap: 1.25rem; }
                .nh-auth__field { display: flex; flex-direction: column; gap: 0.5rem; }
                .nh-auth__field-header { display: flex; justify-content: space-between; align-items: baseline; }
                
                .ds-label { font-size: 0.75rem; font-weight: 600; color: var(--nh-text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
                .nh-auth__forgot { font-size: 0.75rem; color: var(--nh-primary); text-decoration: none; font-weight: 500; transition: color 0.2s; }
                .nh-auth__forgot:hover { color: #818cf8; text-decoration: underline; }

                /* Input Interactions */
                .nh-input-wrapper { position: relative; border-radius: 8px; z-index: 1; }
                .ds-input {
                    width: 100%; padding: 0.8rem 1rem; background: var(--nh-surface); border: 1px solid var(--nh-border);
                    border-radius: 8px; color: var(--nh-text-main); font-size: 0.9rem; outline: none; transition: border-color 0.2s, box-shadow 0.2s; box-sizing: border-box;
                    position: relative; z-index: 2;
                }
                .nh-input-glow {
                    position: absolute; inset: -1px; border-radius: 9px; background: linear-gradient(135deg, #6366f1, #a855f7);
                    opacity: 0; z-index: 0; transition: opacity 0.3s; filter: blur(3px);
                }
                .ds-input:focus { border-color: rgba(99, 102, 241, 0.6); background: #0a0a0c; }
                .ds-input:focus + .nh-input-glow { opacity: 0.4; }
                .ds-input::placeholder { color: rgba(255, 255, 255, 0.15); transition: opacity 0.2s; }
                .ds-input:focus::placeholder { opacity: 0; }

                .nh-auth__pwd-container { position: relative; }
                .ds-input--password { padding-right: 2.75rem; }
                .nh-auth__eye {
                    position: absolute; right: 0.85rem; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: var(--nh-text-muted);
                    padding: 0.25rem; display: flex; align-items: center; justify-content: center; transition: color 0.15s; z-index: 3;
                }
                .nh-auth__eye:hover { color: var(--nh-text-main); }

                /* Checkbox Options */
                .nh-auth__options { margin-top: 0.25rem; }
                .nh-auth__checkbox { display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; }
                .nh-auth__checkbox input { display: none; }
                .nh-checkbox-box { 
                    width: 16px; height: 16px; border-radius: 4px; border: 1px solid var(--nh-border); background: var(--nh-surface);
                    display: flex; align-items: center; justify-content: center; transition: all 0.2s; color: #fff;
                }
                .nh-auth__checkbox input:checked + .nh-checkbox-box { background: var(--nh-primary); border-color: var(--nh-primary); }
                .nh-checkbox-box .is-hidden { opacity: 0; transform: scale(0.5); transition: all 0.2s; }
                .nh-checkbox-box .is-checked { opacity: 1; transform: scale(1); transition: all 0.2s; }
                .nh-checkbox-label { font-size: 0.8rem; color: var(--nh-text-muted); }

                .nh-auth__error-wrapper { overflow: hidden; }
                .nh-auth__error {
                    font-size: 0.825rem; color: #fca5a5; background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.2);
                    border-radius: 6px; padding: 0.6rem 0.85rem; line-height: 1.4;
                }

                /* Submit Button Microinteractions */
                .nh-auth__submit {
                    width: 100%; display: flex; align-items: center; justify-content: center; gap: 0.5rem;
                    background: var(--nh-primary); color: #ffffff; font-weight: 600; font-size: 0.9rem;
                    padding: 0.8rem; border-radius: 8px; border: none; cursor: pointer; transition: all 0.3s ease;
                    margin-top: 0.5rem; box-shadow: 0 4px 15px rgba(99, 102, 241, 0.25); position: relative; overflow: hidden;
                }
                .nh-auth__submit:hover:not(:disabled) { background: var(--nh-primary-hover); transform: translateY(-1px); box-shadow: 0 8px 20px rgba(99, 102, 241, 0.35); }
                .nh-auth__submit.is-success { background: #10b981; box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3); }
                .nh-auth__submit:disabled:not(.is-success) { opacity: 0.7; cursor: not-allowed; }
                
                .ds-btn-shimmer {
                    position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                    animation: shimmer 1.5s infinite linear; display: flex; align-items: center; justify-content: center;
                }
                @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }

                .ds-spinner { width: 16px; height: 16px; border: 2px solid rgba(255, 255, 255, 0.3); border-top-color: #ffffff; border-radius: 50%; animation: auth-spin 0.6s linear infinite; }
                @keyframes auth-spin { to { transform: rotate(360deg); } }

                .nh-auth__switch { margin-top: 1.75rem; font-size: 0.85rem; color: var(--nh-text-muted); text-align: center; margin-bottom: 0; }
                .nh-auth__switch-link { color: var(--nh-primary); text-decoration: none; font-weight: 500; transition: color 0.2s; }
                .nh-auth__switch-link:hover { text-decoration: underline; color: #818cf8; }

                .nh-auth__trust { margin-top: 2rem; display: flex; align-items: center; justify-content: center; gap: 0.4rem; color: var(--nh-text-muted); font-size: 0.75rem; opacity: 0.6; }

                /* Responsive Device Architecture */
                @media (max-width: 768px) {
                    .nh-auth__brand { display: none; }
                    .nh-auth__form-panel { 
                        padding: 1.5rem; 
                        align-items: flex-start; /* Prevents center-cut off when keyboard opens */
                        padding-top: 3rem;
                    }
                    .nh-auth__form-box { max-width: 100%; }
                }
            `}</style>
    </div>
  );
}