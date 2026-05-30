// ==========================================
// ✅ NeuraHire App.jsx — Intelligent ScrollSpy Edition (with Gemini Streaming Support)
// ==========================================

import React, { useState, useRef, lazy, Suspense } from "react";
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
} from "react-router-dom";

// === COMPONENTS ===
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import StatsSection from "./components/StatsSection";
import HowItWorks from "./components/HowItWorks";
import UploadForm from "./components/UploadForm";
import ResultCard from "./components/ResultCard";
import SmartScoreDashboard from "./components/SmartScoreDashboard";
import SmartAISuggestions from "./components/SmartAISuggestions";
import TargetRoleOptimizer from "./components/TargetRoleOptimizer";
import CoverLetterCard from "./components/CoverLetterCard";
import FAQSection from "./components/FAQSection";
import TipsCarousel from "./components/TipsCarousel";
import AIResumeTips from "./components/AIResumeTips";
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

// === PAGES (LAZY-LOADED FOR CODE-SPLITTING) ===
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const MyReports = lazy(() => import("./pages/MyReports"));
const AIInterview = lazy(() => import("./pages/AIInterview"));
const ResumeStudio = lazy(() => import("./pages/ResumeStudio"));
const ResumeSection = lazy(() => import("./pages/ResumeSection"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CareerProfile = lazy(() => import("./pages/CareerProfile"));
const Opportunities = lazy(() => import("./pages/Opportunities"));
const Communications = lazy(() => import("./pages/Communications"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));


// === CONTEXTS ===
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ResumeProvider } from "./context/ResumeContext";
import ErrorBoundary from "./components/ErrorBoundary";

// === UTILS & STYLES ===
import { exportElementToPDF } from "./utils/exportPDF";
import { API_BASE } from "./config/api";
import "./global.css";

import "./styles/resumeStudio.css";
import "./styles/studioTemplates.css";
import "./styles/layout.css";
import "./styles/design-system.css";

// ==========================================
// 🌍 Global API Configuration (sourced from config/api.js)
// ==========================================
const API_BASE_URL = API_BASE;

// ==========================================
// PROTECTED ROUTE WRAPPER
// ==========================================
const ProtectedRoute = ({ element }) => {
  const { user } = useAuth();
  return user ? element : <Navigate to="/login" replace />;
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
  handleReset,
  handleExportPDF,
  loading,
  result,
  resultRef,
}) {
  const location = useLocation();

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
                    <div className="app-container">
                      <div className="home-background-system">
                        <HeroAurora />
                        <div className="home-content-layer">
                          {/* ✅ HERO section wrapped for ScrollSpy */}
                          <section id="hero">
                            <HeroSection />
                          </section>

                      <section id="how-it-works">
                        <HowItWorks />
                      </section>

                      {/* === ANALYZER SECTION WITH SKELETON === */}
                      <section id="analyzer" className="analyzer-section">
                        <Motion.h2
                          className="analyzer-title"
                          initial={{ opacity: 0, y: -20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.7 }}
                        >
                        </Motion.h2>

                        <Motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.7 }}
                        >
                          <UploadForm
                            onAnalyze={handleAnalysis}
                            onStartLoading={handleStartLoading}
                          />
                        </Motion.div>

                        {/* === Skeleton Loader (shows while analyzing) === */}
                        {loading && (
                          <Motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4 }}
                          >
                            <SkeletonLoader />
                          </Motion.div>
                        )}

                        {/* === Results Section (only after analysis complete) === */}
                        {!loading && result && (
                          <Motion.div
                            ref={resultRef}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                          >
                            <Motion.div
                              initial={{ opacity: 0, y: 30 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.6 }}
                            >
                              <SmartScoreDashboard analysis={result.data || result} />
                              <SmartMatchCard analysisId={(result.data || result)?.analysis_id || result?.analysis_id} />
                            </Motion.div>

                            <Motion.div
                              initial={{ opacity: 0, y: 40 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.6, delay: 0.2 }}
                            >
                              <TargetRoleOptimizer data={result} />
                              <CoverLetterCard
                                resumeText={JSON.stringify(result.data || result)}
                                defaultRole={(result.data?.recommended_roles || result?.recommended_roles || [])[0] || ""}
                              />
                            </Motion.div>

                            <Motion.div
                              initial={{ opacity: 0, y: 50 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.6, delay: 0.4 }}
                            >
                              <ResultCard
                                data={result}
                                onReset={handleReset}
                                onExportPDF={handleExportPDF}
                              />
                            </Motion.div>
                          </Motion.div>
                        )}
                      </section>

                      {/* === FAQ SECTION === */}
                      <FAQSection />

                      <section id="tips">
                        <TipsCarousel />
                      </section>

                      {/* <AIResumeTips /> */}

                      <section id="testimonials">
                        <Testimonials />
                      </section>

                      <Footer />

                      <BackToTop />

                      <Toaster 
                        position="bottom-center" 
                        containerStyle={{ zIndex: 999999 }}
                      />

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
                              width: "60px",
                              height: "60px",
                              borderRadius: "50%",
                              background:
                                "radial-gradient(circle,#7b61ff,#3b82f6)",
                            }}
                          />
                          <AIStatusMessages active={loading} />
                        </div>
                      )}
                        </div> {/* end home-content-layer */}
                      </div> {/* end home-background-system */}
                    </div>
                  </PageTransition>
                }
              />

              {/* === CORE DASHBOARD & ASSESSMENTS ROUTES === */}
              <Route
                path="/ai-interview"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<AIInterview apiBaseUrl={API_BASE_URL} />} />
                  </PageTransition>
                }
              />
              <Route
                path="/resume-studio"
                element={
                  <PageTransition>
                    <ProtectedRoute element={<ResumeStudio />} />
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
            </Route>

            {/* Isolated Routes: Completely drops away layout shell navigation features */}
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
              path="/terms"
              element={
                <PageTransition>
                  <TermsAndConditions />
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
    <Router>
      <AuthProvider>
        <ErrorBoundary>
          <ResumeProvider>
            <LazyMotion features={domAnimation}>
              <div className="main-content">
                <AnimatedRoutes
                  handleAnalysis={handleAnalysis}
                  handleStartLoading={handleStartLoading}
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
      </AuthProvider>
    </Router>
  );
}