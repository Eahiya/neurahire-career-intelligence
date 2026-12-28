import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
import { TrendingUp, AlertCircle } from "lucide-react";
import ScoreHistoryChart from "../components/ScoreHistoryChart";
import ProfileHero from "../components/careerProfile/ProfileHero";
import DailyBriefCard from "../components/careerProfile/DailyBriefCard";
import MarketIntelligence from "../components/careerProfile/MarketIntelligence";
import WeeklyMissions from "../components/careerProfile/WeeklyMissions";
import CareerJourneyLedger from "../components/careerProfile/CareerJourneyLedger";
import AchievementVault from "../components/careerProfile/AchievementVault";
import CareerGoals from "../components/careerProfile/CareerGoals";
import ResumeEvolution from "../components/careerProfile/ResumeEvolution";
import SnapshotMomentum from "../components/careerProfile/SnapshotMomentum";
import DsaProgress from "../components/careerProfile/DsaProgress";
import ConnectedAccounts from "../components/careerProfile/ConnectedAccounts";
import NextBestActions from "../components/careerProfile/NextBestActions";
import SkillsLearning from "../components/careerProfile/SkillsLearning";
import DeleteAccount from "../components/careerProfile/DeleteAccount";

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
  const [, setAdaptiveLoading] = useState(false);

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
  const [, setBriefLoading] = useState(false);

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

  const { snapshot, skills_intelligence, resume_timeline, user_info, growth_insights, career_journey } = safeData;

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

        <ProfileHero heroSubtext={heroSubtext} mainRole={mainRole} user={user} userName={userName} user_info={user_info} />

        <DailyBriefCard dailyBrief={dailyBrief} />


        <MarketIntelligence marketIntel={marketIntel} marketLoading={marketLoading} />

        <WeeklyMissions adaptiveSignals={adaptiveSignals} handleCompleteMission={handleCompleteMission} missions={missions} missionsLoading={missionsLoading} />

        <CareerJourneyLedger career_journey={career_journey} />

        <AchievementVault achievements={achievements} achievementsLoading={achievementsLoading} />

        <CareerGoals goals={goals} goalsLoading={goalsLoading} handleCreateGoal={handleCreateGoal} newGoalDeadline={newGoalDeadline} newGoalRole={newGoalRole} newGoalScore={newGoalScore} setNewGoalDeadline={setNewGoalDeadline} setNewGoalRole={setNewGoalRole} setNewGoalScore={setNewGoalScore} setShowGoalForm={setShowGoalForm} showGoalForm={showGoalForm} />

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

        <ResumeEvolution compLoading={compLoading} compMessage={compMessage} compStatus={compStatus} compareCurrId={compareCurrId} comparePrevId={comparePrevId} comparison={comparison} resume_timeline={resume_timeline} setCompareCurrId={setCompareCurrId} setComparePrevId={setComparePrevId} />

        <SnapshotMomentum growth_insights={growth_insights} isImproving={isImproving} snapshot={snapshot} streak={streak} streakLoading={streakLoading} />

        <DsaProgress dsaLoading={dsaLoading} dsaProfile={dsaProfile} />

        <ConnectedAccounts connectedAccounts={connectedAccounts} connectingGh={connectingGh} connectingLc={connectingLc} ghInput={ghInput} handleConnectGithub={handleConnectGithub} handleConnectLeetcode={handleConnectLeetcode} lcInput={lcInput} setGhInput={setGhInput} setLcInput={setLcInput} />

        <NextBestActions growth_insights={growth_insights} />

        <SkillsLearning mainRole={mainRole} safeData={safeData} skills_intelligence={skills_intelligence} />

        <DeleteAccount />

      </div>
      <style>{`
        .cp-danger { border: 1px solid rgba(239,68,68,0.35); border-radius: 24px; padding: 2rem; margin-bottom: 2.5rem; }
        .cp-danger h2 { display: flex; align-items: center; gap: 0.5rem; color: #fff; font-size: 1.25rem; font-weight: 600; margin: 0 0 0.5rem; }
        .cp-danger h2 svg { color: #f87171; }
        .cp-danger p { color: #a1a1aa; font-size: 0.9rem; margin: 0 0 1.25rem; max-width: 60ch; }
        .cp-danger-form { display: flex; flex-direction: column; gap: 0.5rem; max-width: 360px; }
        .cp-danger-form label { color: #d4d4d8; font-size: 0.85rem; }
        .cp-danger-form input { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.15); border-radius: 10px; color: #fff; padding: 0.6rem 0.75rem; font-size: 0.95rem; }
        .cp-danger .cp-danger-error { color: #fca5a5; margin: 0; }
        .cp-danger-actions { display: flex; gap: 0.5rem; margin-top: 0.5rem; }
        .cp-danger-btn { background: #dc2626; color: #fff; border: none; border-radius: 10px; padding: 0.6rem 1rem; font-weight: 600; cursor: pointer; }
        .cp-danger-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .cp-danger-cancel { background: transparent; color: #d4d4d8; border: 1px solid rgba(255,255,255,0.2); border-radius: 10px; padding: 0.6rem 1rem; cursor: pointer; }
        @media (max-width: 768px) {
          .cp-page { padding: 80px 0.75rem 2rem !important; }
          .cp-danger-actions { flex-direction: column; }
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
