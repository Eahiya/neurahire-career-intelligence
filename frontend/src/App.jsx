// ==========================================
// ✅ NeuraHire App.jsx — Intelligent ScrollSpy Edition (with Gemini Streaming Support)
// ==========================================

import React, { useState, useRef, lazy, Suspense, useEffect } from "react";
import { HelmetProvider } from 'react-helmet-async';
import {
  LazyMotion,
  domAnimation,
  motion as Motion,
  AnimatePresence,
} from "framer-motion";
import { Toaster, toast } from "react-hot-toast";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  Outlet,
  Link
} from "react-router-dom";

// === COMPONENTS ===
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import CompanyLogos from "./components/CompanyLogos";
import HowItWorks from "./components/HowItWorks";
import UploadForm from "./components/UploadForm";
import ResultCard from "./components/ResultCard";
import SmartScoreDashboard from "./components/SmartScoreDashboard";
import SmartAISuggestions from "./components/SmartAISuggestions";
import TargetRoleOptimizer from "./components/TargetRoleOptimizer";
import CoverLetterCard from "./components/CoverLetterCard";
import FAQSection from "./components/FAQSection";
import Testimonials from "./components/Testimonials";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import SharedReport from "./components/SharedReport";
import AIStatusMessages from "./components/AIStatusMessages";
import PageTransition from "./components/PageTransition";
import ScrollToTop from "./components/ScrollToTop";
import SkeletonLoader from "./components/SkeletonLoader";
import SmartMatchCard from "./components/SmartMatchCard";
import HeroAurora from "./components/HeroAurora";
import UnderDevelopmentModal, { triggerDevelopmentModal } from "./components/UnderDevelopmentModal";
// === TRACK 5: Brand Identity Sections ===
import TrustSection from "./components/TrustSection";
import ProblemNarrative from "./components/ProblemNarrative";
import StudioShowcase from "./components/StudioShowcase";
import ConversionSection from "./components/ConversionSection";
import SEO from "./components/SEO";

// === PAGES (LAZY-LOADED FOR CODE-SPLITTING) ===
// Robust lazy loader. A dynamic import can fail with "Failed to fetch
// dynamically imported module" when the chunk URL goes stale — typically
// right after a new deploy (old tab requests an old hashed chunk that no
// longer exists) or during a transient network / Vite re-optimize hiccup.
// On the first such failure we force a one-time full reload so the browser
// fetches fresh chunk URLs; if it still fails after reloading, we let the
// error reach the boundary instead of looping.
function lazyWithRetry(importer) {
  return lazy(async () => {
    const RELOAD_KEY = "nh:chunk-reloaded";
    try {
      const module = await importer();
      try { sessionStorage.removeItem(RELOAD_KEY); } catch {}
      return module;
    } catch (err) {
      let alreadyReloaded = false;
      try { alreadyReloaded = sessionStorage.getItem(RELOAD_KEY) === "1"; } catch {}
      if (!alreadyReloaded && typeof window !== "undefined") {
        try { sessionStorage.setItem(RELOAD_KEY, "1"); } catch {}
        window.location.reload();
        return new Promise(() => {}); // hold render until the reload happens
      }
      throw err;
    }
  });
}

const Login = lazyWithRetry(() => import("./pages/Login"));
const Register = lazyWithRetry(() => import("./pages/Register"));
const ForgotPassword = lazyWithRetry(() => import("./pages/ForgotPassword"));
const ResetPassword = lazyWithRetry(() => import("./pages/ResetPassword"));
const MyReports = lazyWithRetry(() => import("./pages/MyReports"));
const AIInterview = lazyWithRetry(() => import("./pages/AIInterview"));
const ResumeStudio = lazyWithRetry(() => import("./pages/ResumeStudio"));
const ResumeSection = lazyWithRetry(() => import("./pages/ResumeSection"));
const Dashboard = lazyWithRetry(() => import("./pages/Dashboard"));
const CareerProfile = lazyWithRetry(() => import("./pages/CareerProfile"));
const Opportunities = lazyWithRetry(() => import("./pages/Opportunities"));
const Communications = lazyWithRetry(() => import("./pages/Communications"));
const TermsAndConditions = lazyWithRetry(() => import("./pages/TermsAndConditions"));
const Pricing = lazyWithRetry(() => import("./pages/Pricing"));
const Billing = lazyWithRetry(() => import("./pages/Billing"));
const About = lazyWithRetry(() => import("./pages/About"));
const PrivacyPolicy = lazyWithRetry(() => import("./pages/PrivacyPolicy"));
const Security = lazyWithRetry(() => import("./pages/Security"));
const AITransparency = lazyWithRetry(() => import("./pages/AITransparency"));
const PublicResumeView = lazyWithRetry(() => import("./pages/PublicResumeView"));
const DSADashboard = lazyWithRetry(() => import("./pages/dsa/DSADashboard"));
const DSAPlayground = lazyWithRetry(() => import("./pages/dsa/DSAPlayground"));
const SkillGap = lazyWithRetry(() => import("./pages/SkillGap"));
const Pipeline = lazyWithRetry(() => import("./pages/Pipeline"));
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ResumeProvider } from "./context/ResumeContext";
import { SubscriptionProvider } from "./context/SubscriptionContext";
import ErrorBoundary from "./components/ErrorBoundary";
import * as Sentry from "@sentry/react";

import { exportElementToPDF } from "./utils/exportPDF";
import { API_BASE } from "./config/api";
import { playHoverSound, playClickSound } from "./utils/audio";
import "./global.css";

import "./styles/resumeStudio.css";
import "./styles/studioTemplates.css";
import "./styles/layout.css";
import "./styles/design-system.css";
import "./styles/enhancements.css";
import "./styles/pill-buttons.css"; // iOS pill-shape override — keep last
import GlobalCommandPalette from "./components/GlobalCommandPalette";
import { scanReveal } from "./utils/scrollReveal";

// ==========================================
// 🌍 Global API Configuration (sourced from config/api.js)
// ==========================================
const API_BASE_URL = API_BASE;

const ProtectedRoute = ({ element }) => {
  const { user } = useAuth();
  return user ? element : <Navigate to="/login" replace />;
};

// ==========================================
// DESKTOP ONLY ROUTE WRAPPER
// ==========================================
// A device is treated as mobile if the viewport is narrow OR the user-agent is
// a phone/tablet (covers large phones that report >900px in landscape).
const detectMobileDevice = () => {
  if (typeof window === "undefined") return false;
  const narrow = window.innerWidth <= 900;
  const ua = navigator.userAgent || navigator.vendor || "";
  const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i.test(ua);
  return narrow || mobileUA;
};

const DesktopOnlyRoute = ({ element }) => {
  const [isMobile, setIsMobile] = useState(detectMobileDevice);
  useEffect(() => {
    const checkMobile = () => setIsMobile(detectMobileDevice());
    checkMobile();
    window.addEventListener("resize", checkMobile);
    window.addEventListener("orientationchange", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
      window.removeEventListener("orientationchange", checkMobile);
    };
  }, []);

  if (isMobile) {
    return (
      <div style={{
        minHeight: "100svh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: "#050508",
        position: "relative", overflow: "hidden",
        padding: "2rem 1.5rem", boxSizing: "border-box",
        fontFamily: "'Inter', 'DM Sans', sans-serif"
      }}>
        {/* Keyframe styles */}
        <style>{`
          @keyframes pulse-ring {
            0%   { transform: scale(1);   opacity: 0.4; }
            50%  { transform: scale(1.12); opacity: 0.15; }
            100% { transform: scale(1);   opacity: 0.4; }
          }
          @keyframes float-icon {
            0%, 100% { transform: translateY(0px); }
            50%       { transform: translateY(-8px); }
          }
          @keyframes shimmer-bar {
            0%   { background-position: -200% center; }
            100% { background-position: 200% center; }
          }
          .mob-cta-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 12px 40px rgba(99,102,241,0.5) !important;
          }
          .mob-cta-btn:active { transform: scale(0.97); }
        `}</style>

        {/* === Background layers === */}
        {/* Top aurora */}
        <div style={{
          position: "absolute", top: "-120px", left: "50%", transform: "translateX(-50%)",
          width: "360px", height: "360px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,0.22) 0%, rgba(139,92,246,0.1) 40%, transparent 70%)",
          filter: "blur(40px)", pointerEvents: "none"
        }} />
        {/* Bottom aurora */}
        <div style={{
          position: "absolute", bottom: "-80px", left: "50%", transform: "translateX(-50%)",
          width: "280px", height: "280px", borderRadius: "50%",
          background: "radial-gradient(circle, rgba(56,189,248,0.1) 0%, transparent 70%)",
          filter: "blur(32px)", pointerEvents: "none"
        }} />
        {/* Grid texture */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)",
          backgroundSize: "40px 40px"
        }} />

        {/* === Glassmorphism card === */}
        <div style={{
          position: "relative", zIndex: 10,
          background: "rgba(255,255,255,0.03)",
          backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "28px", padding: "2.5rem 2rem",
          maxWidth: "340px", width: "100%",
          boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)"
        }}>
          {/* Pulsing ring behind icon */}
          <div style={{
            position: "relative", display: "flex", justifyContent: "center",
            marginBottom: "1.75rem"
          }}>
            <div style={{
              position: "absolute", width: "110px", height: "110px", borderRadius: "50%",
              border: "1px solid rgba(99,102,241,0.3)",
              animation: "pulse-ring 3s ease-in-out infinite",
              top: "50%", left: "50%", transform: "translate(-50%, -50%)"
            }} />
            <div style={{
              position: "absolute", width: "140px", height: "140px", borderRadius: "50%",
              border: "1px solid rgba(99,102,241,0.12)",
              animation: "pulse-ring 3s ease-in-out infinite 0.8s",
              top: "50%", left: "50%", transform: "translate(-50%, -50%)"
            }} />
            {/* Icon box */}
            <div style={{
              width: "80px", height: "80px",
              background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
              borderRadius: "22px", display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 0 1px rgba(255,255,255,0.1), 0 20px 50px rgba(99,102,241,0.4)",
              animation: "float-icon 4s ease-in-out infinite",
              position: "relative", zIndex: 2
            }}>
              <span style={{ fontSize: "2rem" }}>🖥️</span>
            </div>
          </div>

          {/* Feature pills row */}
          <div style={{ display: "flex", justifyContent: "center", gap: "8px", marginBottom: "1.5rem", flexWrap: "wrap" }}>
            {["📹 Camera", "🎙️ Mic", "🖥️ Large Screen"].map(label => (
              <span key={label} style={{
                fontSize: "0.65rem", fontWeight: 600, color: "#a1a1aa",
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "999px", padding: "3px 10px", letterSpacing: "0.02em"
              }}>{label}</span>
            ))}
          </div>

          {/* Heading */}
          <h2 style={{
            fontSize: "1.5rem", fontWeight: 800, lineHeight: 1.15,
            margin: "0 0 0.75rem",
            background: "linear-gradient(135deg, #ffffff 0%, #a5b4fc 100%)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            backgroundClip: "text"
          }}>
            Desktop required for AI Interviews
          </h2>

          {/* Divider shimmer */}
          <div style={{
            height: "1px", borderRadius: "999px", margin: "0 0 1rem",
            background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.5), transparent)",
            backgroundSize: "200% auto",
            animation: "shimmer-bar 3s linear infinite"
          }} />

          <p style={{
            color: "#71717a", lineHeight: 1.65, fontSize: "0.85rem",
            margin: "0 0 2rem"
          }}>
            AI interviews need your <span style={{ color: "#a1a1aa", fontWeight: 600 }}>camera, microphone</span> and a larger display. Open NeuraHire on your laptop or PC to continue.
          </p>

          {/* CTA button */}
          <Link to="/" className="mob-cta-btn" style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            width: "100%", padding: "0.9rem",
            background: "linear-gradient(135deg, #6366f1, #7c3aed)",
            borderRadius: "14px", textDecoration: "none", color: "white",
            fontWeight: 700, fontSize: "0.95rem",
            boxShadow: "0 8px 30px rgba(99,102,241,0.4)",
            border: "1px solid rgba(255,255,255,0.15)",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            letterSpacing: "0.01em"
          }}>
            ← Return to home
          </Link>
        </div>

        {/* Footer note */}
        <p style={{
          position: "relative", zIndex: 10,
          marginTop: "1.5rem", fontSize: "0.72rem", color: "#3f3f46",
          letterSpacing: "0.03em"
        }}>
          NEURAHIRE · AI CAREER INTELLIGENCE
        </p>
      </div>
    );
  }

  return element;
};

// ==========================================
// UNDER-DEVELOPMENT GATE (Resume Studio)
// Blocks the route entirely — covers direct URL, command palette,
// dashboard links, etc. Pops the development modal and shows a
// placeholder instead of the Studio.
// ==========================================
const StudioUnderConstruction = () => {
  useEffect(() => {
    const t = setTimeout(() => triggerDevelopmentModal(), 120);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "80vh", padding: "2rem", textAlign: "center", color: "#f4f4f5", background: "radial-gradient(circle at center, #0f172a 0%, #020617 100%)" }}>
      <div style={{ width: "80px", height: "80px", background: "rgba(99, 102, 241, 0.1)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "1.5rem", border: "1px solid rgba(99, 102, 241, 0.3)" }}>
        <span style={{ fontSize: "2.5rem" }}>🛠️</span>
      </div>
      <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem", fontFamily: "'DM Sans', sans-serif" }}>Resume Studio is under development</h2>
      <p style={{ color: "#a1a1aa", maxWidth: "440px", lineHeight: "1.6", marginBottom: "2rem" }}>
        We're rebuilding Resume Studio into something much better. It's temporarily unavailable — check back soon.
      </p>
      <Link to="/" style={{ padding: "0.85rem 1.8rem", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", borderRadius: "10px", textDecoration: "none", color: "white", fontWeight: "bold", boxShadow: "0 4px 15px rgba(99,102,241,0.3)" }}>
        Return Home
      </Link>
    </div>
  );
};

// ==========================================
// NAVIGATION INTERCEPT LAYOUT
// Drops out structural header navigation for target authentication contexts
// ==========================================
const MainApplicationShell = () => {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
};

// ==========================================
// Internal Wrapper for Animated Routes
// ==========================================
function AnimatedRoutes({
  handleAnalysis,
  handleStartLoading,
  handleStopLoading,
  handleReset,
  handleExportPDF,
  loading,
  result,
  resultRef,
}) {
  const location = useLocation();

  // Re-scan for [data-reveal] elements after each route settles.
  useEffect(() => {
    const t = setTimeout(() => scanReveal(), 140);
    return () => clearTimeout(t);
  }, [location.pathname]);

  return (
    <>
      <ScrollToTop />
      <AnimatePresence mode="wait">
        <Suspense fallback={
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "80vh", background: "radial-gradient(circle at center, #0f172a 0%, #020617 100%)" }}>
            <div style={{ transform: "scale(0.8)", opacity: 0.8 }}>
              <SkeletonLoader />
            </div>
          </div>
        }>
          <Routes location={location} key={location.pathname}>

            {/* Layout Scaffolding Group: Requires Global UI Shell Features */}
            <Route element={<MainApplicationShell />}>
              {/* === HOME PAGE === */}
              <Route
                path="/"
                element={
                  <PageTransition>
                    <SEO />
                    <div className="app-container">
                      <div className="home-background-system">
                        <HeroAurora />
                        <div className="home-content-layer">

                          {/* === ACT 1: HERO — The Vision Hook === */}
                          <section id="hero">
                            <HeroSection />
                            <CompanyLogos />
                          </section>

                          {/* === ACT 2: TRUST — Immediate Credibility === */}
                          <TrustSection />

                          {/* === ACT 3: PROBLEM — Why Tools Fail === */}
                          <ProblemNarrative />

                          {/* === ACT 4: RESUME STUDIO SHOWCASE === */}
                          <StudioShowcase />

                          {/* === ACT 6: ANALYZER — Direct Access Tool === */}
                          <section id="how-it-works" style={{ borderTop: "none" }}>
                            <HowItWorks />
                          </section>

                          <section id="analyzer" className="analyzer-section">
                            <Motion.div
                              initial={{ opacity: 0, scale: 0.97 }}
                              whileInView={{ opacity: 1, scale: 1 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.6 }}
                            >
                              <UploadForm
                                onAnalyze={handleAnalysis}
                                onStartLoading={handleStartLoading}
                                onStopLoading={handleStopLoading}
                              />
                            </Motion.div>

                            {loading && (
                              <Motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
                                <SkeletonLoader />
                              </Motion.div>
                            )}

                            {!loading && result && (
                              <Motion.div
                                ref={resultRef}
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                transition={{ duration: 0.6, ease: "easeOut" }}
                              >
                                <Motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                                  <SmartScoreDashboard analysis={result.data || result} />
                                  <SmartMatchCard analysisId={(result.data || result)?.analysis_id || result?.analysis_id} />
                                </Motion.div>
                                <Motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
                                  <TargetRoleOptimizer data={result} />
                                </Motion.div>
                                <Motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}>
                                  <ResultCard data={result} onReset={handleReset} onExportPDF={handleExportPDF} />
                                </Motion.div>
                                <Motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.6 }}>
                                  <CoverLetterCard
                                    resumeText={JSON.stringify(result.data || result)}
                                    defaultRole={(result.data?.recommended_roles || result?.recommended_roles || [])[0] || ""}
                                  />
                                </Motion.div>
                              </Motion.div>
                            )}
                          </section>

                          {/* === ACT 7: CONVERSION === */}
                          {/* <ConversionSection /> */ }

                          {/* === FOOTER === */}
                          <FAQSection />
                          <Footer />
                          <BackToTop />


                          {loading && (
                            <div className="loading-overlay">
                              <Motion.div
                                className="loading-orb"
                                animate={{
                                  scale: [1, 1.15, 1],
                                  opacity: [0.7, 1, 0.7],
                                  boxShadow: [
                                    "0 0 20px rgba(37,99,235,0.5)",
                                    "0 0 40px rgba(124,58,237,0.6)",
                                    "0 0 20px rgba(37,99,235,0.5)",
                                  ],
                                }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                                style={{
                                  width: "60px", height: "60px",
                                  borderRadius: "50%",
                                  background: "radial-gradient(circle,#7b61ff,#3b82f6)",
                                }}
                              />
                              <AIStatusMessages active={loading} />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </PageTransition>
                }
              />

              {/* === CORE DASHBOARD & ASSESSMENTS ROUTES === */}
              <Route
                path="/ai-interview"
                element={
                  <PageTransition>
                    <DesktopOnlyRoute element={<ProtectedRoute element={<AIInterview apiBaseUrl={API_BASE_URL} />} />} />
                  </PageTransition>
                }
              />
              {/* Resume Studio is gated as "under development" — route blocked so it
                  is unreachable via direct URL, command palette, dashboard links, etc.
                  To re-enable, restore: <DesktopOnlyRoute element={<ProtectedRoute element={<ResumeStudio />} />} /> */}
              <Route
                path="/resume-studio"
                element={
                  <PageTransition>
                    <StudioUnderConstruction />
                  </PageTransition>
                }
              />
              <Route
                path="/resume-section"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<ResumeSection />} />
                  </PageTransition>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<Dashboard />} />
                  </PageTransition>
                }
              />
              <Route
                path="/opportunities"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<Opportunities />} />
                  </PageTransition>
                }
              />
              <Route
                path="/communications"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<Communications />} />
                  </PageTransition>
                }
              />

              <Route
                path="/career-profile"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<CareerProfile />} />
                  </PageTransition>
                }
              />

              <Route
                path="/skill-gap"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<SkillGap />} />
                  </PageTransition>
                }
              />

              <Route
                path="/pipeline"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<Pipeline />} />
                  </PageTransition>
                }
              />

              {/* === DSA DASHBOARD (mobile-friendly list; playground stays desktop-only) === */}
              <Route
                path="/dsa"
                element={
                  <PageTransition>
                    <DSADashboard />
                  </PageTransition>
                }
              />

              <Route
                path="/my-reports"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<MyReports />} />
                  </PageTransition>
                }
              />
              <Route
                path="/shared/:reportId"
                element={
                  <PageTransition>
                    <SharedReport />
                  </PageTransition>
                }
              />
              <Route
                path="/about"
                element={
                  <PageTransition>
                    <About />
                  </PageTransition>
                }
              />
              <Route
                path="/privacy"
                element={
                  <PageTransition>
                    <PrivacyPolicy />
                  </PageTransition>
                }
              />
              <Route
                path="/security"
                element={
                  <PageTransition>
                    <Security />
                  </PageTransition>
                }
              />
              <Route
                path="/p/:resumeId"
                element={
                  <PageTransition>
                    <PublicResumeView />
                  </PageTransition>
                }
              />
              <Route
                path="/ai-transparency"
                element={
                  <PageTransition>
                    <AITransparency />
                  </PageTransition>
                }
              />
              {/* === TRACK 4: MONETIZATION ROUTES === */}
              <Route
                path="/pricing"
                element={
                  <PageTransition>
                    <Pricing />
                  </PageTransition>
                }
              />
              <Route
                path="/billing"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<Billing />} />
                  </PageTransition>
                }
              />
              <Route
                path="/terms"
                element={
                  <PageTransition>
                    <TermsAndConditions />
                  </PageTransition>
                }
              />
            </Route>

            {/* Isolated Routes: Completely drops away layout shell navigation features */}

            {/* === DSA PLAYGROUND — Fullscreen, no Navbar (mobile: stacked layout) === */}
            <Route
              path="/dsa/:slug"
              element={<DSAPlayground />}
            />

            <Route
              path="/login"
              element={
                <PageTransition>
                  <Login />
                </PageTransition>
              }
            />
            <Route
              path="/register"
              element={
                <PageTransition>
                  <Register />
                </PageTransition>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <PageTransition>
                  <ForgotPassword />
                </PageTransition>
              }
            />
            <Route
              path="/reset-password"
              element={
                <PageTransition>
                  <ResetPassword />
                </PageTransition>
              }
            />


            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AnimatePresence>
    </>
  );
}

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const resultRef = useRef(null);

  // === GLOBAL TACTILE SOUNDS ===
  useEffect(() => {
    const handleMouseOver = (e) => {
      if (e.target.closest('button, a, .dsa-tab, .dsa-testcase-pill, .dsa-problem-row')) {
        playHoverSound();
      }
    };
    const handleMouseDown = (e) => {
      if (e.target.closest('button, a, .dsa-tab, .dsa-testcase-pill, .dsa-problem-row')) {
        playClickSound();
      }
    };
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mousedown', handleMouseDown);
    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  // === HANDLERS ===
  const handleAnalysis = (data) => {
    setResult(data);
    setLoading(false);
    toast.success("✅ Analysis Complete!");
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 400);
  };

  const handleStartLoading = () => {
    setLoading(true);
    setResult(null);
  };

  const handleStopLoading = () => {
    setLoading(false);
  };

  const handleReset = () => {
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleExportPDF = async () => {
    const reportElement = document.querySelector(".result-card");
    if (!reportElement) {
      toast.error("⚠️ No report found to export!");
      return;
    }
    try {
      await exportElementToPDF(
        reportElement,
        `NeuraHire_Report_${new Date().toISOString().slice(0, 10)}.pdf`
      );
      toast.success("📄 PDF exported beautifully!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to export PDF");
    }
  };

  return (
    <HelmetProvider>
    <Router>
      <Sentry.ErrorBoundary fallback={<div style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}><h2>Something went wrong.</h2><p>Our team has been notified. Please refresh the page.</p></div>}>
        <AuthProvider>
          <SubscriptionProvider>
          <ErrorBoundary>
          <ResumeProvider>
            <LazyMotion features={domAnimation}>
              <div className="main-content">
                <Toaster 
                  position="bottom-center" 
                  containerStyle={{ zIndex: 999999 }}
                  toastOptions={{
                    style: {
                      background: '#09090b',
                      color: '#f8fafc',
                      border: '1px solid #27272a',
                      borderRadius: '8px',
                      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.8)',
                      fontSize: '0.85rem',
                      fontWeight: '500',
                      letterSpacing: '0.01em',
                    },
                    success: {
                      iconTheme: { primary: '#10b981', secondary: '#09090b' },
                    },
                    error: {
                      iconTheme: { primary: '#ef4444', secondary: '#09090b' },
                    },
                  }}
                />
                <UnderDevelopmentModal />
                <GlobalCommandPalette />
                <AnimatedRoutes
                  handleAnalysis={handleAnalysis}
                  handleStartLoading={handleStartLoading}
                  handleStopLoading={handleStopLoading}
                  handleReset={handleReset}
                  handleExportPDF={handleExportPDF}
                  loading={loading}
                  result={result}
                  resultRef={resultRef}
                />
              </div>
            </LazyMotion>
          </ResumeProvider>
          </ErrorBoundary>
          </SubscriptionProvider>
        </AuthProvider>
      </Sentry.ErrorBoundary>
    </Router>
    </HelmetProvider>
  );
}