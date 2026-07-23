import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  fetchCareerProfile,
  fetchResumeComparison,
  fetchCareerGoals,
  createCareerGoal,
  fetchMarketIntelligence,
  fetchWeeklyMissions,
  markMissionComplete,
  fetchAdaptiveSignals,
  fetchAchievements,
  fetchCareerStreak,
  fetchDailyBrief,
  fetchDsaProfile,
  fetchConnectedAccounts,
  connectAccounts
} from "../utils/apiClient";
import SkeletonLoader from "../components/SkeletonLoader";
import { useAuth } from "../context/AuthContext";
import { 
  TrendingUp, 
  ArrowRight, 
  BookOpen, 
  Award, 
  Code, 
  FileText, 
  Target, 
  Briefcase, 
  ExternalLink, 
  Calendar,
  AlertCircle,
  Activity,
  Plus,
  CheckCircle2,
  Lock,
  Trophy,
  Flame,
  Zap,
  Rocket,
  Shield,
  Star
} from "lucide-react";
import RecruiterSimulation from "../components/progression/RecruiterSimulation";
import ScoreHistoryChart from "../components/ScoreHistoryChart";

export default function CareerProfile() {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Resume Comparison State
  const [comparison, setComparison] = useState(null);
  const [compLoading, setCompLoading] = useState(false);
  const [comparePrevId, setComparePrevId] = useState("");
  const [compareCurrId, setCompareCurrId] = useState("");
  const [compStatus, setCompStatus] = useState("idle");
  const [compMessage, setCompMessage] = useState("");

  // Career Goals State (Day 21 Feature)
  const [goals, setGoals] = useState([]);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [newGoalRole, setNewGoalRole] = useState("");
  const [newGoalScore, setNewGoalScore] = useState(85);
  const [newGoalDeadline, setNewGoalDeadline] = useState("");
  const [showGoalForm, setShowGoalForm] = useState(false);


  // Market Intelligence State (Day 24 Feature)
  const [marketIntel, setMarketIntel] = useState(null);
  const [marketLoading, setMarketLoading] = useState(false);

  // Weekly Career Missions State (Day 25 Feature)
  const [missions, setMissions] = useState([]);
  const [missionsLoading, setMissionsLoading] = useState(false);

  // Adaptive Learning Signals State (Day 26 Feature)
  const [adaptiveSignals, setAdaptiveSignals] = useState(null);
  const [adaptiveLoading, setAdaptiveLoading] = useState(false);

  // Career Achievements State (Day 27 Feature)
  const [achievements, setAchievements] = useState([]);
  const [achievementsLoading, setAchievementsLoading] = useState(false);

  // Career Consistency Streaks State (Day 29 Feature)
  const [streak, setStreak] = useState(null);
  const [streakLoading, setStreakLoading] = useState(false);

  // DSA Progress State
  const [dsaProfile, setDsaProfile] = useState(null);
  const [dsaLoading, setDsaLoading] = useState(false);

  // Connected Accounts State
  const [connectedAccounts, setConnectedAccounts] = useState({ github_username: null, leetcode_username: null });
  const [ghInput, setGhInput] = useState("");
  const [lcInput, setLcInput] = useState("");
  const [connectingGh, setConnectingGh] = useState(false);
  const [connectingLc, setConnectingLc] = useState(false);

  // AI Daily Brief State (Day 30 Feature)
  const [dailyBrief, setDailyBrief] = useState(null);
  const [briefLoading, setBriefLoading] = useState(false);

  const loadDailyBrief = async () => {
    setBriefLoading(true);
    try {
      const res = await fetchDailyBrief();
      if (res && res.status === "success") {
        setDailyBrief(res.daily_brief);
      }
    } catch (err) {
      console.warn("Failed to load daily brief:", err);
    } finally {
      setBriefLoading(false);
    }
  };

  const loadData = async () => {
    try {
      const res = await fetchCareerProfile();
      if (res && res.data) {
        setProfileData(res.data);
        
        // Auto-select latest two analyses for comparison if available
        const timeline = res.data.resume_timeline || [];
        if (timeline.length >= 2) {
          setCompareCurrId(timeline[0].id.toString());
          setComparePrevId(timeline[1].id.toString());
        }
      } else {
        setError("Failed to load profile data.");
      }
    } catch (err) {
      console.error(err);
      setError("Error fetching career profile.");
    } finally {
      setLoading(false);
    }
  };

  const loadGoals = async () => {
    setGoalsLoading(true);
    try {
      const res = await fetchCareerGoals();
      if (res && res.status === "success") {
        setGoals(res.goals);
      }
    } catch (err) {
      console.warn("Failed to load goals:", err);
    } finally {
      setGoalsLoading(false);
    }
  };

  const loadMarketIntel = async () => {
    setMarketLoading(true);
    try {
      const res = await fetchMarketIntelligence();
      if (res && res.status === "success") {
        setMarketIntel(res.market_intelligence);
      }
    } catch (err) {
      console.warn("Failed to load market intelligence:", err);
    } finally {
      setMarketLoading(false);
    }
  };

  const loadMissions = async () => {
    setMissionsLoading(true);
    try {
      const res = await fetchWeeklyMissions();
      if (res && res.status === "success") {
        setMissions(res.missions);
      }
    } catch (err) {
      console.warn("Failed to load weekly missions:", err);
    } finally {
      setMissionsLoading(false);
    }
  };

  const loadAdaptiveSignals = async () => {
    setAdaptiveLoading(true);
    try {
      const res = await fetchAdaptiveSignals();
      if (res && res.status === "success") {
        setAdaptiveSignals(res.adaptive_signals);
      }
    } catch (err) {
      console.warn("Failed to load adaptive signals:", err);
    } finally {
      setAdaptiveLoading(false);
    }
  };

  const loadAchievements = async () => {
    setAchievementsLoading(true);
    try {
      const res = await fetchAchievements();
      if (res && res.status === "success") {
        setAchievements(res.achievements);
      }
    } catch (err) {
      console.warn("Failed to load achievements:", err);
    } finally {
      setAchievementsLoading(false);
    }
  };

  const loadStreak = async () => {
    setStreakLoading(true);
    try {
      const res = await fetchCareerStreak();
      if (res && res.status === "success") {
        setStreak(res.streak);
      }
    } catch (err) {
      console.warn("Failed to load career streak:", err);
    } finally {
      setStreakLoading(false);
    }
  };

  const loadDsaProfile = async () => {
    setDsaLoading(true);
    try {
      const res = await fetchDsaProfile();
      if (res && res.status === "success") {
        setDsaProfile(res.profile);
      }
    } catch (err) {
      console.warn("Failed to load DSA profile:", err);
    } finally {
      setDsaLoading(false);
    }
  };

  const loadConnectedAccounts = async () => {
    try {
      const res = await fetchConnectedAccounts();
      if (res && res.status === "success") {
        setConnectedAccounts(res.accounts);
        if (res.accounts.github_username) setGhInput(res.accounts.github_username);
        if (res.accounts.leetcode_username) setLcInput(res.accounts.leetcode_username);
      }
    } catch (err) {
      console.warn("Failed to load connected accounts:", err);
    }
  };

  const handleConnectGithub = async () => {
    if (!ghInput.trim()) return;
    setConnectingGh(true);
    try {
      const res = await connectAccounts({ github_username: ghInput.trim() });
      if (res.status === "success") {
        setConnectedAccounts(prev => ({ ...prev, github_username: ghInput.trim() }));
        loadDsaProfile();
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setConnectingGh(false);
    }
  };

  const handleConnectLeetcode = async () => {
    if (!lcInput.trim()) return;
    setConnectingLc(true);
    try {
      const res = await connectAccounts({ leetcode_username: lcInput.trim() });
      if (res.status === "success") {
        setConnectedAccounts(prev => ({ ...prev, leetcode_username: lcInput.trim() }));
        loadDsaProfile();
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setConnectingLc(false);
    }
  };

  const handleCompleteMission = async (missionId) => {
    try {
      const res = await markMissionComplete(missionId);
      if (res && res.status === "success") {
        // Reload weekly missions, adaptive signals to sync completion rewards
        loadMissions();
        loadAdaptiveSignals();
        loadAchievements(); // Sync achievements vault on completion!
        loadStreak(); // Sync career streak on completion!
        loadDailyBrief(); // Sync daily brief on completion!
      }
    } catch (err) {
      console.error("Failed to complete mission:", err);
    }
  };

  useEffect(() => {
    loadData();
    loadGoals();
    loadMarketIntel();
    loadMissions();
    loadAdaptiveSignals();
    loadAchievements(); // Load achievements on mount!
    loadStreak(); // Load career streak on mount!
    loadDailyBrief(); // Load daily brief on mount!
    loadDsaProfile();
    loadConnectedAccounts();
  }, []);

  // Fetch comparison when selected IDs change
  useEffect(() => {
    async function loadComparison() {
      const timeline = profileData?.resume_timeline || [];
      if (timeline.length === 0) {
        setCompStatus("no_history");
        setComparison(null);
        return;
      }
      if (timeline.length === 1) {
        setCompStatus("single_version");
        setComparison(null);
        return;
      }

      if (comparePrevId && compareCurrId) {
        setCompLoading(true);
        try {
          const res = await fetchResumeComparison(Number(comparePrevId), Number(compareCurrId));
          if (res) {
            setCompStatus(res.status);
            setCompMessage(res.message || "");
            if (res.status === "success") {
              setComparison(res.comparison);
            } else {
              setComparison(null);
            }
          }
        } catch (err) {
          console.warn("Failed to load comparison:", err);
          setCompStatus("error");
          setCompMessage("Error loading comparison");
        } finally {
          setCompLoading(false);
        }
      }
    }
    loadComparison();
  }, [comparePrevId, compareCurrId, profileData]);

  // Handle career goal creation
  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!newGoalRole) return;
    try {
      const res = await createCareerGoal({
        target_role: newGoalRole,
        target_score: Number(newGoalScore),
        deadline: newGoalDeadline || null
      });
      if (res && res.status === "success") {
        setNewGoalRole("");
        setNewGoalScore(85);
        setNewGoalDeadline("");
        setShowGoalForm(false);
        loadGoals();
        loadStreak(); // Sync streak on goal creation!
        loadDailyBrief(); // Sync daily brief on goal creation!
      }
    } catch (err) {
      console.error("Failed to create goal:", err);
    }
  };

  if (loading) {
    return (
      <div className="career-profile-page" style={{ paddingTop: "100px", minHeight: "100vh", padding: "100px 2rem 2rem", background: "#0a0a0f", color: "#d1d5db" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          <SkeletonLoader />
        </div>
      </div>
    );
  }

  // Graceful fallback if data unavailable
  const safeData = profileData || {
    snapshot: { career_readiness: 0, avg_smart_match: 0, top_roles: [], confidence_trend: "N/A" },
    skills_intelligence: { top_skills: [], skill_frequency: {}, growth_estimate: "N/A" },
    resume_timeline: [],
    learning_recommendations: [],
    user_info: { bio: "Welcome!", linkedin: "", github: "" },
    growth_insights: {
      next_best_actions: [],
      readiness_projection: { current: 0, projected: 0, confidence: "Low" },
      career_momentum: { status: "N/A", reason: "Upload a resume for career intelligence to calculate momentum." }
    },
    career_journey: {
      growth_story: "Welcome to NeuraHire! Start by uploading your resume for career intelligence to begin your professional growth story.",
      milestones: [
        {
          title: "Welcome to NeuraHire",
          date: new Date().toISOString().split("T")[0],
          description: "Your AI-powered career memory is initialized and ready to track your growth."
        }
      ],
      badges: ["Career Explorer"]
    }
  };

  const { snapshot, skills_intelligence, resume_timeline, learning_recommendations, user_info, growth_insights, career_journey } = safeData;

  const getConsistencyAdvice = (currentStreak) => {
    if (currentStreak === 0) {
      return "Unlock your career habit loop! Upload a resume for career intelligence or complete a mission to activate your trajectory.";
    }
    if (currentStreak < 3) {
      return "Habit loop activated! Perform another consistent action tomorrow to lock in the Catalyst badge.";
    }
    if (currentStreak < 7) {
      return "Exceptional consistency! Your career trajectory is building beautiful, unstoppable momentum.";
    }
    return "Legendary streak! NeuraHire Coach predicts an exponential readiness leap. You are a career champion!";
  };

  const userName = user?.name ? user.name.split(" ")[0].toUpperCase() : "CHAMP";
  const mainRole = snapshot.top_roles.length > 0 && snapshot.top_roles[0] !== "Get started by uploading your resume for career intelligence!"
    ? snapshot.top_roles[0] 
    : "Data & ML Engineer";
  
  const isImproving = growth_insights?.career_momentum?.status === "Improving";
  
  // Hero Personalized Text
  const heroSubtext = isImproving
    ? `Excellent progress! Focusing on key gaps will secure your next role as an expert ${mainRole}.`
    : `Focus on mastering key gaps and projects to accelerate your transition into ${mainRole} roles.`;

  // Dynamic values mapped for Phase 5 action badges
  const getActionBadges = (action) => {
    const actLower = action.toLowerCase();
    if (actLower.includes("python") || actLower.includes("ml") || actLower.includes("machine learning")) {
      return { impact: "+8%", difficulty: "High", time: "4 weeks", color: "#8b5cf6" };
    } else if (actLower.includes("sql") || actLower.includes("tableau") || actLower.includes("power bi") || actLower.includes("dashboard")) {
      return { impact: "+6%", difficulty: "Medium", time: "2 weeks", color: "#6366f1" };
    } else {
      return { impact: "+3%", difficulty: "Low", time: "1 week", color: "#10b981" };
    }
  };

  return (
    <div className="career-profile-page cp-page" style={{
      paddingTop: "100px",
      minHeight: "100vh",
      padding: "100px 2rem 2rem",
      background: "radial-gradient(ellipse at top, #0f101f 0%, #030305 100%)", 
      color: "#d1d5db",
      fontFamily: "'Inter', sans-serif"
    }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        
        {error && (
          <div style={{ 
            background: "rgba(239,68,68,0.08)", 
            border: "1px solid rgba(239,68,68,0.2)", 
            color: "#fca5a5", 
            padding: "1rem", 
            borderRadius: "12px", 
            marginBottom: "2rem",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            <AlertCircle size={18} />
            <span>{error} (Offline mode activated)</span>
          </div>
        )}

        {/* ── Personalized Hero ── */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{ 
            background: "linear-gradient(135deg, rgba(99,102,241,0.06) 0%, rgba(139,92,246,0.03) 100%)",
            border: "1px solid rgba(255,255,255,0.05)",
            padding: "3rem 2.5rem",
            borderRadius: "24px",
            marginBottom: "2.5rem",
            position: "relative",
            overflow: "hidden"
          }}
        >
          <div style={{
            position: "absolute",
            width: "300px",
            height: "300px",
            background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
            top: "-150px",
            right: "-50px",
            zIndex: 0
          }} />

          <div style={{ position: "relative", zIndex: 1 }}>
            <span style={{ 
              background: "linear-gradient(90deg, #8b5cf6, #6366f1)", 
              WebkitBackgroundClip: "text", 
              WebkitTextFillColor: "transparent",
              fontWeight: "800",
              fontSize: "0.95rem",
              letterSpacing: "0.15em",
              textTransform: "uppercase"
            }}>
              AI Career Coach
            </span>
            <h1 style={{ 
              fontSize: "2.8rem", 
              fontWeight: "800", 
              color: "#fff", 
              marginTop: "0.5rem", 
              marginBottom: "1rem",
              letterSpacing: "-0.02em",
              lineHeight: 1.1
            }}>
              {userName}, focus on {mainRole === "Get started by uploading your resume for career intelligence!" ? "your core skills" : mainRole} acceleration
            </h1>
            <p style={{ fontSize: "1.2rem", color: "#a1a1aa", maxWidth: "800px", lineHeight: "1.6" }}>
              {heroSubtext}
            </p>

            <div style={{ display: "flex", gap: "1.5rem", marginTop: "2rem", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyCenter: "center", fontSize: "1.25rem", color: "#fff", fontWeight: "bold" }}>
                  <span style={{ margin: "auto" }}>{user?.name ? user.name[0].toUpperCase() : "U"}</span>
                </div>
                <div>
                  <div style={{ color: "#fff", fontWeight: "600" }}>{user?.name || "User Profile"}</div>
                  <div style={{ color: "#71717a", fontSize: "0.85rem" }}>{user_info.bio}</div>
                </div>
              </div>

              {(user_info.linkedin || user_info.github) && <div style={{ height: "24px", width: "1px", background: "rgba(255,255,255,0.1)" }} />}

              <div style={{ display: "flex", gap: "1rem" }}>
                {user_info.linkedin && (
                  <a href={user_info.linkedin} target="_blank" rel="noreferrer" style={{ 
                    color: "#a1a1aa", 
                    textDecoration: "none", 
                    fontSize: "0.9rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    transition: "color 0.2s"
                  }} onMouseOver={e => e.target.style.color = "#6366f1"} onMouseOut={e => e.target.style.color = "#a1a1aa"}>
                    LinkedIn <ExternalLink size={12} />
                  </a>
                )}
                {user_info.github && (
                  <a href={user_info.github} target="_blank" rel="noreferrer" style={{ 
                    color: "#a1a1aa", 
                    textDecoration: "none", 
                    fontSize: "0.9rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    transition: "color 0.2s"
                  }} onMouseOver={e => e.target.style.color = "#6366f1"} onMouseOut={e => e.target.style.color = "#a1a1aa"}>
                    GitHub <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── Day 30: AI Daily Brief Card (Dashboard Overload Reduction) ── */}
        {dailyBrief && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{
              background: "linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.05) 100%)",
              border: "1px solid rgba(99, 102, 241, 0.25)",
              boxShadow: "0 8px 32px rgba(99, 102, 241, 0.1)",
              borderRadius: "24px",
              padding: "2.5rem",
              marginBottom: "2.5rem",
              position: "relative",
              overflow: "hidden"
            }}
          >
            {/* Header / Meta */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem", borderBottom: "1px solid rgba(255, 255, 255, 0.05)", paddingBottom: "1.5rem" }}>
              <div>
                <span style={{ 
                  background: "rgba(99, 102, 241, 0.15)",
                  color: "#a5b4fc",
                  padding: "0.35rem 0.85rem",
                  borderRadius: "50px",
                  fontSize: "0.8rem",
                  fontWeight: "600",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.35rem"
                }}>
                  <Zap size={12} /> AI Copilot Daily Brief
                </span>
                <h2 style={{ fontSize: "2.2rem", fontWeight: "800", color: "#fff", marginTop: "0.75rem", marginBottom: 0, letterSpacing: "-0.02em" }}>
                  {dailyBrief.greeting}
                </h2>
              </div>
              
              {/* Streak Pill */}
              <div style={{
                background: "rgba(249, 115, 22, 0.08)",
                border: "1px solid rgba(249, 115, 22, 0.25)",
                borderRadius: "16px",
                padding: "0.75rem 1.25rem",
                display: "flex",
                alignItems: "center",
                gap: "0.75rem"
              }}>
                <Flame size={24} style={{ color: "#f97316", filter: "drop-shadow(0 0 8px rgba(249,115,22,0.5))" }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "#a1a1aa", textTransform: "uppercase", fontWeight: "600", letterSpacing: "0.05em" }}>Current Streak</div>
                  <div style={{ fontSize: "1.2rem", fontWeight: "800", color: "#fff" }}>
                    {dailyBrief.current_streak} Days <span style={{ fontSize: "0.85rem", color: "#71717a", fontWeight: "normal" }}>(Max: {dailyBrief.longest_streak})</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Aggregated Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
              {/* Focus */}
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", padding: "1.5rem", borderRadius: "18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <Target size={18} style={{ color: "#6366f1" }} />
                  <span style={{ fontSize: "0.85rem", color: "#a1a1aa", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Today's Focus</span>
                </div>
                <div style={{ fontSize: "1.05rem", fontWeight: "700", color: "#fff", lineHeight: "1.4" }}>
                  {dailyBrief.current_focus}
                </div>
              </div>

              {/* Opportunity */}
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", padding: "1.5rem", borderRadius: "18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <Rocket size={18} style={{ color: "#8b5cf6" }} />
                  <span style={{ fontSize: "0.85rem", color: "#a1a1aa", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Top Opportunity</span>
                </div>
                <div style={{ fontSize: "1.05rem", fontWeight: "700", color: "#fff", lineHeight: "1.4" }}>
                  {dailyBrief.biggest_opportunity}
                </div>
              </div>

              {/* Next Action */}
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", padding: "1.5rem", borderRadius: "18px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <ArrowRight size={18} style={{ color: "#10b981" }} />
                  <span style={{ fontSize: "0.85rem", color: "#a1a1aa", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Next Best Action</span>
                </div>
                <div style={{ fontSize: "1.05rem", fontWeight: "700", color: "#fff", lineHeight: "1.4" }}>
                  {dailyBrief.next_action}
                </div>
              </div>
            </div>

            {/* Streak & Coach Updates */}
            <div style={{ background: "rgba(249,115,22,0.03)", border: "1px solid rgba(249,115,22,0.12)", padding: "1.25rem 1.5rem", borderRadius: "16px", display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: dailyBrief.priority_alerts && dailyBrief.priority_alerts.length > 0 ? "2rem" : 0 }}>
              <Flame size={20} style={{ color: "#f97316" }} />
              <div style={{ fontSize: "0.95rem", color: "#ffd8be", lineHeight: "1.5" }}>
                {dailyBrief.streak_update}
              </div>
            </div>

            {/* Critical High Priority Alerts */}
            {dailyBrief.priority_alerts && dailyBrief.priority_alerts.length > 0 && (
              <div style={{ marginTop: "1.5rem" }}>
                <h4 style={{ fontSize: "0.9rem", color: "#fda4af", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <AlertCircle size={16} /> Urgent Attention Needed ({dailyBrief.priority_alerts.length})
                </h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {dailyBrief.priority_alerts.map((alert, idx) => (
                    <div key={idx} style={{ background: "rgba(244,63,94,0.04)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: "14px", padding: "1.25rem" }}>
                      <div style={{ fontSize: "1rem", fontWeight: "700", color: "#fff", marginBottom: "0.25rem" }}>
                        {alert.title}
                      </div>
                      <div style={{ fontSize: "0.9rem", color: "#e2e8f0", marginBottom: "0.75rem", lineHeight: "1.4" }}>
                        {alert.message}
                      </div>
                      <div style={{ fontSize: "0.85rem", color: "#a5b4fc", display: "flex", gap: "0.25rem", alignItems: "center", fontWeight: "600" }}>
                        <Zap size={12} /> <span style={{ textTransform: "uppercase", letterSpacing: "0.03em" }}>Why this matters:</span> {alert.why_this_matters}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}


        {/* ── Market Intelligence Section (Day 24) ── */}
        <motion.section 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          style={{ 
            background: "rgba(255,255,255,0.02)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            padding: "2.5rem 2rem", 
            borderRadius: "24px",
            marginBottom: "2.5rem"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Activity size={20} style={{ color: "#3b82f6" }} />
                <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Market Intelligence Tracker</h2>
              </div>
              <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>
                Your verified competencies mapped against a curated market-demand snapshot for your target role.
              </p>
            </div>
            {marketIntel && (
              <span style={{ 
                background: "rgba(59,130,246,0.1)", 
                border: "1px solid rgba(59,130,246,0.3)", 
                color: "#60a5fa", 
                padding: "0.35rem 0.8rem", 
                borderRadius: "8px", 
                fontSize: "0.8rem", 
                fontWeight: "700" 
              }}>
                📈 {marketIntel.demand_signal} Demand
                <span style={{ display: "block", fontSize: "0.62rem", fontWeight: "500", color: "#64748b", marginTop: "2px" }}>
                  Curated snapshot — not live data
                </span>
              </span>
            )}
          </div>

          {marketLoading ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "#71717a" }}>Loading market snapshot...</div>
          ) : !marketIntel ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "#71717a", background: "rgba(255,255,255,0.01)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.03)" }}>
              Define your career goals or upload your resume to enable competitive market intelligence tracking.
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
              {/* Left Column: Match Score & Signals */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", padding: "1.5rem", borderRadius: "16px" }}>
                <h3 style={{ color: "#fff", fontSize: "1.1rem", fontWeight: "600", margin: 0 }}>Matching Opportunity Score</h3>
                <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
                  <div style={{ position: "relative", width: "80px", height: "80px", borderRadius: "50%", background: "conic-gradient(#3b82f6 0%, #3b82f6 " + marketIntel.opportunity_score + "%, rgba(255,255,255,0.06) " + marketIntel.opportunity_score + "%, rgba(255,255,255,0.06) 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ width: "68px", height: "68px", borderRadius: "50%", background: "#0f0f15", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "bold", fontSize: "1.25rem" }}>
                      {marketIntel.opportunity_score}%
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: "0.85rem", color: "#71717a", display: "block" }}>Target Role</span>
                    <span style={{ fontSize: "1.1rem", fontWeight: "bold", color: "#fff" }}>{marketIntel.target_role}</span>
                  </div>
                </div>
                
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "1rem" }}>
                  <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "#3b82f6", display: "block", letterSpacing: "0.05em" }}>Market Career Signal</span>
                  <p style={{ fontSize: "0.88rem", color: "#d1d5db", margin: "0.25rem 0 0", lineHeight: "1.4" }}>
                    "{marketIntel.career_signal}"
                  </p>
                </div>
              </div>

              {/* Right Column: Comparative Grid */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <div>
                  <h4 style={{ color: "#fff", fontSize: "0.95rem", fontWeight: "600", marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981" }} />
                    Verified Market Strengths ({marketIntel.strong_skills.length})
                  </h4>
                  {marketIntel.strong_skills.length === 0 ? (
                    <p style={{ fontSize: "0.85rem", color: "#71717a", margin: 0 }}>No verified matching market skills detected yet.</p>
                  ) : (
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      {marketIntel.strong_skills.map((s, idx) => (
                        <span key={idx} style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", color: "#34d399", padding: "0.25rem 0.6rem", borderRadius: "6px", fontSize: "0.8rem", fontWeight: "600" }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 style={{ color: "#fff", fontSize: "0.95rem", fontWeight: "600", marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ef4444" }} />
                    Identified Market Gaps to Bridge ({marketIntel.market_gaps.length})
                  </h4>
                  {marketIntel.market_gaps.length === 0 ? (
                    <p style={{ fontSize: "0.85rem", color: "#71717a", margin: 0 }}>Outstanding! You have bridged all monitored market tech gaps.</p>
                  ) : (
                    <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                      {marketIntel.market_gaps.map((s, idx) => (
                        <span key={idx} style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "0.25rem 0.6rem", borderRadius: "6px", fontSize: "0.8rem", fontWeight: "600" }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.section>

        {/* ── Weekly Mission Center (Day 25) ── */}
        <motion.section 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14 }}
          style={{ 
            background: "rgba(255,255,255,0.02)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            padding: "2.5rem 2rem", 
            borderRadius: "24px",
            marginBottom: "2.5rem"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Target size={20} style={{ color: "#818cf8" }} />
                <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Weekly Mission Center</h2>
              </div>
              <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>
                Time-boxed actionable achievements powered by your AI career coach to bridge target role gaps.
              </p>
            </div>
            {missions.length > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <span style={{ fontSize: "0.85rem", color: "#a1a1aa" }}>
                  Weekly Progress: {missions.filter(m => m.completed).length} / {missions.length}
                </span>
                <div style={{ width: "120px", height: "8px", background: "rgba(255,255,255,0.06)", borderRadius: "99px", overflow: "hidden" }}>
                  <div style={{ width: `${(missions.filter(m => m.completed).length / missions.length) * 100}%`, height: "100%", background: "#818cf8", transition: "width 0.4s ease" }} />
                </div>
              </div>
            )}
          </div>

          {/* Adaptive Learning Signals Header Bar (Day 26 Feature) */}
          {adaptiveSignals && (
            <div 
              style={{
                background: "rgba(129,140,248,0.03)",
                border: "1px solid rgba(129,140,248,0.15)",
                borderRadius: "16px",
                padding: "1.25rem 1.5rem",
                marginBottom: "2rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "1.5rem",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <div style={{ flex: "1 1 450px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
                  <span style={{ background: "rgba(129,140,248,0.15)", color: "#a5b4fc", fontSize: "0.75rem", fontWeight: "700", padding: "0.25rem 0.5rem", borderRadius: "99px", textTransform: "uppercase" }}>
                    AI Adaptive Engine
                  </span>
                  <span style={{ color: "#fff", fontSize: "0.95rem", fontWeight: "600" }}>
                    Learning Persona: {adaptiveSignals.learning_style}
                  </span>
                </div>
                <p style={{ color: "#a1a1aa", fontSize: "0.85rem", margin: 0, lineHeight: "1.4" }}>
                  🧠 <strong style={{ color: "#d1d5db" }}>Coach Analysis:</strong> {adaptiveSignals.persona}
                </p>
              </div>

              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
                <div style={{ textAlign: "right" }}>
                  <span style={{ display: "block", fontSize: "0.75rem", color: "#71717a", textTransform: "uppercase", fontWeight: "700" }}>
                    Coaching Focus
                  </span>
                  <span style={{ fontSize: "0.9rem", color: "#f4f4f5", fontWeight: "600" }}>
                    {adaptiveSignals.engagement_focus}
                  </span>
                </div>
                <div style={{ width: "1px", height: "30px", background: "rgba(255,255,255,0.08)" }} />
                <div style={{ textAlign: "right" }}>
                  <span style={{ display: "block", fontSize: "0.75rem", color: "#71717a", textTransform: "uppercase", fontWeight: "700" }}>
                    Dynamic Adaptation
                  </span>
                  <span style={{ fontSize: "0.9rem", color: "#a5b4fc", fontWeight: "600" }}>
                    {adaptiveSignals.recommendation_adjustments}
                  </span>
                </div>
              </div>
            </div>
          )}

          {missionsLoading ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "#71717a" }}>Indexing weekly micro-targets...</div>
          ) : missions.length === 0 ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "#71717a", background: "rgba(255,255,255,0.01)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.03)" }}>
              No active weekly missions generated. Complete a target role goal to enable time-boxed training pathways.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {missions.map((mission) => {
                const isCompleted = mission.completed;
                const diffColor = mission.difficulty === "Easy" ? "#10b981" : mission.difficulty === "Medium" ? "#3b82f6" : "#818cf8";
                const diffBg = mission.difficulty === "Easy" ? "rgba(16,185,129,0.1)" : mission.difficulty === "Medium" ? "rgba(59,130,246,0.1)" : "rgba(129,140,248,0.1)";

                return (
                  <div 
                    key={mission.id}
                    style={{ 
                      display: "flex", 
                      alignItems: "flex-start", 
                      justifyContent: "space-between", 
                      flexWrap: "wrap",
                      gap: "1.5rem", 
                      padding: "1.5rem", 
                      borderRadius: "16px", 
                      background: isCompleted ? "rgba(255,255,255,0.01)" : "rgba(255,255,255,0.02)", 
                      border: isCompleted ? "1px solid rgba(255,255,255,0.03)" : "1px solid rgba(255,255,255,0.07)",
                      opacity: isCompleted ? 0.75 : 1,
                      transition: "all 0.3s ease"
                    }}
                  >
                    <div style={{ flex: "1 1 500px", display: "flex", gap: "1rem" }}>
                      <div style={{ marginTop: "0.2rem" }}>
                        {isCompleted ? (
                          <CheckCircle2 size={22} style={{ color: "#10b981" }} />
                        ) : (
                          <div style={{ width: "20px", height: "20px", borderRadius: "4px", border: "2px solid #71717a", cursor: "pointer" }} onClick={() => handleCompleteMission(mission.id)} />
                        )}
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                          <span style={{ 
                            fontSize: "1.1rem", 
                            fontWeight: "600", 
                            color: isCompleted ? "#a1a1aa" : "#fff",
                            textDecoration: isCompleted ? "line-through" : "none"
                          }}>
                            {mission.title}
                          </span>
                          
                          <span style={{ background: diffBg, border: `1px solid ${diffBg}`, color: diffColor, padding: "0.15rem 0.5rem", borderRadius: "6px", fontSize: "0.75rem", fontWeight: "700" }}>
                            {mission.difficulty}
                          </span>
                          
                          <span style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", color: "#d1d5db", padding: "0.15rem 0.5rem", borderRadius: "6px", fontSize: "0.75rem" }}>
                            ⏱️ {mission.estimated_time}
                          </span>

                          <span style={{ background: "rgba(129,140,248,0.1)", border: "1px solid rgba(129,140,248,0.2)", color: "#a5b4fc", padding: "0.15rem 0.5rem", borderRadius: "6px", fontSize: "0.75rem", fontWeight: "700" }}>
                            ⭐ Impact: {mission.mission_score}/100
                          </span>
                        </div>

                        <p style={{ color: "#a1a1aa", fontSize: "0.9rem", margin: 0, lineHeight: "1.4" }}>
                          <strong style={{ color: "#d1d5db" }}>Context:</strong> {mission.reason}
                        </p>
                        
                        <p style={{ color: "#818cf8", fontSize: "0.85rem", margin: 0, lineHeight: "1.4" }}>
                          🚀 <strong style={{ color: "#a5b4fc" }}>Impact Reward:</strong> {mission.impact}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center" }}>
                      {!isCompleted ? (
                        <button
                          onClick={() => handleCompleteMission(mission.id)}
                          style={{
                            background: "rgba(129,140,248,0.1)",
                            border: "1px solid rgba(129,140,248,0.3)",
                            color: "#a5b4fc",
                            padding: "0.5rem 1rem",
                            borderRadius: "8px",
                            fontWeight: "600",
                            fontSize: "0.85rem",
                            cursor: "pointer",
                            transition: "all 0.2s ease"
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#818cf8";
                            e.currentTarget.style.color = "#fff";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = "rgba(129,140,248,0.1)";
                            e.currentTarget.style.color = "#a5b4fc";
                          }}
                        >
                          Complete
                        </button>
                      ) : (
                        <span style={{ fontSize: "0.8rem", color: "#71717a", fontStyle: "italic" }}>
                          Completed on {mission.completed_at ? new Date(mission.completed_at).toLocaleDateString() : ""}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.section>

        {/* ── Career Journey Ledger ── */}
        <motion.section 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          style={{ 
            background: "rgba(255,255,255,0.02)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            padding: "2.5rem 2rem", 
            borderRadius: "24px",
            marginBottom: "2.5rem"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Award size={20} style={{ color: "#f59e0b" }} />
                <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Career Journey Ledger</h2>
              </div>
              <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>A unified historical ledger mapping your professional transitions and AI achievements.</p>
            </div>
            
            {/* Progress Badges */}
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {career_journey?.badges ? career_journey.badges.map((badge, idx) => (
                <span key={idx} style={{ 
                  background: "rgba(245,158,11,0.08)", 
                  border: "1px solid rgba(245,158,11,0.15)",
                  color: "#f59e0b", 
                  padding: "0.35rem 0.75rem", 
                  borderRadius: "8px", 
                  fontSize: "0.8rem", 
                  fontWeight: "700",
                  letterSpacing: "0.02em"
                }}>
                  🏅 {badge}
                </span>
              )) : (
                <span style={{ color: "#71717a" }}>Explorer</span>
              )}
            </div>
          </div>

          {/* Growth Story Narrative Frame */}
          <div style={{ 
            background: "linear-gradient(90deg, rgba(99,102,241,0.04) 0%, rgba(16,185,129,0.02) 100%)",
            border: "1px solid rgba(255,255,255,0.03)", 
            padding: "1.5rem 1.75rem", 
            borderRadius: "16px", 
            marginBottom: "2.5rem"
          }}>
            <h4 style={{ color: "#818cf8", margin: "0 0 0.5rem", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Growth Story</h4>
            <p style={{ color: "#e2e8f0", fontSize: "1.1rem", lineHeight: "1.6", margin: 0, fontWeight: "500" }}>
              "{career_journey?.growth_story || "Initial mapping track established."}"
            </p>
          </div>

          {/* Milestones Stacked Timeline */}
          <div>
            <h3 style={{ color: "#fff", fontSize: "1.1rem", fontWeight: "600", marginBottom: "1.5rem" }}>Key Milestones Achieved</h3>
            <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
              {career_journey?.milestones && career_journey.milestones.map((milestone, idx) => (
                <div key={idx} style={{ 
                  background: "rgba(255,255,255,0.01)", 
                  border: "1px solid rgba(255,255,255,0.03)", 
                  padding: "1.5rem", 
                  borderRadius: "16px",
                  position: "relative"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                    <span style={{ color: "#fff", fontWeight: "600", fontSize: "1rem" }}>{milestone.title}</span>
                    <span style={{ color: "#71717a", fontSize: "0.8rem" }}>{milestone.date}</span>
                  </div>
                  <p style={{ color: "#9ca3af", fontSize: "0.85rem", lineHeight: "1.5", margin: 0 }}>{milestone.description}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* ── Day 27: Career Achievement Vault ── */}
        <motion.section 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{ 
            background: "linear-gradient(135deg, rgba(245,158,11,0.02) 0%, rgba(139,92,246,0.01) 100%)",
            border: "1px solid rgba(245,158,11,0.15)",
            padding: "2.5rem 2rem", 
            borderRadius: "24px",
            marginBottom: "2.5rem",
            boxShadow: "0 4px 20px rgba(0,0,0,0.15)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Trophy size={22} style={{ color: "#f59e0b" }} />
                <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Career Achievement Vault</h2>
              </div>
              <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>
                Earn badges and unlock career progression medals by reaching major professional milestones.
              </p>
            </div>

            {achievements.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem" }}>
                <span style={{ 
                  background: "rgba(245,158,11,0.1)", 
                  border: "1px solid rgba(245,158,11,0.3)", 
                  color: "#f59e0b", 
                  padding: "0.35rem 0.8rem", 
                  borderRadius: "8px", 
                  fontSize: "0.8rem", 
                  fontWeight: "700" 
                }}>
                  🏆 {achievements.length} / 7 Badges Unlocked
                </span>
                <span style={{ fontSize: "0.75rem", color: "#a1a1aa" }}>
                  Level: {achievements.length === 7 ? "Grandmaster" : achievements.length >= 5 ? "Elite Accelerator" : achievements.length >= 3 ? "Consistent Specialist" : "Explorer"}
                </span>
              </div>
            )}
          </div>

          {achievementsLoading ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "#71717a" }}>Opening achievement vault...</div>
          ) : (
            <div>
              {/* Grandmaster Progress Bar */}
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "16px", padding: "1rem 1.5rem", marginBottom: "2rem", display: "flex", alignItems: "center", justifySpaceBetween: "space-between", flexWrap: "wrap", gap: "1rem" }}>
                <div style={{ flex: "1 1 300px" }}>
                  <span style={{ fontSize: "0.8rem", textTransform: "uppercase", fontWeight: "700", color: "#a1a1aa", display: "block", letterSpacing: "0.05em", marginBottom: "0.35rem" }}>
                    Grandmaster Roadmap Progress
                  </span>
                  <div style={{ width: "100%", height: "10px", background: "rgba(255,255,255,0.06)", borderRadius: "99px", overflow: "hidden" }}>
                    <div style={{ width: `${(achievements.length / 7) * 100}%`, height: "100%", background: "linear-gradient(90deg, #f59e0b, #e0a96d)", transition: "width 0.6s ease" }} />
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ fontSize: "0.75rem", color: "#71717a", display: "block", textTransform: "uppercase" }}>Completion</span>
                  <span style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#f59e0b" }}>{Math.round((achievements.length / 7) * 100)}%</span>
                </div>
              </div>

              {/* Grid of achievements */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.5rem" }}>
                {[
                  {
                    type: "first_upload",
                    title: "Launch Sequence Initiated",
                    description: "Uploaded your first resume and established your career launchpad.",
                    rarity: "Common",
                    badge_icon: "rocket",
                    hint: "Upload your first resume in the analyzer to unlock."
                  },
                  {
                    type: "smart_match_80",
                    title: "Elite Target Alignment",
                    description: "Achieved a compatibility match score above 80% for a target role.",
                    rarity: "Rare",
                    badge_icon: "target",
                    hint: "Reach a Smart Match score of 80% or higher in any goal or analysis."
                  },
                  {
                    type: "missions_completed",
                    title: "Execution Specialist",
                    description: "Completed 3 or more weekly career accelerator micro-missions.",
                    rarity: "Rare",
                    badge_icon: "check-circle",
                    hint: "Mark 3 weekly missions as completed in the Mission Center."
                  },
                  {
                    type: "momentum_improving",
                    title: "Career Hyperdrive",
                    description: "Unlocked an improving or accelerating career growth momentum trajectory.",
                    rarity: "Epic",
                    badge_icon: "zap",
                    hint: "Increase your match scores or trigger positive growth momentum."
                  },
                  {
                    type: "sql_added",
                    title: "Structured Query Commander",
                    description: "Successfully added SQL or data querying proficiencies to your resume inventory.",
                    rarity: "Common",
                    badge_icon: "database",
                    hint: "Include SQL in your parsed skills summary or resume."
                  },
                  {
                    type: "goal_completed",
                    title: "Summit Conquered",
                    description: "Fully met or exceeded the requirements of a defined career target goal.",
                    rarity: "Legendary",
                    badge_icon: "trophy",
                    hint: "Meet the target score for any defined career goal."
                  },
                  {
                    type: "streak_10",
                    title: "Unstoppable Learner",
                    description: "Maintained a high-frequency learning or profile iteration streak.",
                    rarity: "Legendary",
                    badge_icon: "flame",
                    hint: "Complete 3 uploads or 3 weekly missions to prove your consistency."
                  }
                ].map((item) => {
                  const unlockedData = achievements.find(a => a.type === item.type);
                  const isUnlocked = !!unlockedData;

                  // Dynamic Badge Render mapping
                  const renderIcon = (iconName, unlockedColor) => {
                    const iconStyle = { color: isUnlocked ? unlockedColor : "#4b5563", width: "24px", height: "24px" };
                    if (iconName === "rocket") return <Rocket {...iconStyle} />;
                    if (iconName === "target") return <Target {...iconStyle} />;
                    if (iconName === "check-circle") return <CheckCircle2 {...iconStyle} />;
                    if (iconName === "zap") return <Zap {...iconStyle} />;
                    if (iconName === "database") return <Code {...iconStyle} />;
                    if (iconName === "trophy") return <Trophy {...iconStyle} />;
                    if (iconName === "flame") return <Flame {...iconStyle} />;
                    return <Shield {...iconStyle} />;
                  };

                  const getRarityColors = (rarity) => {
                    switch (rarity) {
                      case "Legendary":
                        return { text: "#f59e0b", border: "rgba(245,158,11,0.25)", bg: "rgba(245,158,11,0.06)", glow: "0 0 15px rgba(245,158,11,0.1)" };
                      case "Epic":
                        return { text: "#a78bfa", border: "rgba(139,92,246,0.25)", bg: "rgba(139,92,246,0.06)", glow: "0 0 15px rgba(139,92,246,0.1)" };
                      case "Rare":
                        return { text: "#60a5fa", border: "rgba(59,130,246,0.25)", bg: "rgba(59,130,246,0.06)", glow: "0 0 15px rgba(59,130,246,0.1)" };
                      default: // Common
                        return { text: "#34d399", border: "rgba(16,185,129,0.25)", bg: "rgba(16,185,129,0.06)", glow: "0 0 15px rgba(16,185,129,0.1)" };
                    }
                  };

                  const styleMeta = getRarityColors(item.rarity);

                  return (
                    <motion.div
                      key={item.type}
                      whileHover={{ scale: 1.02 }}
                      style={{
                        background: isUnlocked ? styleMeta.bg : "rgba(255,255,255,0.01)",
                        border: isUnlocked ? `1px solid ${styleMeta.border}` : "1px solid rgba(255,255,255,0.03)",
                        boxShadow: isUnlocked ? styleMeta.glow : "none",
                        padding: "1.5rem",
                        borderRadius: "16px",
                        opacity: isUnlocked ? 1 : 0.45,
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.75rem",
                        position: "relative",
                        overflow: "hidden",
                        transition: "all 0.3s ease"
                      }}
                    >
                      {/* Badge and Lock Icon Header */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ 
                          width: "48px", 
                          height: "48px", 
                          borderRadius: "12px", 
                          background: isUnlocked ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)", 
                          display: "flex", 
                          alignItems: "center", 
                          justifyContent: "center",
                          border: isUnlocked ? `1px solid ${styleMeta.border}` : "1px solid transparent"
                        }}>
                          {renderIcon(item.badge_icon, styleMeta.text)}
                        </div>
                        
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <span style={{ 
                            fontSize: "0.7rem", 
                            fontWeight: "800", 
                            textTransform: "uppercase", 
                            letterSpacing: "0.05em",
                            color: styleMeta.text,
                            background: isUnlocked ? "rgba(255,255,255,0.04)" : "transparent",
                            padding: "0.15rem 0.4rem",
                            borderRadius: "4px"
                          }}>
                            {item.rarity}
                          </span>
                          {!isUnlocked && <Lock size={14} style={{ color: "#4b5563" }} />}
                        </div>
                      </div>

                      {/* Content block */}
                      <div>
                        <h3 style={{ 
                          color: isUnlocked ? "#fff" : "#9ca3af", 
                          fontSize: "1.05rem", 
                          fontWeight: "600",
                          margin: 0
                        }}>
                          {item.title}
                        </h3>
                        <p style={{ 
                          color: isUnlocked ? "#a1a1aa" : "#4b5563", 
                          fontSize: "0.85rem", 
                          margin: "0.25rem 0 0",
                          lineHeight: "1.4"
                        }}>
                          {isUnlocked ? item.description : item.hint}
                        </p>
                      </div>

                      {/* Footer block: unlock time or status */}
                      <div style={{ borderTop: "1px solid rgba(255,255,255,0.03)", paddingTop: "0.5rem", marginTop: "auto" }}>
                        {isUnlocked ? (
                          <span style={{ fontSize: "0.75rem", color: styleMeta.text, fontWeight: "600" }}>
                            Unlocked on {new Date(unlockedData.unlocked_at).toLocaleDateString()}
                          </span>
                        ) : (
                          <span style={{ fontSize: "0.75rem", color: "#4b5563", fontStyle: "italic" }}>
                            Locked
                          </span>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.section>

        {/* ── Career Goals Tracker ── */}
        <motion.section 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          style={{ 
            background: "rgba(255,255,255,0.02)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            padding: "2.5rem 2rem", 
            borderRadius: "24px",
            marginBottom: "2.5rem"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Target size={20} style={{ color: "#10b981" }} />
                <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Career Goals Tracker</h2>
              </div>
              <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>Define specific role targets, compatibility scores, and deadlines to monitor automated roadmap health.</p>
            </div>

            <button 
              onClick={() => setShowGoalForm(!showGoalForm)}
              style={{ 
                background: "linear-gradient(90deg, #10b981, #059669)", 
                border: "none", 
                color: "#fff", 
                padding: "0.5rem 1.25rem", 
                borderRadius: "10px", 
                fontSize: "0.9rem", 
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                gap: "0.35rem",
                cursor: "pointer",
                boxShadow: "0 0 12px rgba(16,185,129,0.2)"
              }}
            >
              <Plus size={16} /> Define Goal
            </button>
          </div>

          {/* Goal Definition Form */}
          <AnimatePresence>
            {showGoalForm && (
              <motion.form 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                onSubmit={handleCreateGoal}
                style={{ 
                  background: "rgba(255,255,255,0.01)", 
                  border: "1px solid rgba(255,255,255,0.04)", 
                  padding: "1.5rem", 
                  borderRadius: "16px",
                  marginBottom: "2rem",
                  overflow: "hidden"
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", color: "#71717a", marginBottom: "0.35rem" }}>Target Role</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Senior Machine Learning Engineer" 
                      value={newGoalRole} 
                      onChange={e => setNewGoalRole(e.target.value)}
                      required
                      style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem", width: "100%", fontSize: "0.9rem" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", color: "#71717a", marginBottom: "0.35rem" }}>Target Score (80-99)</label>
                    <input 
                      type="number" 
                      min="80" 
                      max="99" 
                      value={newGoalScore} 
                      onChange={e => setNewGoalScore(Number(e.target.value))}
                      style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem", width: "100%", fontSize: "0.9rem" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", color: "#71717a", marginBottom: "0.35rem" }}>Target Deadline</label>
                    <input 
                      type="date" 
                      value={newGoalDeadline} 
                      onChange={e => setNewGoalDeadline(e.target.value)}
                      style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem", width: "100%", fontSize: "0.9rem" }}
                    />
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1rem" }}>
                  <button 
                    type="button" 
                    onClick={() => setShowGoalForm(false)}
                    style={{ background: "transparent", border: "none", color: "#71717a", fontSize: "0.9rem", cursor: "pointer" }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    style={{ background: "#10b981", border: "none", color: "#fff", padding: "0.4rem 1rem", borderRadius: "6px", fontSize: "0.9rem", fontWeight: "600", cursor: "pointer" }}
                  >
                    Create Target
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {goalsLoading ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#71717a" }}>Synchronizing target roadmap...</div>
          ) : goals.length > 0 ? (
            <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))" }}>
              {goals.map((goal, idx) => {
                const getHealthColor = (status) => {
                  switch (status) {
                    case "Completed": return { bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)", text: "#34d399" };
                    case "Accelerating": return { bg: "rgba(99,102,241,0.1)", border: "rgba(99,102,241,0.2)", text: "#818cf8" };
                    case "Behind": return { bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.2)", text: "#f87171" };
                    default: return { bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.2)", text: "#fbbf24" };
                  }
                };
                const hc = getHealthColor(goal.status);
                return (
                  <div key={idx} style={{ 
                    background: "rgba(255,255,255,0.01)", 
                    border: "1px solid rgba(255,255,255,0.03)", 
                    padding: "1.75rem", 
                    borderRadius: "20px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between"
                  }}>
                    <div>
                      {/* Card Header */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "1.25rem" }}>
                        <div>
                          <h4 style={{ color: "#fff", margin: 0, fontSize: "1.2rem", fontWeight: "700" }}>{goal.target_role}</h4>
                          <span style={{ color: "#71717a", fontSize: "0.75rem" }}>
                            Deadline: {goal.deadline ? new Date(goal.deadline).toLocaleDateString() : "TBD"}
                          </span>
                        </div>
                        <span style={{ 
                          background: hc.bg, 
                          border: `1px solid ${hc.border}`, 
                          color: hc.text, 
                          padding: "0.3rem 0.65rem", 
                          borderRadius: "999px", 
                          fontSize: "0.75rem", 
                          fontWeight: "bold" 
                        }}>
                          {goal.status}
                        </span>
                      </div>

                      {/* Progress Stats */}
                      <div className="cp-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                        <div style={{ background: "rgba(255,255,255,0.01)", padding: "0.75rem 1rem", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.02)" }}>
                          <span style={{ fontSize: "0.75rem", color: "#71717a" }}>Current Score</span>
                          <div style={{ fontSize: "1.3rem", fontWeight: "700", color: "#fff", marginTop: "0.15rem" }}>{Math.round(goal.current_score)}%</div>
                        </div>
                        <div style={{ background: "rgba(255,255,255,0.01)", padding: "0.75rem 1rem", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.02)" }}>
                          <span style={{ fontSize: "0.75rem", color: "#71717a" }}>Target Score</span>
                          <div style={{ fontSize: "1.3rem", fontWeight: "700", color: "#10b981", marginTop: "0.15rem" }}>{Math.round(goal.target_score)}%</div>
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div style={{ marginBottom: "1.5rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "#a1a1aa", marginBottom: "0.35rem" }}>
                          <span>Target Progression</span>
                          <span>{goal.completion_pct}%</span>
                        </div>
                        <div style={{ width: "100%", height: "6px", background: "rgba(255,255,255,0.06)", borderRadius: "3px" }}>
                          <div style={{ width: `${goal.completion_pct}%`, height: "100%", background: "linear-gradient(90deg, #10b981, #059669)", borderRadius: "3px" }} />
                        </div>
                      </div>

                      {/* Remaining Gaps */}
                      <div style={{ marginBottom: "1.5rem" }}>
                        <h5 style={{ color: "#fff", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Remaining Technical Gaps</h5>
                        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                          {goal.remaining_gaps && goal.remaining_gaps.map((gap, gIdx) => (
                            <span key={gIdx} style={{ background: "rgba(255,255,255,0.04)", padding: "0.25rem 0.5rem", borderRadius: "6px", fontSize: "0.75rem", color: "#a1a1aa" }}>
                              {gap}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Milestones Bullets */}
                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: "1.25rem" }}>
                      <h5 style={{ color: "#fff", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>Roadmap Milestones</h5>
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                        {goal.milestones && goal.milestones.map((m, mIdx) => (
                          <div key={mIdx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                              <CheckCircle2 size={14} style={{ color: m.status === "Completed" ? "#10b981" : "#71717a" }} />
                              <span style={{ fontSize: "0.8rem", color: m.status === "Completed" ? "#fff" : "#71717a" }}>{m.title}</span>
                            </div>
                            <span style={{ fontSize: "0.75rem", color: "#71717a" }}>{m.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "4rem 1rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
              <Target size={36} style={{ color: "#71717a", marginBottom: "1rem" }} />
              <p style={{ color: "#71717a", margin: 0, fontSize: "0.95rem" }}>No active goals tracked yet. Click "Define Goal" to specify your target role!</p>
            </div>
          )}
        </motion.section>

        {/* ── ATS SCORE HISTORY CHART ── */}
        {resume_timeline.length >= 2 && (
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.06)",
              padding: "2.5rem 2rem",
              borderRadius: "24px",
              marginBottom: "2.5rem"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <TrendingUp size={20} style={{ color: "#6366f1" }} />
              <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>ATS Score History</h2>
            </div>
            <ScoreHistoryChart
              records={[...resume_timeline].reverse().map(t => ({
                ats_score: t.ats_score,
                ai_score: t.smart_match,
                resume_name: t.name,
                created_at: t.date,
              }))}
            />
          </motion.section>
        )}

        {/* ── RESUME EVOLUTION INSIGHTS ── */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
            padding: "2.5rem 2rem",
            borderRadius: "24px",
            marginBottom: "2.5rem"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Activity size={20} style={{ color: "#6366f1" }} />
                <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Resume Evolution Insights</h2>
              </div>
              <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>Compare different versions of your resume to isolate skills growth and alignment improvements.</p>
            </div>

            {/* Version Selectors */}
            {resume_timeline.length >= 2 && (
              <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                <div>
                  <label style={{ fontSize: "0.75rem", color: "#71717a", display: "block", marginBottom: "0.25rem" }}>Base Version</label>
                  <select 
                    value={comparePrevId} 
                    onChange={e => setComparePrevId(e.target.value)}
                    style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}
                  >
                    {resume_timeline.map(item => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>
                <span style={{ color: "#71717a", fontSize: "0.85rem", marginTop: "1rem" }}>vs</span>
                <div>
                  <label style={{ fontSize: "0.75rem", color: "#71717a", display: "block", marginBottom: "0.25rem" }}>Active Version</label>
                  <select 
                    value={compareCurrId} 
                    onChange={e => setCompareCurrId(e.target.value)}
                    style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}
                  >
                    {resume_timeline.map(item => (
                      <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {compLoading ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#71717a" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
                <Activity size={24} style={{ color: "#6366f1" }} />
                <span>Analyzing version evolution...</span>
              </div>
            </div>
          ) : compStatus === "no_history" || resume_timeline.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1.5rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
              <FileText size={32} style={{ color: "#71717a", marginBottom: "1rem" }} />
              <p style={{ color: "#a1a1aa", fontSize: "0.95rem", margin: "0 0 0.5rem" }}>No resume history detected.</p>
              <p style={{ color: "#71717a", fontSize: "0.85rem", margin: 0 }}>Upload your first resume to enable smart comparative insights!</p>
            </div>
          ) : compStatus === "single_version" || resume_timeline.length === 1 ? (
            <div style={{ textAlign: "center", padding: "3rem 1.5rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
              <FileText size={32} style={{ color: "#6366f1", marginBottom: "1rem" }} />
              <p style={{ color: "#a1a1aa", fontSize: "0.95rem", margin: "0 0 0.5rem" }}>
                You have uploaded 1 resume version: <strong style={{ color: "#fff" }}>{resume_timeline[0]?.name}</strong>
              </p>
              <p style={{ color: "#71717a", fontSize: "0.85rem", margin: 0 }}>
                Upload another version in the Analyzer to trace your skills evolution and ATS growth over time!
              </p>
            </div>
          ) : compStatus === "identical_versions" ? (
            <div style={{ textAlign: "center", padding: "3rem 1.5rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
              <AlertCircle size={32} style={{ color: "#f59e0b", marginBottom: "1rem" }} />
              <p style={{ color: "#a1a1aa", fontSize: "0.95rem", margin: "0 0 0.5rem" }}>Comparing Identical Versions</p>
              <p style={{ color: "#71717a", fontSize: "0.85rem", margin: 0 }}>
                {compMessage || "Select two different resume versions to compare. (Comparing identical versions yields no progress changes)."}
              </p>
            </div>
          ) : comparison ? (
            <div>
              {/* Score Delta & Growth Stat Row */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
                <div style={{ background: "rgba(99,102,241,0.03)", border: "1px solid rgba(99,102,241,0.1)", padding: "1.5rem", borderRadius: "16px", textAlign: "center" }}>
                  <div style={{ fontSize: "2rem", fontWeight: "800", color: comparison.growth_delta >= 0 ? "#10b981" : "#ef4444" }}>
                    {comparison.growth_delta >= 0 ? `+${comparison.growth_delta}%` : `${comparison.growth_delta}%`}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#71717a", marginTop: "0.25rem" }}>Career Readiness Growth</div>
                </div>

                <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", padding: "1.5rem", borderRadius: "16px" }}>
                  <div style={{ color: "#71717a", fontSize: "0.8rem", textTransform: "uppercase" }}>ATS Score Change</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginTop: "0.5rem" }}>
                    <span style={{ fontSize: "1.5rem", fontWeight: "700", color: "#a1a1aa" }}>{Math.round(comparison.previous_ats)}%</span>
                    <span style={{ color: "#71717a" }}>→</span>
                    <span style={{ fontSize: "1.75rem", fontWeight: "800", color: "#fff" }}>{Math.round(comparison.current_ats)}%</span>
                  </div>
                </div>

                <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", padding: "1.5rem", borderRadius: "16px" }}>
                  <div style={{ color: "#71717a", fontSize: "0.8rem", textTransform: "uppercase" }}>Primary Role Transition</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
                    <span style={{ background: "rgba(255,255,255,0.05)", padding: "0.25rem 0.5rem", borderRadius: "6px", fontSize: "0.85rem" }}>
                      {comparison.previous_role}
                    </span>
                    <ArrowRight size={14} style={{ color: "#6366f1" }} />
                    <span style={{ background: "rgba(99,102,241,0.1)", color: "#a5b4fc", padding: "0.25rem 0.5rem", borderRadius: "6px", fontSize: "0.85rem", fontWeight: "600" }}>
                      {comparison.current_role}
                    </span>
                  </div>
                </div>
              </div>

              {/* Skills Delta grid */}
              <div className="cp-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "2rem" }}>
                <div>
                  <h4 style={{ color: "#10b981", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                    ✅ New Skills Added
                  </h4>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {comparison.added_skills && comparison.added_skills.length > 0 ? (
                      comparison.added_skills.map((skill, idx) => (
                        <span key={idx} style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#a7f3d0", padding: "0.3rem 0.75rem", borderRadius: "8px", fontSize: "0.8rem" }}>
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: "#71717a", fontSize: "0.85rem" }}>No brand new skills identified.</span>
                    )}
                  </div>
                </div>

                <div>
                  <h4 style={{ color: "#6366f1", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                    🎯 Target Gaps Resolved
                  </h4>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {comparison.resolved_gaps && comparison.resolved_gaps.length > 0 ? (
                      comparison.resolved_gaps.map((gap, idx) => (
                        <span key={idx} style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", color: "#c7d2fe", padding: "0.3rem 0.75rem", borderRadius: "8px", fontSize: "0.8rem" }}>
                          {gap}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: "#71717a", fontSize: "0.85rem" }}>No gaps resolved yet. Complete recommended actions to resolve gaps.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Version Improvement Cards */}
              <div>
                <h4 style={{ color: "#fff", fontSize: "1rem", fontWeight: "600", marginBottom: "1rem" }}>Structural Version Improvements</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                  {comparison.improvements && comparison.improvements.map((imp, idx) => (
                    <div key={idx} style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", padding: "1rem 1.25rem", borderRadius: "12px", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#6366f1" }} />
                      <p style={{ color: "#d1d5db", fontSize: "0.9rem", margin: 0 }}>{imp}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "3rem 1rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
              <FileText size={32} style={{ color: "#71717a", marginBottom: "1rem" }} />
              <p style={{ color: "#71717a", margin: 0 }}>Upload more resume versions to unlock comparison insights automatically.</p>
            </div>
          )}
        </motion.section>

        {/* ── GRID: CAREER SNAPSHOT & MOMENTUM / PROJECTION ── */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", 
          gap: "2rem",
          marginBottom: "2.5rem"
        }}>
          
          {/* Career Snapshot */}
          <motion.section 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            style={{ 
              background: "rgba(255,255,255,0.02)", 
              border: "1px solid rgba(255,255,255,0.06)", 
              padding: "2rem", 
              borderRadius: "20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
                <Briefcase size={18} style={{ color: "#6366f1" }} />
                <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Career Snapshot</h2>
              </div>
              
              <div className="cp-snapshot-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                <div style={{ background: "rgba(255,255,255,0.02)", padding: "1.25rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.03)" }}>
                  <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#6366f1" }}>{snapshot.career_readiness}/100</div>
                  <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "0.25rem" }}>Career Readiness</div>
                </div>
                <div style={{ background: "rgba(255,255,255,0.02)", padding: "1.25rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.03)" }}>
                  <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#10b981" }}>{snapshot.avg_smart_match}%</div>
                  <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "0.25rem" }}>Avg. Smart Match</div>
                </div>
              </div>
            </div>

            <div>
              <h3 style={{ color: "#a1a1aa", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Target Roles Identified</h3>
              <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                {snapshot.top_roles.length > 0 && snapshot.top_roles[0] !== "Get started by uploading your resume!" ? (
                  snapshot.top_roles.map((role, idx) => (
                    <span key={idx} style={{ 
                      background: "rgba(99,102,241,0.08)", 
                      border: "1px solid rgba(99,102,241,0.15)",
                      color: "#c7d2fe", 
                      padding: "0.3rem 0.8rem", 
                      borderRadius: "999px", 
                      fontSize: "0.8rem",
                      fontWeight: "500"
                    }}>
                      {role}
                    </span>
                  ))
                ) : (
                  <span style={{ color: "#71717a", fontSize: "0.9rem" }}>No roles tracked yet. Upload a resume.</span>
                )}
              </div>
            </div>
          </motion.section>

          {/* AI Career Coach Insights (Momentum & Projection) */}
          <motion.section 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            style={{ 
              background: "rgba(255,255,255,0.02)", 
              border: "1px solid rgba(255,255,255,0.06)", 
              padding: "2rem", 
              borderRadius: "20px"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <TrendingUp size={18} style={{ color: "#10b981" }} />
              <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Career Projection</h2>
            </div>

            <div style={{ display: "grid", gap: "1.25rem" }}>
              {/* Momentum Card */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.25rem", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "14px" }}>
                <div>
                  <div style={{ fontSize: "0.8rem", color: "#71717a" }}>Momentum Profile</div>
                  <div style={{ color: "#fff", fontWeight: "600", fontSize: "1.1rem", marginTop: "0.25rem" }}>
                    {growth_insights?.career_momentum?.reason || "Awaiting secondary uploads"}
                  </div>
                </div>
                <span style={{ 
                  background: isImproving ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
                  border: isImproving ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(245, 158, 11, 0.2)",
                  color: isImproving ? "#34d399" : "#fbbf24",
                  padding: "0.3rem 0.75rem",
                  borderRadius: "999px",
                  fontSize: "0.8rem",
                  fontWeight: "bold"
                }}>
                  {growth_insights?.career_momentum?.status || "Stable"}
                </span>
              </div>

              {/* Projection Card */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.25rem", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "14px" }}>
                <div>
                  <div style={{ fontSize: "0.8rem", color: "#71717a" }}>Readiness Projection</div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "0.25rem" }}>
                    <span style={{ fontSize: "1.5rem", fontWeight: "800", color: "#6366f1" }}>{growth_insights?.readiness_projection?.current || 0}%</span>
                    <span style={{ color: "#71717a", fontSize: "0.9rem" }}>→</span>
                    <span style={{ fontSize: "1.5rem", fontWeight: "800", color: "#10b981" }}>{growth_insights?.readiness_projection?.projected || 0}%</span>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "0.85rem", color: "#a1a1aa", fontWeight: "500" }}>
                    Confidence: <span style={{ color: "#6366f1", fontWeight: "bold" }}>{growth_insights?.readiness_projection?.confidence || "Low"}</span>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.1rem" }}>timeline confidence</div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Day 29: Career Streak Card */}
          <motion.section 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={{ 
              background: "linear-gradient(135deg, rgba(239,108,0,0.03) 0%, rgba(139,92,246,0.01) 100%)",
              border: "1px solid rgba(249,115,22,0.15)", 
              padding: "2rem", 
              borderRadius: "20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              boxShadow: "0 4px 20px rgba(249,115,22,0.05)",
              position: "relative",
              overflow: "hidden"
            }}
          >
            <div style={{
              position: "absolute",
              width: "150px",
              height: "150px",
              background: "radial-gradient(circle, rgba(249,115,22,0.1) 0%, transparent 70%)",
              top: "-50px",
              right: "-50px",
              zIndex: 0
            }} />

            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Flame size={20} style={{ color: "#f97316" }} />
                  <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Career Streak</h2>
                </div>
                
                {/* Floating flame animation */}
                <motion.div
                  animate={{ 
                    scale: [1, 1.15, 1],
                    rotate: [0, 5, -5, 0],
                    filter: ["drop-shadow(0 0 2px #f97316)", "drop-shadow(0 0 10px #ea580c)", "drop-shadow(0 0 2px #f97316)"]
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  <Flame size={32} style={{ color: "#ea580c", fill: "#ea580c" }} />
                </motion.div>
              </div>

              {streakLoading ? (
                <div style={{ padding: "1rem 0", color: "#71717a", fontSize: "0.9rem" }}>Syncing consistency habits...</div>
              ) : streak ? (
                <>
                  <div className="cp-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                    <div style={{ background: "rgba(249,115,22,0.03)", padding: "1.25rem", borderRadius: "14px", border: "1px solid rgba(249,115,22,0.08)", textAlign: "center" }}>
                      <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#ea580c" }}>{streak.current_streak} days</div>
                      <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "0.25rem" }}>Current Streak</div>
                    </div>
                    <div style={{ background: "rgba(255,255,255,0.01)", padding: "1.25rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.03)", textAlign: "center" }}>
                      <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#f59e0b" }}>{streak.longest_streak} days</div>
                      <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "0.25rem" }}>Longest Streak</div>
                    </div>
                  </div>

                  {/* Upcoming milestone progress bar */}
                  <div style={{ marginBottom: "1.25rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#a1a1aa", marginBottom: "0.35rem" }}>
                      <span>Next Milestone: {streak.upcoming_milestone} Days</span>
                      <span>{streak.current_streak} / {streak.upcoming_milestone}</span>
                    </div>
                    <div style={{ width: "100%", height: "6px", background: "rgba(255,255,255,0.06)", borderRadius: "3px", overflow: "hidden" }}>
                      <div 
                        style={{ 
                          width: `${Math.min((streak.current_streak / (streak.upcoming_milestone || 3)) * 100, 100)}%`, 
                          height: "100%", 
                          background: "linear-gradient(90deg, #ea580c, #f59e0b)", 
                          borderRadius: "3px",
                          transition: "width 0.4s ease"
                        }} 
                      />
                    </div>
                  </div>

                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: "1rem" }}>
                    <span style={{ display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "#f97316", letterSpacing: "0.05em", marginBottom: "0.35rem" }}>
                      Coach Advice
                    </span>
                    <p style={{ fontSize: "0.85rem", color: "#d1d5db", margin: 0, lineHeight: "1.4" }}>
                      "{getConsistencyAdvice(streak.current_streak)}"
                    </p>
                  </div>
                </>
              ) : (
                <div style={{ padding: "1rem 0", color: "#71717a", fontSize: "0.9rem" }}>No consistency data loaded.</div>
              )}
            </div>
          </motion.section>
        </div>

        {/* ── DSA CODING PROGRESS ── */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(99,102,241,0.12)",
            padding: "2.5rem 2rem",
            borderRadius: "24px",
            marginBottom: "2.5rem"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Code size={20} style={{ color: "#818cf8" }} />
              <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>DSA Coding Progress</h2>
            </div>
            <Link to="/dsa" style={{ fontSize: "0.8rem", color: "#818cf8", fontWeight: "600", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.3rem" }}>
              Practice <ArrowRight size={14} />
            </Link>
          </div>

          {dsaLoading ? (
            <div style={{ padding: "1rem 0", color: "#71717a", fontSize: "0.9rem" }}>Loading coding stats...</div>
          ) : dsaProfile && dsaProfile.total_solved > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div className="cp-dsa-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem" }}>
                <div style={{ background: "rgba(255,255,255,0.03)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.04)", textAlign: "center" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#f8fafc" }}>{dsaProfile.total_solved}</div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Solved</div>
                </div>
                <div style={{ background: "rgba(52,211,153,0.04)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(52,211,153,0.1)", textAlign: "center" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#34d399" }}>{dsaProfile.easy_solved}</div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Easy</div>
                </div>
                <div style={{ background: "rgba(251,191,36,0.04)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(251,191,36,0.1)", textAlign: "center" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#fbbf24" }}>{dsaProfile.medium_solved}</div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Medium</div>
                </div>
                <div style={{ background: "rgba(248,113,113,0.04)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(248,113,113,0.1)", textAlign: "center" }}>
                  <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#f87171" }}>{dsaProfile.hard_solved}</div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Hard</div>
                </div>
              </div>

              <div className="cp-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div style={{ background: "rgba(249,115,22,0.03)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(249,115,22,0.08)", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <Flame size={18} style={{ color: "#f97316" }} />
                  <div>
                    <div style={{ fontSize: "1.1rem", fontWeight: "700", color: "#f97316" }}>{dsaProfile.current_streak} day{dsaProfile.current_streak !== 1 ? "s" : ""}</div>
                    <div style={{ fontSize: "0.75rem", color: "#71717a" }}>DSA Streak (best: {dsaProfile.longest_streak})</div>
                  </div>
                </div>
                {dsaProfile.language_stats && Object.keys(dsaProfile.language_stats).length > 0 && (
                  <div style={{ background: "rgba(255,255,255,0.02)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.04)" }}>
                    <div style={{ fontSize: "0.75rem", color: "#71717a", marginBottom: "0.5rem", fontWeight: "600" }}>Languages</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                      {Object.entries(dsaProfile.language_stats).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([lang, count]) => (
                        <span key={lang} style={{ fontSize: "0.72rem", background: "rgba(99,102,241,0.1)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.2)", padding: "0.2rem 0.5rem", borderRadius: "6px" }}>
                          {lang}: {count}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
              <p style={{ color: "#71717a", fontSize: "0.9rem", marginBottom: "1rem" }}>No coding submissions yet. Start solving to track your progress here.</p>
              <Link to="/dsa" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", padding: "0.6rem 1.2rem", borderRadius: "9999px", fontSize: "0.85rem", fontWeight: "600", textDecoration: "none" }}>
                <Code size={16} /> Start Coding
              </Link>
            </div>
          )}
        </motion.section>

        {/* ── CONNECTED ACCOUNTS ── */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.38 }}
          style={{
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
            padding: "2.5rem 2rem",
            borderRadius: "24px",
            marginBottom: "2.5rem"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
            <ExternalLink size={20} style={{ color: "#6366f1" }} />
            <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Connected Accounts</h2>
          </div>
          <p style={{ color: "#71717a", fontSize: "0.85rem", marginTop: "0.25rem", marginBottom: "1.5rem" }}>
            Link your GitHub and LeetCode profiles to import your coding stats into NeuraHire.
          </p>

          <div className="cp-connected-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            {/* GitHub */}
            <div style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#f8fafc"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
                <span style={{ color: "#f8fafc", fontWeight: "600", fontSize: "0.95rem" }}>GitHub</span>
                {connectedAccounts.github_username && (
                  <span style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", fontSize: "0.7rem", padding: "0.15rem 0.5rem", borderRadius: "6px", fontWeight: "600" }}>Connected</span>
                )}
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="text"
                  placeholder="github username"
                  value={ghInput}
                  onChange={(e) => setGhInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleConnectGithub()}
                  style={{ flex: 1, background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem", fontSize: "0.85rem", outline: "none" }}
                />
                <button
                  onClick={handleConnectGithub}
                  disabled={connectingGh || !ghInput.trim()}
                  style={{
                    background: connectingGh ? "rgba(99,102,241,0.2)" : "rgba(99,102,241,0.15)",
                    border: "1px solid rgba(99,102,241,0.3)",
                    color: "#818cf8",
                    padding: "0.5rem 1rem",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: "600",
                    cursor: connectingGh ? "wait" : "pointer",
                    whiteSpace: "nowrap"
                  }}
                >
                  {connectingGh ? "Syncing..." : connectedAccounts.github_username ? "Update" : "Connect"}
                </button>
              </div>
            </div>

            {/* LeetCode */}
            <div style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#ffa116"><path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"/></svg>
                <span style={{ color: "#f8fafc", fontWeight: "600", fontSize: "0.95rem" }}>LeetCode</span>
                {connectedAccounts.leetcode_username && (
                  <span style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", fontSize: "0.7rem", padding: "0.15rem 0.5rem", borderRadius: "6px", fontWeight: "600" }}>Connected</span>
                )}
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="text"
                  placeholder="leetcode username"
                  value={lcInput}
                  onChange={(e) => setLcInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleConnectLeetcode()}
                  style={{ flex: 1, background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem", fontSize: "0.85rem", outline: "none" }}
                />
                <button
                  onClick={handleConnectLeetcode}
                  disabled={connectingLc || !lcInput.trim()}
                  style={{
                    background: connectingLc ? "rgba(255,161,22,0.2)" : "rgba(255,161,22,0.1)",
                    border: "1px solid rgba(255,161,22,0.3)",
                    color: "#ffa116",
                    padding: "0.5rem 1rem",
                    borderRadius: "8px",
                    fontSize: "0.8rem",
                    fontWeight: "600",
                    cursor: connectingLc ? "wait" : "pointer",
                    whiteSpace: "nowrap"
                  }}
                >
                  {connectingLc ? "Syncing..." : connectedAccounts.leetcode_username ? "Update" : "Import"}
                </button>
              </div>
              {connectedAccounts.leetcode_username && (
                <p style={{ color: "#71717a", fontSize: "0.72rem", marginTop: "0.5rem", margin: "0.5rem 0 0" }}>
                  LeetCode stats are merged into your DSA profile above.
                </p>
              )}
            </div>
          </div>
        </motion.section>

        {/* ── NEXT BEST ACTIONS ── */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          style={{ 
            background: "rgba(255,255,255,0.02)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            padding: "2.5rem 2rem", 
            borderRadius: "24px",
            marginBottom: "2.5rem"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <div>
              <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Next Best Actions</h2>
              <p style={{ color: "#71717a", fontSize: "0.9rem", marginTop: "0.25rem" }}>High-impact, curated milestones designed to quickly elevate your market value.</p>
            </div>
            <span style={{ 
              background: "rgba(99,102,241,0.08)", 
              border: "1px solid rgba(99,102,241,0.15)",
              color: "#c7d2fe", 
              padding: "0.4rem 0.8rem", 
              borderRadius: "8px", 
              fontSize: "0.8rem", 
              fontWeight: "600" 
            }}>
              Coached Roadmap
            </span>
          </div>

          {growth_insights?.next_best_actions && growth_insights.next_best_actions.length > 0 ? (
            <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
              {growth_insights.next_best_actions.map((act, idx) => {
                const badges = getActionBadges(act.action);
                return (
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    key={idx} 
                    style={{ 
                      background: "rgba(255,255,255,0.02)", 
                      border: "1px solid rgba(255,255,255,0.04)", 
                      padding: "1.75rem", 
                      borderRadius: "16px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      transition: "border-color 0.2s",
                      cursor: "default"
                    }}
                    onMouseOver={e => e.currentTarget.style.borderColor = "rgba(99,102,241,0.2)"}
                    onMouseOut={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)"}
                  >
                    <div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "1rem" }}>
                        <h4 style={{ color: "#fff", margin: 0, fontSize: "1.15rem", fontWeight: "600", letterSpacing: "-0.01em" }}>{act.action}</h4>
                        <span style={{ 
                          background: `rgba(${badges.difficulty === "High" ? "139,92,246" : "99,102,241"}, 0.1)`, 
                          color: badges.difficulty === "High" ? "#c084fc" : "#a5b4fc", 
                          padding: "0.25rem 0.5rem", 
                          borderRadius: "6px", 
                          fontSize: "0.75rem", 
                          fontWeight: "bold",
                          whiteSpace: "nowrap"
                        }}>
                          {badges.difficulty}
                        </span>
                      </div>
                      <p style={{ fontSize: "0.9rem", color: "#a1a1aa", lineHeight: "1.5", margin: 0 }}>{act.reasoning}</p>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid rgba(255,255,255,0.04)", fontSize: "0.8rem", color: "#71717a" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <Calendar size={12} />
                        <span>Est: {badges.time}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "#10b981", fontWeight: "600" }}>
                        <TrendingUp size={12} />
                        <span>Projection: {badges.impact}</span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div style={{ 
              textAlign: "center", 
              padding: "3rem 1.5rem", 
              background: "rgba(255,255,255,0.01)", 
              border: "1px dashed rgba(255,255,255,0.08)",
              borderRadius: "16px" 
            }}>
              <BookOpen size={32} style={{ color: "#71717a", marginBottom: "1rem" }} />
              <p style={{ color: "#71717a", margin: 0 }}>Upload a detailed resume to generate automated Career Coach actions.</p>
            </div>
          )}
        </motion.section>

        {/* ── GRID: SKILLS INTELLIGENCE & LEARNING RECOMMENDATIONS ── */}
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", 
          gap: "2rem",
          marginBottom: "2.5rem"
        }}>
          
          {/* Skills Intelligence */}
          <motion.section 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            style={{ 
              background: "rgba(255,255,255,0.02)", 
              border: "1px solid rgba(255,255,255,0.06)", 
              padding: "2rem", 
              borderRadius: "20px"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Code size={18} style={{ color: "#8b5cf6" }} />
                <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Skills Intelligence</h2>
              </div>
              <span style={{ 
                color: "#10b981", 
                background: "rgba(16, 185, 129, 0.1)", 
                padding: "0.25rem 0.5rem", 
                borderRadius: "6px", 
                fontSize: "0.75rem", 
                fontWeight: "bold" 
              }}>
                Growth: {skills_intelligence.growth_estimate}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {skills_intelligence.top_skills.length > 0 ? (
                skills_intelligence.top_skills.map((skill, idx) => {
                  const maxFrequency = Math.max(...Object.values(skills_intelligence.skill_frequency));
                  const frequency = skills_intelligence.skill_frequency[skill];
                  const barWidth = `${(frequency / (maxFrequency || 1)) * 100}%`;
                  
                  return (
                    <div key={idx} style={{ background: "rgba(255,255,255,0.01)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.03)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.9rem" }}>
                        <span style={{ color: "#fff", fontWeight: "500" }}>{skill}</span>
                        <span style={{ color: "#a1a1aa" }}>Verified {frequency}x</span>
                      </div>
                      {/* Micro Progress Bar */}
                      <div style={{ width: "100%", height: "4px", background: "rgba(255,255,255,0.06)", borderRadius: "2px" }}>
                        <div style={{ width: barWidth, height: "100%", background: "linear-gradient(90deg, #6366f1, #8b5cf6)", borderRadius: "2px" }} />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ color: "#71717a", textAlign: "center", padding: "2rem 0" }}>No skills parsed yet.</div>
              )}
            </div>
          </motion.section>




          {/* ── Recruiter Simulation (Track 3) ── */}
          <RecruiterSimulation 
            resumeText={safeData.user_info?.bio || 'No resume data available. Upload your resume first.'} 
            targetRole={mainRole} 
          />
        </div>

      </div>
      <style>{`
        @media (max-width: 768px) {
          .cp-page { padding: 80px 0.75rem 2rem !important; }
          .cp-page h1 { font-size: 1.5rem !important; }
          .cp-page section { padding: 1.5rem 1rem !important; }
          .cp-dsa-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .cp-2col { grid-template-columns: 1fr !important; }
          .cp-connected-grid { grid-template-columns: 1fr !important; }
          .cp-snapshot-grid { grid-template-columns: 1fr !important; }
          .cp-actions-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 480px) {
          .cp-dsa-grid { grid-template-columns: 1fr 1fr !important; gap: 0.5rem !important; }
          .cp-page section { padding: 1.25rem 0.75rem !important; }
        }
      `}</style>
    </div>
  );
}
