import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  fetchOpportunities,
  fetchTrackedOpportunities,
  saveOpportunity,
  changeOpportunityStatus,
  fetchOpportunitiesFeedback,
  fetchOpportunitiesFollowups,
  invalidateApiCache
} from "../utils/apiClient";
import { trackOpportunity } from "../services/opportunityService";
import SkeletonLoader from "../components/SkeletonLoader";
import { useAuth } from "../context/AuthContext";
import { 
  TrendingUp, 
  Briefcase, 
  ExternalLink, 
  Calendar,
  AlertCircle,
  Plus,
  CheckCircle2,
  Lock,
  Trophy,
  Flame,
  Zap,
  Rocket,
  Shield,
  Star,
  Search,
  Filter,
  ArrowRight,
  ClipboardList,
  Save,
  Clock,
  History,
  Check,
  ChevronDown,
  LineChart,
  Lightbulb,
  CheckSquare,
  AlertTriangle,
  Mail,
  Copy,
  FolderOpen
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

import { calculateOpportunityIntelligence } from "../utils/careerIntelligence";
import OpportunityCard from "../components/opportunities/OpportunityCard";
import IntelligenceSidebar from "../components/opportunities/IntelligenceSidebar";
import FilterSidebar from "../components/opportunities/FilterSidebar";
const TRACKER_STATUSES = ["Saved", "Applied", "Interview", "Rejected", "Offer", "Archived"];

const TIMELINE_STEPS = ["Saved", "Applied", "Interview", "Offer"];

export default function Opportunities() {
  const { user } = useAuth();
  const [opportunities, setOpportunities] = useState([]);
  const [trackedOpps, setTrackedOpps] = useState([]);
  const [feedbackData, setFeedbackData] = useState(null);
  const [followups, setFollowups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("matches"); // matches, tracker, feedback, followups
  const [filterType, setFilterType] = useState("Best Matches");
  const [searchQuery, setSearchQuery] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [notesText, setNotesText] = useState({});
  const [emailTemplate, setEmailTemplate] = useState({ id: null, text: "" });
  const [configNotice, setConfigNotice] = useState(null); // set when live job search isn't configured
  const [searching, setSearching] = useState(false);       // live-search in flight
  const [liveSearchActive, setLiveSearchActive] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const oppRes = await fetchOpportunities();
      if (oppRes && oppRes.status === "success") {
        setOpportunities(oppRes.opportunities || []);
        // Surface the "live search not configured" / guidance message from the API.
        setConfigNotice(oppRes.configured === false ? oppRes.message : null);
      }
      
      const trackRes = await fetchTrackedOpportunities();
      if (trackRes && trackRes.status === "success") {
        setTrackedOpps(trackRes.tracked || []);
        
        // Populate initial notes states
        const initialNotes = {};
        trackRes.tracked.forEach(item => {
          initialNotes[item.opportunity_id] = item.notes || "";
        });
        setNotesText(initialNotes);
      }

      const feedRes = await fetchOpportunitiesFeedback();
      if (feedRes && feedRes.status === "success") {
        setFeedbackData(feedRes);
      }

      const followRes = await fetchOpportunitiesFollowups();
      if (followRes && followRes.status === "success") {
        setFollowups(followRes.followups || []);
      }
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = async () => {
    invalidateApiCache("opportunities");
    invalidateApiCache("tracked_opportunities");
    invalidateApiCache("opportunities_feedback");
    invalidateApiCache("opportunities_followups");
    setLiveSearchActive(false);
    await loadData();
    toast.success("Synchronized career coordinates and pipeline assistants!");
  };

  // Live server-side job search (JSearch). Triggered from the matches search box.
  const handleLiveSearch = async (term) => {
    const q = (term ?? searchQuery).trim();
    if (!q) {
      // Empty query → revert to the profile-driven feed.
      setLiveSearchActive(false);
      await loadData();
      return;
    }
    try {
      setSearching(true);
      const res = await fetchOpportunities({ query: q });
      if (res && res.status === "success") {
        setOpportunities(res.opportunities || []);
        setConfigNotice(res.configured === false ? res.message : null);
        setLiveSearchActive(true);
        if (res.configured === false) {
          toast.error("Live job search isn't configured yet.");
        } else if ((res.opportunities || []).length === 0) {
          toast("No live jobs found for that search.", { icon: "🔍" });
        } else {
          toast.success(`Found ${res.opportunities.length} live openings.`);
        }
      }
    } catch (err) {
      toast.error(err.message || "Live search failed.");
    } finally {
      setSearching(false);
    }
  };

  // 1. Track/Save Opportunity
  const handleSaveOpportunity = async (opp) => {
    const oppId = `opp_${opp.company.replace(/\s+/g, "_").toLowerCase()}_${opp.title.replace(/\s+/g, "_").toLowerCase()}`;
    
    // Save current state for rollback
    const previousTrackedOpps = [...trackedOpps];
    const optimisticOpp = {
      opportunity_id: oppId,
      title: opp.title,
      company: opp.company,
      match_score: opp.match_score,
      type: opp.type,
      difficulty: opp.difficulty,
      missing_skills: opp.missing_skills || [],
      reason: opp.reason,
      notes: "Direct match recommendation.",
      status: "Saved",
      saved_at: new Date().toISOString()
    };

    try {
      setSavingId(oppId);
      
      // Optimistically update frontend state
      setTrackedOpps(prev => [optimisticOpp, ...prev]);

      // Phase 2 & 3: Pass full opportunity object coordinates to trackOpportunity service
      const opportunityToTrack = {
        id: oppId,
        title: opp.title,
        company: opp.company,
        match_score: opp.match_score,
        source: opp.source || opp.type || "Internal",
        missing_skills: opp.missing_skills || [],
        apply_url: opp.apply_url || opp.job_url || ""
      };

      await trackOpportunity(opportunityToTrack);
      toast.success("Opportunity added to your tracker");
      
      invalidateApiCache("tracked_opportunities");
      invalidateApiCache("opportunities_feedback");
      invalidateApiCache("opportunities_followups");
      
      const trackRes = await fetchTrackedOpportunities();
      if (trackRes && trackRes.status === "success") {
        setTrackedOpps(trackRes.tracked || []);
        const newNotes = { ...notesText };
        trackRes.tracked.forEach(item => {
          newNotes[item.opportunity_id] = item.notes || "";
        });
        setNotesText(newNotes);
      }
      const feedRes = await fetchOpportunitiesFeedback();
      if (feedRes && feedRes.status === "success") {
        setFeedbackData(feedRes);
      }
      const followRes = await fetchOpportunitiesFollowups();
      if (followRes && followRes.status === "success") {
        setFollowups(followRes.followups || []);
      }
    } catch (err) {
      // Rollback optimistic state
      setTrackedOpps(previousTrackedOpps);
      toast.error(err.message || "Failed to track opportunity.");
    } finally {
      setSavingId(null);
    }
  };

  // 2. Change Opportunity Status
  const handleStatusChange = async (oppId, newStatus) => {
    try {
      setUpdatingId(oppId);
      await changeOpportunityStatus(oppId, newStatus, notesText[oppId]);
      toast.success(`Application stage updated to: ${newStatus}`);
      
      invalidateApiCache("tracked_opportunities");
      invalidateApiCache("opportunities_feedback");
      invalidateApiCache("opportunities_followups");
      
      const trackRes = await fetchTrackedOpportunities();
      if (trackRes && trackRes.status === "success") {
        setTrackedOpps(trackRes.tracked || []);
      }
      const feedRes = await fetchOpportunitiesFeedback();
      if (feedRes && feedRes.status === "success") {
        setFeedbackData(feedRes);
      }
      const followRes = await fetchOpportunitiesFollowups();
      if (followRes && followRes.status === "success") {
        setFollowups(followRes.followups || []);
      }
    } catch (err) {
      toast.error(err.message || "Failed to update tracking stage.");
    } finally {
      setUpdatingId(null);
    }
  };

  // 3. Save Notes Update
  const handleNotesSave = async (oppId) => {
    try {
      setUpdatingId(oppId);
      const currentItem = trackedOpps.find(item => item.opportunity_id === oppId);
      const currentStatus = currentItem ? currentItem.status : "Saved";
      
      await changeOpportunityStatus(oppId, currentStatus, notesText[oppId]);
      toast.success("Application notes updated!");
      
      invalidateApiCache("tracked_opportunities");
      invalidateApiCache("opportunities_feedback");
      invalidateApiCache("opportunities_followups");
      
      const trackRes = await fetchTrackedOpportunities();
      if (trackRes && trackRes.status === "success") {
        setTrackedOpps(trackRes.tracked || []);
      }
      const feedRes = await fetchOpportunitiesFeedback();
      if (feedRes && feedRes.status === "success") {
        setFeedbackData(feedRes);
      }
      const followRes = await fetchOpportunitiesFollowups();
      if (followRes && followRes.status === "success") {
        setFollowups(followRes.followups || []);
      }
    } catch (err) {
      toast.error(err.message || "Failed to update notes.");
    } finally {
      setUpdatingId(null);
    }
  };

  const isOpportunitySaved = (opp) => {
    const oppId = `opp_${opp.company.replace(/\s+/g, "_").toLowerCase()}_${opp.title.replace(/\s+/g, "_").toLowerCase()}`;
    return trackedOpps.some(item => item.opportunity_id === oppId);
  };

  const getSavedStatus = (opp) => {
    const oppId = `opp_${opp.company.replace(/\s+/g, "_").toLowerCase()}_${opp.title.replace(/\s+/g, "_").toLowerCase()}`;
    const tracked = trackedOpps.find(item => item.opportunity_id === oppId);
    return tracked ? tracked.status : null;
  };

  const currentDataset = activeTab === "matches" ? opportunities : trackedOpps;

  const filteredItems = React.useMemo(() => {
    let items = currentDataset.filter(opp => {
      let typeMatch = true;
      if (filterType === "Remote") {
        typeMatch = opp.location?.toLowerCase().includes("remote") || opp.title?.toLowerCase().includes("remote");
      } else if (filterType === "Startups") {
        typeMatch = opp.company_size === "Startup";
      } else if (filterType === "Enterprise") {
        typeMatch = opp.company_size === "Enterprise";
      } else if (filterType === "High Salary") {
        typeMatch = (opp.salary || 0) > 120000;
      }
      
      const query = searchQuery.trim().toLowerCase();
      const queryMatch = query === "" || 
        opp.title?.toLowerCase().includes(query) ||
        opp.company?.toLowerCase().includes(query) ||
        (opp.reason && opp.reason.toLowerCase().includes(query));

      return typeMatch && queryMatch;
    });

    if (filterType === "Best Matches" || filterType === "All") {
      items.sort((a, b) => (b.match_score || 0) - (a.match_score || 0));
    }

    return items;
  }, [currentDataset, filterType, searchQuery]);

  const getDifficultyColor = (diff) => {
    switch (diff?.toLowerCase()) {
      case "easy": return { bg: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)", color: "#34d399" };
      case "medium": return { bg: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)", color: "#fbbf24" };
      case "hard": return { bg: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.2)", color: "#f87171" };
      default: return { bg: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff" };
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "#10b981"; // emerald
    if (score >= 60) return "#f59e0b"; // amber
    return "#6366f1"; // indigo
  };

  const getTimelineStepIndex = (status) => {
    if (status === "Rejected" || status === "Archived") return -1;
    return TIMELINE_STEPS.indexOf(status);
  };

  // Urgency Style Maps
  const getUrgencyBadgeStyle = (urg) => {
    switch (urg) {
      case "high": return { bg: "rgba(239, 68, 68, 0.15)", border: "1px solid rgba(239, 68, 68, 0.3)", color: "#f87171", label: "🔥 High Urgency" };
      case "medium": return { bg: "rgba(245, 158, 11, 0.15)", border: "1px solid rgba(245, 158, 11, 0.3)", color: "#fbbf24", label: "⚡ Medium Inactivity" };
      default: return { bg: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(255, 255, 255, 0.08)", color: "#a1a1aa", label: "💤 Low Priority" };
    }
  };

  // Dynamic Email template generator
  const generateFollowupEmail = (f) => {
    const text = `Subject: Application Follow-up: ${f.title} - ${user?.name || "Candidate"}

Dear Hiring Team at ${f.company},

I hope this email finds you well. 

I am writing to briefly follow up on my application for the ${f.title} position, which I submitted approximately ${f.days_elapsed} days ago. I remain incredibly excited about the opportunity to bring my technical skills and overlap compatibility coordinates to the team at ${f.company}.

Please let me know if you require any additional information or further credentials from my side. I look forward to hearing about the next steps.

Thank you so much for your time and consideration.

Best regards,
${user?.name || "NeuraHire Candidate"}`;

    setEmailTemplate({ id: f.opportunity_id, text });
  };

  const handleCopyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Follow-up email template copied to clipboard!");
  };

  // High urgency count for tab notification bubble
  const highUrgencyCount = followups.filter(f => f.urgency === "high" || f.urgency === "medium").length;

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(circle at top left, #120e2e, #09090b 60%)",
      color: "#f4f4f5",
      padding: "2.5rem 1.5rem",
      fontFamily: "'Inter', sans-serif"
    }}>

      
      {/* ── HEADER BLOCK ── */}
      <header style={{ maxWidth: "1280px", margin: "0 auto 3rem auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1.5rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
            <div style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)", padding: "0.5rem", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ClipboardList size={20} style={{ color: "#fff" }} />
            </div>
            <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#818cf8", textTransform: "uppercase", letterSpacing: "0.15em" }}>Workflow Tooling</span>
          </div>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "800", background: "linear-gradient(to right, #ffffff, #a1a1aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: 0 }}>Career Opportunities</h1>
          <p style={{ color: "#71717a", fontSize: "1.05rem", marginTop: "0.5rem", maxWidth: "600px" }}>
            Orchestrate job applications and leverage intelligent follow-up guides to ensure your active pipelines never go cold.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button 
            onClick={handleRefresh}
            style={{
              background: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "#d1d5db",
              padding: "0.75rem 1.25rem",
              borderRadius: "12px",
              fontSize: "0.9rem",
              fontWeight: "500",
              cursor: "pointer",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
          >
            Recalculate Pipeline
          </button>
        </div>
      </header>

      <main style={{ maxWidth: "1280px", margin: "0 auto" }}>
        
        {/* ── WORKSPACE TAB SWITCHER ── */}
        <section className="opps-tabs-container" style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.08)", marginBottom: "2.5rem", gap: "2rem", overflowX: "auto" }}>
          <button
            onClick={() => setActiveTab("matches")}
            style={{
              background: "none",
              border: "none",
              borderBottom: activeTab === "matches" ? "3px solid #818cf8" : "3px solid transparent",
              color: activeTab === "matches" ? "#fff" : "#71717a",
              paddingBottom: "1rem",
              fontSize: "1.05rem",
              fontWeight: "700",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              whiteSpace: "nowrap"
            }}
          >
            <Zap size={17} style={{ color: activeTab === "matches" ? "#818cf8" : "#71717a" }} />
            AI Compatibility Matches
          </button>

          <button
            onClick={() => setActiveTab("tracker")}
            style={{
              background: "none",
              border: "none",
              borderBottom: activeTab === "tracker" ? "3px solid #818cf8" : "3px solid transparent",
              color: activeTab === "tracker" ? "#fff" : "#71717a",
              paddingBottom: "1rem",
              fontSize: "1.05rem",
              fontWeight: "700",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              whiteSpace: "nowrap"
            }}
          >
            <ClipboardList size={17} style={{ color: activeTab === "tracker" ? "#818cf8" : "#71717a" }} />
            My Application Tracker
            {trackedOpps.length > 0 && (
              <span style={{ 
                background: "rgba(129, 140, 248, 0.15)", 
                color: "#c7d2fe", 
                fontSize: "0.75rem", 
                padding: "0.1rem 0.5rem", 
                borderRadius: "999px",
                border: "1px solid rgba(129, 140, 248, 0.3)"
              }}>
                {trackedOpps.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("feedback")}
            style={{
              background: "none",
              border: "none",
              borderBottom: activeTab === "feedback" ? "3px solid #818cf8" : "3px solid transparent",
              color: activeTab === "feedback" ? "#fff" : "#71717a",
              paddingBottom: "1rem",
              fontSize: "1.05rem",
              fontWeight: "700",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              whiteSpace: "nowrap"
            }}
          >
            <Trophy size={17} style={{ color: activeTab === "feedback" ? "#818cf8" : "#71717a" }} />
            Application Intelligence
          </button>

          <button
            onClick={() => setActiveTab("followups")}
            style={{
              background: "none",
              border: "none",
              borderBottom: activeTab === "followups" ? "3px solid #818cf8" : "3px solid transparent",
              color: activeTab === "followups" ? "#fff" : "#71717a",
              paddingBottom: "1rem",
              fontSize: "1.05rem",
              fontWeight: "700",
              cursor: "pointer",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              whiteSpace: "nowrap"
            }}
          >
            <Clock size={17} style={{ color: activeTab === "followups" ? "#818cf8" : "#71717a" }} />
            Follow-Up Center
            {highUrgencyCount > 0 && (
              <span style={{ 
                background: "linear-gradient(135deg, #ef4444, #f87171)", 
                color: "#fff", 
                fontSize: "0.75rem", 
                padding: "0.1rem 0.5rem", 
                borderRadius: "999px",
                boxShadow: "0 0 10px rgba(239, 68, 68, 0.4)",
                fontWeight: "700"
              }}>
                {highUrgencyCount}
              </span>
            )}
          </button>
        </section>

        {/* ── LOADER FOR ALL TABS ── */}
        {loading ? (
          activeTab === "matches" ? (
            <div className="opps-matches-skeleton" style={{ display: "grid", gridTemplateColumns: "250px 1fr 300px", gap: "2rem", alignItems: "start" }}>
              <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: "16px", padding: "1.5rem", height: "400px" }}>
                <SkeletonLoader height="20px" width="40%" style={{ marginBottom: "2rem" }} />
                {[1, 2, 3, 4, 5].map(i => <SkeletonLoader key={i} height="40px" width="100%" style={{ marginBottom: "1rem", borderRadius: "10px" }} />)}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {[1, 2, 3].map(i => (
                  <div key={i} style={{ background: "rgba(255,255,255,0.02)", borderRadius: "16px", padding: "1.5rem", height: "140px" }}>
                    <SkeletonLoader height="24px" width="60%" style={{ marginBottom: "1rem" }} />
                    <SkeletonLoader height="16px" width="40%" style={{ marginBottom: "2rem" }} />
                  </div>
                ))}
              </div>
              <div style={{ background: "rgba(255,255,255,0.02)", borderRadius: "16px", padding: "1.5rem", height: "500px" }}>
                <SkeletonLoader height="20px" width="50%" style={{ marginBottom: "2rem" }} />
                {[1, 2, 3].map(i => <SkeletonLoader key={i} height="60px" width="100%" style={{ marginBottom: "1.5rem", borderRadius: "12px" }} />)}
              </div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
              {[1, 2, 3].map(idx => (
                <div key={idx} style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", padding: "1.5rem", borderRadius: "20px", height: "340px" }}>
                  <SkeletonLoader height="30px" width="70%" style={{ marginBottom: "1rem" }} />
                  <SkeletonLoader height="20px" width="40%" style={{ marginBottom: "2rem" }} />
                  <SkeletonLoader height="80px" width="100%" style={{ marginBottom: "1.5rem" }} />
                  <SkeletonLoader height="40px" width="50%" />
                </div>
              ))}
            </div>
          )
        ) : error ? (
          <div style={{ textAlign: "center", padding: "4rem 2rem", border: "1px dashed rgba(239, 68, 68, 0.2)", borderRadius: "20px", background: "rgba(239, 68, 68, 0.02)" }}>
            <AlertCircle size={40} style={{ color: "#ef4444", marginBottom: "1rem" }} />
            <h3 style={{ color: "#fff", fontSize: "1.2rem", fontWeight: "600", margin: "0 0 0.5rem 0" }}>System Fetch Regression</h3>
            <p style={{ color: "#a1a1aa", margin: 0 }}>{error}</p>
          </div>
        ) : activeTab === "followups" ? (
          
          /* ── PIPELINE FOLLOW-UP CENTER TAB (Day 34) ── */
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}
          >
            {/* Assistant Header Welcome Card */}
            <div style={{ 
              background: "linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(168, 85, 247, 0.05) 100%)", 
              border: "1px solid rgba(99, 102, 241, 0.2)", 
              padding: "2rem", 
              borderRadius: "24px",
              display: "flex",
              alignItems: "center",
              gap: "1.5rem",
              flexWrap: "wrap",
              backdropFilter: "blur(12px)"
            }}>
              <div style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)", padding: "1rem", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Clock size={28} style={{ color: "#fff" }} />
              </div>
              <div style={{ flex: 1, minWidth: "280px" }}>
                <h3 style={{ fontSize: "1.3rem", fontWeight: "800", color: "#fff", margin: "0 0 0.35rem 0" }}>NeuraHire Pipeline Assistant</h3>
                <p style={{ color: "#d1d5db", fontSize: "0.95rem", margin: 0, lineHeight: "1.5", maxWidth: "800px" }}>
                  Active applications stall when left idle. Our automated timeline monitoring highlights roles needing attention based on elapsed submission durations. Act on recommendations below to keep your pipelines alive.
                </p>
              </div>
            </div>

            {/* Empty Follow-ups Case */}
            {followups.length === 0 ? (
              <div style={{ textAlign: "center", padding: "5rem 2rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "20px", background: "rgba(255,255,255,0.01)" }}>
                <CheckCircle2 size={40} style={{ color: "#34d399", marginBottom: "1.5rem" }} />
                <h3 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: "0 0 0.5rem 0" }}>All Pipelines Active!</h3>
                <p style={{ color: "#71717a", maxWidth: "460px", margin: "0 auto", fontSize: "0.95rem", lineHeight: "1.5" }}>
                  Every tracked application is currently within safe inactivity limits. We will signal immediate priorities the moment pipeline stages exceed threshold limits.
                </p>
              </div>
            ) : (
              /* Followups Grid Layout (Phase 6 sorted by urgency levels) */
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
                {followups.map((f, idx) => {
                  const urgStyle = getUrgencyBadgeStyle(f.urgency);
                  const showTemplate = emailTemplate.id === f.opportunity_id;
                  
                  return (
                    <motion.article
                      key={f.opportunity_id}
                      layout
                      initial={{ scale: 0.98, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      style={{
                        background: "rgba(255,255,255,0.02)",
                        border: f.urgency === "high" ? "1px solid rgba(239, 68, 68, 0.25)" : "1px solid rgba(255,255,255,0.06)",
                        borderRadius: "24px",
                        padding: "2rem",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        backdropFilter: "blur(12px)",
                        position: "relative",
                        overflow: "hidden",
                        transition: "all 0.3s ease",
                        boxShadow: "0 10px 30px -15px rgba(0,0,0,0.3)"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-4px)";
                        e.currentTarget.style.borderColor = f.urgency === "high" ? "rgba(239, 68, 68, 0.4)" : "rgba(99, 102, 241, 0.3)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.borderColor = f.urgency === "high" ? "rgba(239, 68, 68, 0.25)" : "rgba(255,255,255,0.06)";
                      }}
                    >
                      {/* Urgency Overlay Mesh */}
                      <div style={{
                        position: "absolute",
                        top: "-20%",
                        right: "-20%",
                        width: "140px",
                        height: "140px",
                        borderRadius: "50%",
                        background: `radial-gradient(circle, ${f.urgency === "high" ? "rgba(239, 68, 68, 0.08)" : "rgba(99, 102, 241, 0.05)"} 0%, transparent 70%)`,
                        pointerEvents: "none"
                      }} />

                      <div>
                        {/* Status + Urgency Row */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                          <span style={{ 
                            fontSize: "0.75rem", 
                            fontWeight: "600", 
                            background: urgStyle.bg, 
                            border: urgStyle.border, 
                            color: urgStyle.color, 
                            padding: "0.25rem 0.6rem", 
                            borderRadius: "6px" 
                          }}>
                            {urgStyle.label}
                          </span>
                          <span style={{ 
                            fontSize: "0.75rem", 
                            fontWeight: "700", 
                            background: "rgba(255,255,255,0.04)", 
                            border: "1px solid rgba(255,255,255,0.08)", 
                            color: "#fff", 
                            padding: "0.25rem 0.6rem", 
                            borderRadius: "6px" 
                          }}>
                            {f.status}
                          </span>
                        </div>

                        {/* Title & Company */}
                        <h3 style={{ fontSize: "1.25rem", fontWeight: "700", color: "#fff", margin: "0 0 0.25rem 0" }}>{f.title}</h3>
                        <div style={{ color: "#818cf8", fontSize: "0.85rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "1.25rem" }}>
                          <Briefcase size={14} />
                          <span>{f.company}</span>
                          <span style={{ color: "#3f3f46" }}>•</span>
                          <span style={{ color: "#f87171", display: "flex", alignItems: "center", gap: "0.2rem", fontWeight: "700" }}>
                            <Clock size={12} /> {f.days_elapsed} days stalled
                          </span>
                        </div>

                        {/* Stalled Insight Box (Phase 2) */}
                        <div style={{ 
                          background: f.urgency === "high" ? "rgba(239, 68, 68, 0.04)" : "rgba(255,255,255,0.01)", 
                          border: f.urgency === "high" ? "1px solid rgba(239, 68, 68, 0.1)" : "1px solid rgba(255,255,255,0.04)", 
                          padding: "1rem", 
                          borderRadius: "14px", 
                          marginBottom: "1.25rem" 
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: f.urgency === "high" ? "#f87171" : "#a1a1aa", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.4rem" }}>
                            <AlertCircle size={12} />
                            <span>Pipeline Warning Signal</span>
                          </div>
                          <p style={{ color: "#d1d5db", fontSize: "0.85rem", lineHeight: "1.4", margin: 0 }}>{f.insight}</p>
                        </div>

                        {/* Recommended Action Box (Phase 3) */}
                        <div style={{ 
                          background: "linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(168, 85, 247, 0.05))", 
                          border: "1px solid rgba(99, 102, 241, 0.15)", 
                          padding: "1rem", 
                          borderRadius: "14px", 
                          marginBottom: "1.5rem" 
                        }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#818cf8", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.4rem" }}>
                            <Zap size={12} />
                            <span>Recommended AI Response</span>
                          </div>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span style={{ color: "#fff", fontSize: "0.9rem", fontWeight: "700" }}>{f.action}</span>
                            <span style={{ color: "#a1a1aa", fontSize: "0.72rem" }}>Based on pipeline rules</span>
                          </div>
                        </div>

                        {/* Dynamic Email Template Generator Area */}
                        {showTemplate && (
                          <motion.div 
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            style={{ 
                              background: "#09090b", 
                              border: "1px solid rgba(255,255,255,0.08)", 
                              borderRadius: "14px", 
                              padding: "1rem", 
                              marginBottom: "1.5rem",
                              position: "relative"
                            }}
                          >
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                              <span style={{ fontSize: "0.72rem", color: "#71717a", fontWeight: "700", textTransform: "uppercase" }}>Generated Follow-up Draft</span>
                              <button 
                                onClick={() => handleCopyToClipboard(emailTemplate.text)}
                                style={{
                                  background: "rgba(255,255,255,0.05)",
                                  border: "none",
                                  color: "#818cf8",
                                  padding: "0.3rem 0.6rem",
                                  borderRadius: "6px",
                                  fontSize: "0.7rem",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.2rem"
                                }}
                              >
                                <Copy size={11} /> Copy
                              </button>
                            </div>
                            <pre style={{ 
                              margin: 0, 
                              whiteSpace: "pre-wrap", 
                              fontSize: "0.75rem", 
                              color: "#d1d5db", 
                              maxHeight: "180px", 
                              overflowY: "auto",
                              fontFamily: "inherit",
                              lineHeight: "1.4"
                            }}>{emailTemplate.text}</pre>
                          </motion.div>
                        )}

                      </div>

                      {/* Action buttons */}
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {f.action === "Send follow-up" ? (
                          <button
                            onClick={() => generateFollowupEmail(f)}
                            style={{
                              background: "linear-gradient(135deg, #6366f1, #a855f7)",
                              border: "none",
                              color: "#fff",
                              padding: "0.7rem 1rem",
                              borderRadius: "10px",
                              fontSize: "0.8rem",
                              fontWeight: "700",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "0.4rem",
                              flex: 1
                            }}
                          >
                            <Mail size={14} />
                            <span>Draft Follow-Up Email</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleStatusChange(f.opportunity_id, f.action === "Apply now" ? "Applied" : "Archived")}
                            style={{
                              background: "rgba(255,255,255,0.04)",
                              border: "1px solid rgba(255,255,255,0.08)",
                              color: "#fff",
                              padding: "0.7rem 1rem",
                              borderRadius: "10px",
                              fontSize: "0.8rem",
                              fontWeight: "700",
                              cursor: "pointer",
                              flex: 1
                            }}
                          >
                            {f.action === "Apply now" ? "Mark as Applied" : "Move to Archive"}
                          </button>
                        )}

                        <button
                          onClick={() => handleStatusChange(f.opportunity_id, "Archived")}
                          style={{
                            background: "rgba(239, 68, 68, 0.05)",
                            border: "1px solid rgba(239, 68, 68, 0.15)",
                            color: "#f87171",
                            padding: "0.7rem 1rem",
                            borderRadius: "10px",
                            fontSize: "0.8rem",
                            fontWeight: "700",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.25rem"
                          }}
                        >
                          Archive
                        </button>
                      </div>

                    </motion.article>
                  );
                })}
              </div>
            )}

          </motion.section>
        ) : activeTab === "feedback" ? (
          
          /* ── APPLICATION FEEDBACK INTELLIGENCE TAB (Day 33) ── */
          <motion.section
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem" }}>
              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", padding: "1.5rem", borderRadius: "20px", backdropFilter: "blur(12px)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#a1a1aa" }}>Total Tracked</span>
                  <div style={{ background: "rgba(99,102,241,0.1)", padding: "0.4rem", borderRadius: "8px" }}>
                    <Briefcase size={16} style={{ color: "#818cf8" }} />
                  </div>
                </div>
                <h2 style={{ fontSize: "2.2rem", fontWeight: "800", color: "#fff", margin: 0 }}>{feedbackData?.metrics.total_tracked}</h2>
                <div style={{ display: "flex", gap: "0.6rem", color: "#71717a", fontSize: "0.75rem", marginTop: "0.6rem" }}>
                  <span>{feedbackData?.metrics.applied_count} Applied</span>
                  <span>•</span>
                  <span>{feedbackData?.metrics.saved_count} Saved</span>
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", padding: "1.5rem", borderRadius: "20px", backdropFilter: "blur(12px)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#a1a1aa" }}>Active Interviews</span>
                  <div style={{ background: "rgba(245,158,11,0.1)", padding: "0.4rem", borderRadius: "8px" }}>
                    <Clock size={16} style={{ color: "#fbbf24" }} />
                  </div>
                </div>
                <h2 style={{ fontSize: "2.2rem", fontWeight: "800", color: "#fff", margin: 0 }}>{feedbackData?.metrics.interview_count}</h2>
                <div style={{ color: "#fbbf24", fontSize: "0.75rem", fontWeight: "600", marginTop: "0.6rem" }}>
                  Hiring interactions in progress
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", padding: "1.5rem", borderRadius: "20px", backdropFilter: "blur(12px)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: "600", color: "#a1a1aa" }}>Offers Received</span>
                  <div style={{ background: "rgba(16,185,129,0.1)", padding: "0.4rem", borderRadius: "8px" }}>
                    <Trophy size={16} style={{ color: "#34d399" }} />
                  </div>
                </div>
                <h2 style={{ fontSize: "2.2rem", fontWeight: "800", color: "#fff", margin: 0 }}>{feedbackData?.metrics.offer_count}</h2>
                <div style={{ color: "#34d399", fontSize: "0.75rem", fontWeight: "600", marginTop: "0.6rem" }}>
                  Late-stage closing validation
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", padding: "1.5rem", borderRadius: "20px", backdropFilter: "blur(12px)", display: "flex", alignItems: "center", gap: "1.25rem" }}>
                <div style={{ position: "relative", width: "64px", height: "64px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="64" height="64" viewBox="0 0 36 36">
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      stroke="linear-gradient(135deg, #6366f1, #a855f7)"
                      strokeDasharray={`${feedbackData?.metrics.interview_conversion_rate}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span style={{ position: "absolute", fontSize: "0.95rem", fontWeight: "800", color: "#fff" }}>
                    {feedbackData?.metrics.interview_conversion_rate}%
                  </span>
                </div>
                <div>
                  <div style={{ fontSize: "0.95rem", fontWeight: "700", color: "#fff" }}>Callback Rate</div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Interview yield from submissions</div>
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: "700", color: "#fff", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Lightbulb size={18} style={{ color: "#fbbf24" }} />
                Identified Outcome Signal Patterns
              </h3>
              
              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}>
                {feedbackData?.patterns.map((pat, pIdx) => {
                  const isWarning = pat.type === "warning";
                  const isSuccess = pat.type === "success";
                  
                  return (
                    <motion.div
                      key={pIdx}
                      initial={{ scale: 0.98, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: pIdx * 0.05 }}
                      style={{
                        background: isWarning 
                          ? "rgba(239, 68, 68, 0.02)" 
                          : isSuccess 
                            ? "rgba(16, 185, 129, 0.02)" 
                            : "rgba(99, 102, 241, 0.02)",
                        border: isWarning 
                          ? "1px solid rgba(239, 68, 68, 0.2)" 
                          : isSuccess 
                            ? "1px solid rgba(16, 185, 129, 0.2)" 
                            : "1px solid rgba(99, 102, 241, 0.2)",
                        borderRadius: "16px",
                        padding: "1.25rem 1.5rem",
                        display: "flex",
                        gap: "1rem",
                        alignItems: "flex-start",
                        backdropFilter: "blur(8px)"
                      }}
                    >
                      {isWarning ? (
                        <AlertTriangle size={20} style={{ color: "#f87171", flexShrink: 0, marginTop: "0.1rem" }} />
                      ) : isSuccess ? (
                        <CheckCircle2 size={20} style={{ color: "#34d399", flexShrink: 0, marginTop: "0.1rem" }} />
                      ) : (
                        <Zap size={20} style={{ color: "#818cf8", flexShrink: 0, marginTop: "0.1rem" }} />
                      )}
                      <div>
                        <h4 style={{ fontSize: "0.95rem", fontWeight: "700", color: "#fff", margin: "0 0 0.25rem 0" }}>{pat.title}</h4>
                        <p style={{ color: "#a1a1aa", fontSize: "0.85rem", margin: 0, lineHeight: "1.5" }}>{pat.description}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
              <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "24px", padding: "2rem", backdropFilter: "blur(12px)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#34d399", fontSize: "1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1.5rem" }}>
                  <Star size={16} fill="#34d399" />
                  <span>Verified Strengths</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {feedbackData?.insights.strengths.map((str, sIdx) => (
                    <div key={sIdx} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                      <CheckCircle2 size={16} style={{ color: "#34d399", flexShrink: 0, marginTop: "0.1rem" }} />
                      <span style={{ color: "#d1d5db", fontSize: "0.875rem", lineHeight: "1.4" }}>{str}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "24px", padding: "2rem", backdropFilter: "blur(12px)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#f87171", fontSize: "1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1.5rem" }}>
                  <Flame size={16} style={{ color: "#f87171" }} />
                  <span>Identified Gaps</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {feedbackData?.insights.weaknesses.map((weak, wIdx) => (
                    <div key={wIdx} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                      <AlertCircle size={16} style={{ color: "#f87171", flexShrink: 0, marginTop: "0.1rem" }} />
                      <span style={{ color: "#d1d5db", fontSize: "0.875rem", lineHeight: "1.4" }}>{weak}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "24px", padding: "2rem", backdropFilter: "blur(12px)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#818cf8", fontSize: "1rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1.5rem" }}>
                  <Zap size={16} style={{ color: "#818cf8" }} />
                  <span>Up-skilling Roadmaps</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {feedbackData?.insights.recommendations.map((rec, rIdx) => (
                    <div key={rIdx} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
                      <ArrowRight size={16} style={{ color: "#818cf8", flexShrink: 0, marginTop: "0.1rem" }} />
                      <span style={{ color: "#d1d5db", fontSize: "0.875rem", lineHeight: "1.4" }}>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>
        ) : (
          
          /* ── TRADITIONAL OPPORTUNITIES MATCHES & TRACKER GRID ── */
          <>
            {activeTab === "matches" ? (
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "2rem"
              }}>
                <style>{`
                  @media (min-width: 1024px) {
                    .ci-dashboard {
                      grid-template-columns: 240px 1fr 300px !important;
                    }
                  }
                  @media (max-width: 1023px) and (min-width: 768px) {
                    .ci-dashboard {
                      grid-template-columns: 220px 1fr !important;
                    }
                    .ci-sidebar-right {
                      display: none !important;
                    }
                  }
                  @media (max-width: 767px) {
                    .ci-dashboard {
                      grid-template-columns: 1fr !important;
                    }
                    .ci-sidebar-left {
                      display: none !important;
                    }
                    .ci-sidebar-right {
                      display: none !important;
                    }
                  }
                `}</style>
                
                <div className="ci-dashboard" style={{ display: "grid", gap: "2.5rem", width: "100%", gridColumn: "1 / -1" }}>
                  {/* Left Sidebar */}
                  <div className="ci-sidebar-left">
                    <FilterSidebar activeFilter={filterType} onSelectFilter={setFilterType} />
                  </div>

                  {/* Center Feed */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                    {/* Config notice: live job search not set up */}
                    {configNotice && (
                      <div style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem", background: "rgba(251, 191, 36, 0.08)", border: "1px solid rgba(251, 191, 36, 0.25)", borderRadius: "12px", padding: "0.85rem 1.1rem", marginBottom: "1rem" }}>
                        <AlertTriangle size={16} style={{ color: "#fbbf24", flexShrink: 0, marginTop: "2px" }} />
                        <span style={{ color: "#fde68a", fontSize: "0.85rem", lineHeight: "1.5" }}>{configNotice}</span>
                      </div>
                    )}

                    {/* Search Bar Inline for Feed — type to filter, Enter to search live jobs */}
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "0.75rem 1.25rem", marginBottom: liveSearchActive ? "0.5rem" : "1rem" }}>
                      <Search size={16} style={{ color: "#71717a" }} />
                      <input
                        type="text"
                        placeholder="Search live jobs by role or keyword, then press Enter…"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter") handleLiveSearch(); }}
                        style={{ background: "none", border: "none", color: "#fff", outline: "none", fontSize: "0.95rem", width: "100%" }}
                      />
                      <button
                        onClick={() => handleLiveSearch()}
                        disabled={searching}
                        style={{ display: "flex", alignItems: "center", gap: "0.35rem", background: "linear-gradient(135deg, #6366f1, #a855f7)", border: "none", color: "#fff", padding: "0.4rem 0.9rem", borderRadius: "9999px", fontSize: "0.8rem", fontWeight: "700", cursor: searching ? "default" : "pointer", opacity: searching ? 0.6 : 1, whiteSpace: "nowrap" }}
                      >
                        {searching ? "Searching…" : "Search"}
                      </button>
                    </div>

                    {liveSearchActive && (
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem", fontSize: "0.8rem", color: "#94a3b8" }}>
                        <span>Showing live results for “{searchQuery}”.</span>
                        <button
                          onClick={handleRefresh}
                          style={{ background: "none", border: "none", color: "#818cf8", fontWeight: "600", cursor: "pointer", fontSize: "0.8rem" }}
                        >
                          ← Back to my matches
                        </button>
                      </div>
                    )}

                    {filteredItems.length === 0 ? (
                      <div style={{ textAlign: "center", padding: "5rem 2rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "20px", background: "linear-gradient(135deg, rgba(255,255,255,0.01), transparent)" }}>
                        <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "rgba(99, 102, 241, 0.1)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1.5rem auto", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                          <Zap size={20} style={{ color: "#818cf8" }} />
                        </div>
                        <h3 style={{ color: "#f8fafc", fontSize: "1.25rem", fontWeight: "700", margin: "0 0 0.5rem 0" }}>
                          No Intelligence Matches Found
                        </h3>
                        <p style={{ color: "#94a3b8", maxWidth: "420px", margin: "0 auto 2rem auto", fontSize: "0.95rem", lineHeight: "1.5" }}>
                          Your current coordinates don't align with these specific parameters. Try broadening your filters or optimizing your core resume to unlock new pathways.
                        </p>
                        <button
                          onClick={() => setFilterType("All")}
                          style={{
                            background: "linear-gradient(135deg, #6366f1, #a855f7)",
                            border: "none",
                            color: "#fff",
                            padding: "0.6rem 1.25rem",
                            borderRadius: "8px",
                            fontSize: "0.85rem",
                            fontWeight: "600",
                            cursor: "pointer"
                          }}
                        >
                          Clear Filters
                        </button>
                      </div>
                    ) : (
                      <AnimatePresence mode="popLayout">
                        {filteredItems.map(opp => {
                          const intelligence = calculateOpportunityIntelligence(opp, user);
                          const isSaved = isOpportunitySaved(opp);
                          
                          return (
                            <OpportunityCard 
                              key={`opp_${opp.company}_${opp.title}`}
                              opportunity={opp}
                              intelligence={intelligence}
                              isSaved={isSaved}
                              onSave={handleSaveOpportunity}
                            />
                          );
                        })}
                      </AnimatePresence>
                    )}
                  </div>

                  {/* Right Sidebar */}
                  <div className="ci-sidebar-right">
                    <IntelligenceSidebar opportunities={opportunities} />
                  </div>
                </div>
              </div>
            ) : (
              /* --- TRACKER RENDERING --- */
              <>
                <section style={{ 
                  display: "flex", 
                  justifyContent: "space-between", 
                  alignItems: "center", 
                  flexWrap: "wrap", 
                  gap: "1rem", 
                  background: "rgba(255, 255, 255, 0.01)", 
                  border: "1px solid rgba(255, 255, 255, 0.04)", 
                  padding: "1rem", 
                  borderRadius: "16px",
                  backdropFilter: "blur(8px)",
                  marginBottom: "2.5rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "10px", padding: "0.5rem 1rem", minWidth: "280px" }}>
                    <Search size={16} style={{ color: "#71717a" }} />
                    <input 
                      type="text" 
                      placeholder="Search tracked applications..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ background: "none", border: "none", color: "#fff", outline: "none", fontSize: "0.9rem", width: "100%" }}
                    />
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {["All", "Full-time", "Project", "Certification", "Entry-level"].map((type) => (
                      <button
                        key={type}
                        onClick={() => setFilterType(type)}
                        style={{
                          background: filterType === type ? "linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15))" : "rgba(255,255,255,0.02)",
                          border: filterType === type ? "1px solid rgba(99, 102, 241, 0.4)" : "1px solid rgba(255,255,255,0.05)",
                          color: filterType === type ? "#c7d2fe" : "#a1a1aa",
                          padding: "0.5rem 1rem",
                          borderRadius: "999px",
                          fontSize: "0.85rem",
                          fontWeight: "500",
                          cursor: "pointer",
                          transition: "all 0.2s ease"
                        }}
                      >
                        {type === "All" ? "⚡ All Paths" : type}
                      </button>
                    ))}
                  </div>
                </section>

                {filteredItems.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "5rem 2rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "20px", background: "rgba(255,255,255,0.01)" }}>
                    <Briefcase size={40} style={{ color: "#71717a", marginBottom: "1.5rem" }} />
                    <h3 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: "0 0 0.5rem 0" }}>Tracker Is Currently Empty</h3>
                    <p style={{ color: "#71717a", maxWidth: "460px", margin: "0 auto 1.5rem auto", fontSize: "0.95rem", lineHeight: "1.5" }}>
                      No job opportunities have been saved yet. Browse our AI Compatibility Matches tab and click 'Save to Tracker' on roles you are targeting.
                    </p>
                  </div>
                ) : (
                  <motion.div 
                    layout
                    style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}
                  >
                    <AnimatePresence mode="popLayout">
                      {filteredItems.map((opp, idx) => {
                        const diffStyle = getDifficultyColor(opp.difficulty);
                        const scoreColor = getScoreColor(opp.match_score);
                        const oppId = opp.opportunity_id;
                        
                        return (
                          <motion.article
                            key={oppId}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.3, delay: idx * 0.05 }}
                            style={{
                              background: "rgba(255,255,255,0.02)",
                              border: "1px solid rgba(255,255,255,0.06)",
                              borderRadius: "24px",
                              padding: "2rem",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                              position: "relative",
                              overflow: "hidden",
                              backdropFilter: "blur(12px)",
                              transition: "all 0.3s ease",
                              boxShadow: "0 10px 30px -15px rgba(0,0,0,0.3)"
                            }}
                          >
                            <div style={{
                              position: "absolute",
                              top: "-20%",
                              right: "-20%",
                              width: "150px",
                              height: "150px",
                              borderRadius: "50%",
                              background: `radial-gradient(circle, ${scoreColor}15 0%, transparent 70%)`,
                              pointerEvents: "none"
                            }} />

                            <div>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                                <span style={{ fontSize: "0.75rem", fontWeight: "600", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#a1a1aa", padding: "0.25rem 0.6rem", borderRadius: "6px" }}>
                                  {opp.type}
                                </span>
                                <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                                  <span style={{ fontSize: "0.75rem", fontWeight: "600", background: diffStyle.bg, border: diffStyle.border, color: diffStyle.color, padding: "0.25rem 0.6rem", borderRadius: "6px" }}>
                                    {opp.difficulty}
                                  </span>
                                </div>
                              </div>

                              <h3 style={{ fontSize: "1.3rem", fontWeight: "700", color: "#fff", margin: "0 0 0.25rem 0" }}>{opp.title}</h3>
                              <div style={{ color: "#818cf8", fontSize: "0.85rem", fontWeight: "600", display: "flex", alignItems: "center", gap: "0.4rem", marginBottom: "1.25rem" }}>
                                <Briefcase size={14} />
                                <span>{opp.company}</span>
                              </div>

                              <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", borderRadius: "14px", padding: "1.25rem 1rem", marginBottom: "1.5rem", position: "relative" }}>
                                <div style={{ fontSize: "0.75rem", fontWeight: "700", color: "#71717a", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1rem" }}>
                                  Application Progress Timeline
                                </div>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
                                  <div style={{ position: "absolute", left: "5%", right: "5%", height: "2px", background: "rgba(255,255,255,0.08)", top: "14px", zIndex: 1 }} />
                                  {getTimelineStepIndex(opp.status) >= 0 && (
                                    <div style={{ position: "absolute", left: "5%", width: `${(getTimelineStepIndex(opp.status) / (TIMELINE_STEPS.length - 1)) * 90}%`, height: "2px", background: "linear-gradient(to right, #6366f1, #818cf8)", top: "14px", zIndex: 1, transition: "all 0.4s ease" }} />
                                  )}
                                  {TIMELINE_STEPS.map((step, sIndex) => {
                                    const isActive = opp.status === step;
                                    const isCompleted = getTimelineStepIndex(opp.status) >= sIndex;
                                    return (
                                      <div key={step} style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 2, position: "relative" }}>
                                        <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: isActive ? "linear-gradient(135deg, #6366f1, #a855f7)" : isCompleted ? "rgba(16, 185, 129, 0.15)" : "#1e1e24", border: isActive ? "2px solid #a855f7" : isCompleted ? "2px solid #34d399" : "2px solid rgba(255,255,255,0.1)", boxShadow: isActive ? "0 0 12px rgba(168, 85, 247, 0.5)" : "none", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.3s ease" }}>
                                          {isCompleted && !isActive ? <Check size={12} style={{ color: "#34d399" }} /> : <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: isActive ? "#fff" : "rgba(255,255,255,0.2)" }} />}
                                        </div>
                                        <span style={{ fontSize: "0.68rem", fontWeight: isActive ? "800" : "500", color: isActive ? "#fff" : isCompleted ? "#d1d5db" : "#71717a", marginTop: "0.4rem" }}>{step}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div style={{ marginBottom: "1.5rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                                  <div style={{ fontSize: "0.75rem", fontWeight: "700", color: "#71717a", textTransform: "uppercase", letterSpacing: "0.05em" }}>Application Notepad</div>
                                  <button onClick={() => handleNotesSave(oppId)} disabled={updatingId === oppId} style={{ background: "none", border: "none", color: "#818cf8", fontSize: "0.75rem", fontWeight: "700", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                                    <Save size={12} /> Save notes
                                  </button>
                                </div>
                                <textarea
                                  value={notesText[oppId] || ""}
                                  onChange={(e) => setNotesText({ ...notesText, [oppId]: e.target.value })}
                                  placeholder="Add application details, deadlines, contact names..."
                                  style={{ width: "100%", height: "70px", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "10px", padding: "0.5rem", fontSize: "0.8rem", color: "#fff", resize: "none", outline: "none", fontFamily: "inherit" }}
                                />
                              </div>
                            </div>

                            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                              <div style={{ display: "flex", flexDirection: "column" }}>
                                <label style={{ fontSize: "0.7rem", fontWeight: "700", color: "#71717a", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.3rem" }}>Update Status Stage</label>
                                <div style={{ position: "relative" }}>
                                  <select
                                    value={opp.status}
                                    onChange={(e) => handleStatusChange(oppId, e.target.value)}
                                    disabled={updatingId === oppId}
                                    style={{ width: "100%", background: "#18181f", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", padding: "0.6rem 1rem", color: "#fff", fontSize: "0.85rem", fontWeight: "600", outline: "none", cursor: "pointer", appearance: "none", WebkitAppearance: "none" }}
                                  >
                                    {TRACKER_STATUSES.map(st => <option key={st} value={st}>{st}</option>)}
                                  </select>
                                  <ChevronDown size={14} style={{ color: "#71717a", position: "absolute", right: "12px", top: "12px", pointerEvents: "none" }} />
                                </div>
                              </div>

                              {opp.status_history && opp.status_history.length > 0 && (
                                <div style={{ background: "rgba(255,255,255,0.01)", borderRadius: "12px", padding: "0.75rem", border: "1px dashed rgba(255,255,255,0.04)" }}>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "#71717a", fontSize: "0.68rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.4rem" }}>
                                    <History size={11} /> <span>Timeline Transitions</span>
                                  </div>
                                  <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                                    {opp.status_history.slice(-3).reverse().map((h, hIdx) => (
                                      <div key={hIdx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.73rem" }}>
                                        <span style={{ color: "#a1a1aa", fontWeight: "600" }}>{h.status}</span>
                                        <span style={{ color: "#52525b", fontSize: "0.68rem" }}>
                                          {new Date(h.changed_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </motion.article>
                        );
                      })}
                    </AnimatePresence>
                  </motion.div>
                )}
              </>
            )}
          </>
        )}

      </main>

      <style>{`
        @media (max-width: 1024px) {
          .opps-matches-skeleton {
            grid-template-columns: 220px 1fr !important;
          }
          .opps-matches-skeleton > div:nth-child(3) {
            display: none !important;
          }
        }
        @media (max-width: 768px) {
          .opps-matches-skeleton {
            grid-template-columns: 1fr !important;
          }
          .opps-matches-skeleton > div:nth-child(1) {
            display: none !important;
          }
        }
        .opps-tabs-container::-webkit-scrollbar {
          display: none;
        }
        .opps-tabs-container {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .opps-tabs-container button {
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
