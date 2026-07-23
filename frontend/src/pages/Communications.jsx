import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  fetchCommunications,
  saveCommunication,
  updateCommunication,
  deleteCommunication,
  invalidateApiCache,
  generateNetworkingMessage
} from "../utils/apiClient";
import SkeletonLoader from "../components/SkeletonLoader";
import { useAuth } from "../context/AuthContext";
import { 
  Mail, 
  Search, 
  Plus, 
  Copy, 
  Check, 
  Edit3, 
  Trash2, 
  History, 
  Clock,
  Sparkles,
  ArrowRight,
  Briefcase,
  ChevronRight,
  Filter,
  CheckCircle2,
  AlertCircle,
  FileText,
  TrendingUp,
  Send,
  Calendar,
  Zap
} from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

const DRAFT_TYPES = [
  { value: "follow-up", label: "✉️ Follow-Up", color: "#fbbf24", bg: "rgba(245, 158, 11, 0.1)" },
  { value: "thank-you", label: "🌸 Thank-You", color: "#10b981", bg: "rgba(16, 185, 129, 0.1)" },
  { value: "interview response", label: "🎯 Interview Response", color: "#a855f7", bg: "rgba(168, 85, 247, 0.1)" },
  { value: "networking", label: "⚡ Networking Pitch", color: "#6366f1", bg: "rgba(99, 102, 241, 0.1)" }
];

const PRESETS = [
  {
    title: "Post-Interview Thank You",
    type: "thank-you",
    role: "Senior Full Stack Engineer",
    company: "Stripe",
    content: "Hi [Interviewer Name],\n\nThank you so much for the opportunity to speak with you today about the [Role] position at [Company]. I loved learning more about the engineering scaling challenges, particularly [mention a specific topic discussed].\n\nOur conversation confirmed that my experience align perfectly with [Company]'s objectives.\n\nLooking forward to hearing about next steps!\n\nBest regards,\n[Your Name]"
  },
  {
    title: "Cold Networking Outreach",
    type: "networking",
    role: "Machine Learning Scientist",
    company: "OpenAI",
    content: "Hi [Name],\n\nI hope you're having a great week. I've been following your updates on [Company]'s recent releases and was thoroughly inspired by your work.\n\nI am currently a technical specialist with a core focus on latency and training workflows. I would love to connect for a brief 10-minute chat next week to learn more about your team's approach.\n\nThanks so much,\n[Your Name]"
  },
  {
    title: "Stalled Application Follow-up",
    type: "follow-up",
    role: "Backend Engineer",
    company: "FastAPI Labs",
    content: "Dear Recruiting Team,\n\nI hope you're well. I am writing to briefly follow up on my application for the [Role] position, which I submitted last week.\n\nI remain deeply excited about the prospect of joining [Company] to help build robust backend architectures. Please let me know if you need any additional credentials from my side.\n\nThank you for your guidance!\n\nBest regards,\n[Your Name]"
  }
];

export default function Communications() {
  const { user } = useAuth();
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search + Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All");

  // Editing + Creating Modal/States
  const [showDrawer, setShowDrawer] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState({
    title: "",
    type: "follow-up",
    company: "",
    role: "",
    content: ""
  });

  // History Log Modal
  const [showHistoryId, setShowHistoryId] = useState(null);

  // AI Networking Coach
  const [coachType, setCoachType] = useState("cold-outreach");
  const [coachCompany, setCoachCompany] = useState("");
  const [coachRole, setCoachRole] = useState("");
  const [coachContext, setCoachContext] = useState("");
  const [coachLoading, setCoachLoading] = useState(false);

  const handleGenerateMessage = async () => {
    if (!coachCompany.trim() || !coachRole.trim()) {
      toast.error("Company and role are required.");
      return;
    }
    setCoachLoading(true);
    try {
      const res = await generateNetworkingMessage({
        message_type: coachType,
        company: coachCompany.trim(),
        role: coachRole.trim(),
        additional_context: coachContext.trim() || undefined,
      });
      if (res?.status === "success") {
        setIsEditing(false);
        setEditingId(null);
        const title = res.subject || `${res.label} - ${coachCompany.trim()}`;
        setFormState({
          title,
          type: "networking",
          company: coachCompany.trim(),
          role: coachRole.trim(),
          content: res.body,
        });
        setShowDrawer(true);
        if (res.tips?.length > 0) {
          toast.success(`Tip: ${res.tips[0]}`, { duration: 5000 });
        }
      } else {
        toast.error(res?.message || "Failed to generate message.");
      }
    } catch (err) {
      toast.error("AI generation failed. Try again.");
    } finally {
      setCoachLoading(false);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchCommunications();
      if (res && res.status === "success") {
        setDrafts(res.drafts || []);
      }
    } catch (err) {
      setError(err.message || "Failed to load communication workspace.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRefresh = async () => {
    invalidateApiCache("communications");
    await loadData();
    toast.success("Synchronized communication templates!");
  };

  const handleOpenNewDraft = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormState({
      title: "New Communication Draft",
      type: "follow-up",
      company: "",
      role: "",
      content: ""
    });
    setShowDrawer(true);
  };

  const handleApplyPreset = (preset) => {
    setFormState({
      title: preset.title,
      type: preset.type,
      company: preset.company,
      role: preset.role,
      content: preset.content.replace("[Your Name]", user?.name || "Candidate")
    });
  };

  const handleQuickTemplate = (presetIndex) => {
    const preset = PRESETS[presetIndex];
    if (preset) {
      setIsEditing(false);
      setEditingId(null);
      setFormState({
        title: preset.title,
        type: preset.type,
        company: preset.company,
        role: preset.role,
        content: preset.content.replace("[Your Name]", user?.name || "Candidate")
      });
      setShowDrawer(true);
    }
  };

  const handleOpenEdit = (d) => {
    setIsEditing(true);
    setEditingId(d.id);
    setFormState({
      title: d.title,
      type: d.type,
      company: d.company || "",
      role: d.role || "",
      content: d.content
    });
    setShowDrawer(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formState.title || !formState.content) {
      toast.error("Please fill in both draft title and content.");
      return;
    }

    try {
      if (isEditing) {
        await updateCommunication(editingId, formState);
        toast.success("Draft updated successfully!");
      } else {
        await saveCommunication(formState);
        toast.success("New draft saved successfully!");
      }
      
      invalidateApiCache("communications");
      setShowDrawer(false);
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to process draft.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to permanently delete this communication draft?")) return;
    try {
      await deleteCommunication(id);
      toast.success("Draft removed from workspace ledger.");
      invalidateApiCache("communications");
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to delete draft.");
    }
  };

  const handleCopyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Draft copied to clipboard!");
  };

  const handleRollback = async (draft, oldContent) => {
    try {
      const updatedPayload = {
        title: draft.title,
        type: draft.type,
        company: draft.company || "",
        role: draft.role || "",
        content: oldContent
      };
      await updateCommunication(draft.id, updatedPayload);
      toast.success("Content rolled back to historical version!");
      invalidateApiCache("communications");
      setShowHistoryId(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to roll back content.");
    }
  };

  const filteredDrafts = drafts.filter(d => {
    const typeMatch = filterType === "All" || d.type === filterType;
    const queryMatch = searchQuery === "" || 
      d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.company && d.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.role && d.role.toLowerCase().includes(searchQuery.toLowerCase()));

    return typeMatch && queryMatch;
  });

  const getCategoryColor = (type) => {
    return DRAFT_TYPES.find(t => t.value === type) || { color: "#fff", bg: "rgba(255,255,255,0.05)" };
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "radial-gradient(circle at top left, #120e2e, #09090b 60%)",
      color: "#f4f4f5",
      padding: "2.5rem 1.5rem",
      fontFamily: "'Inter', sans-serif"
    }}>


      {/* ── HEADER ── */}
      <header style={{ maxWidth: "1350px", margin: "0 auto 3rem auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "1.5rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
            <div style={{ background: "rgba(99, 102, 241, 0.08)", border: "1px solid rgba(99,102,241,0.25)", padding: "0.5rem", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Mail size={18} style={{ color: "#818cf8" }} />
            </div>
            <span style={{ fontSize: "0.72rem", fontWeight: "700", color: "#818cf8", textTransform: "uppercase", letterSpacing: "0.15em" }}>NeuraHire Career Outreach Hub</span>
          </div>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "800", background: "linear-gradient(to right, #ffffff, #a1a1aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: 0 }}>Career Outreach Hub</h1>
          <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.4rem", maxWidth: "600px" }}>
            Compose, track, and calibrate optimized cold pitches, follow-ups, and post-interview thank you notes.
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button 
            onClick={handleRefresh}
            style={{
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.06)",
              color: "#d1d5db",
              padding: "0.65rem 1.25rem",
              borderRadius: "12px",
              fontSize: "0.85rem",
              fontWeight: "600",
              cursor: "pointer",
              transition: "all 0.2s ease"
            }}
          >
            Sync Ledger
          </button>

          <button 
            onClick={handleOpenNewDraft}
            style={{
              background: "linear-gradient(135deg, #6366f1, #a855f7)",
              border: "none",
              color: "#fff",
              padding: "0.65rem 1.5rem",
              borderRadius: "12px",
              fontSize: "0.85rem",
              fontWeight: "700",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              boxShadow: "0 4px 15px rgba(99, 102, 241, 0.3)"
            }}
          >
            <Plus size={16} />
            <span>Create Draft</span>
          </button>
        </div>
      </header>

      <main className="comms-main" style={{ maxWidth: "1350px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 360px", gap: "2.5rem" }}>
        
        {/* LEFT COLUMN: Main Workspace & Drafts */}
        <section style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          
          {/* 1. OUTREACH STATISTICS GRID */}
          <div className="comms-stats" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
            {[
              { label: "Total Drafts", val: drafts.length, change: "All outreach", color: "#6366f1" },
              { label: "Follow-ups", val: drafts.filter(d => d.type === "follow-up").length, change: "In pipeline", color: "#10b981" },
              { label: "Thank-you Notes", val: drafts.filter(d => d.type === "thank-you").length, change: "Post-interview", color: "#38bdf8" },
              { label: "Refined", val: drafts.filter(d => d.edited || (d.edit_history && d.edit_history.length > 0)).length, change: "Edited drafts", color: "#fbbf24" }
            ].map((stat) => (
              <div key={stat.label} style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "16px", padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <span style={{ fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "#71717a", fontWeight: "600" }}>{stat.label}</span>
                <span style={{ fontSize: "1.5rem", fontWeight: "800", color: stat.color }}>{stat.val}</span>
                <span style={{ fontSize: "0.68rem", color: "#52525b" }}>{stat.change}</span>
              </div>
            ))}
          </div>

          {/* 2. QUICK OUTREACH PROMPT TEMPLATES */}
          <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "20px", padding: "1.5rem" }}>
            <h3 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#fff", fontWeight: "700", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "6px" }}>
              <Zap size={14} style={{ color: "#6366f1" }} /> Quick Outreach Templates
            </h3>
            <div className="comms-presets" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
              {PRESETS.map((p, idx) => (
                <div 
                  key={p.title} 
                  onClick={() => handleQuickTemplate(idx)}
                  style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "14px", padding: "1.25rem", cursor: "pointer", transition: "all 0.2s" }}
                  onMouseOver={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'; }}
                  onMouseOut={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
                >
                  <span style={{ fontSize: "0.68rem", textTransform: "uppercase", color: p.type === "thank-you" ? "#10b981" : p.type === "networking" ? "#6366f1" : "#fbbf24", fontWeight: "700" }}>
                    {p.type}
                  </span>
                  <h4 style={{ fontSize: "0.88rem", fontWeight: "700", color: "#fff", margin: "4px 0" }}>{p.title}</h4>
                  <p style={{ margin: 0, fontSize: "0.78rem", color: "#71717a", lineHeight: "1.3" }}>
                    Pre-filled optimized framework ready for copy & edit.
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* AI NETWORKING COACH */}
          <div style={{ background: "rgba(99,102,241,0.03)", border: "1px solid rgba(99,102,241,0.12)", borderRadius: "20px", padding: "1.5rem" }}>
            <h3 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#fff", fontWeight: "700", marginBottom: "0.25rem", display: "flex", alignItems: "center", gap: "6px" }}>
              <Sparkles size={14} style={{ color: "#818cf8" }} /> AI Networking Coach
            </h3>
            <p style={{ color: "#71717a", fontSize: "0.78rem", marginBottom: "1rem" }}>
              Generate personalized outreach messages powered by AI. Your skills and profile context are included automatically.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
              <div>
                <label style={{ fontSize: "0.72rem", color: "#71717a", display: "block", marginBottom: "0.25rem", fontWeight: "600" }}>Company *</label>
                <input
                  type="text" placeholder="e.g. Google"
                  value={coachCompany} onChange={(e) => setCoachCompany(e.target.value)}
                  style={{ width: "100%", background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                />
              </div>
              <div>
                <label style={{ fontSize: "0.72rem", color: "#71717a", display: "block", marginBottom: "0.25rem", fontWeight: "600" }}>Role *</label>
                <input
                  type="text" placeholder="e.g. Senior SWE"
                  value={coachRole} onChange={(e) => setCoachRole(e.target.value)}
                  style={{ width: "100%", background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
              <div>
                <label style={{ fontSize: "0.72rem", color: "#71717a", display: "block", marginBottom: "0.25rem", fontWeight: "600" }}>Message Type</label>
                <select
                  value={coachType} onChange={(e) => setCoachType(e.target.value)}
                  style={{ width: "100%", background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                >
                  <option value="cold-outreach">Cold Outreach Email</option>
                  <option value="linkedin-request">LinkedIn Connection Request</option>
                  <option value="referral-ask">Referral Request</option>
                  <option value="follow-up">Application Follow-Up</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.72rem", color: "#71717a", display: "block", marginBottom: "0.25rem", fontWeight: "600" }}>Extra Context (optional)</label>
                <input
                  type="text" placeholder="e.g. Met at a conference"
                  value={coachContext} onChange={(e) => setCoachContext(e.target.value)}
                  style={{ width: "100%", background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }}
                />
              </div>
            </div>

            <button
              onClick={handleGenerateMessage}
              disabled={coachLoading || !coachCompany.trim() || !coachRole.trim()}
              style={{
                background: coachLoading ? "rgba(99,102,241,0.2)" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                border: "none",
                color: "#fff",
                padding: "0.6rem 1.5rem",
                borderRadius: "10px",
                fontSize: "0.85rem",
                fontWeight: "700",
                cursor: coachLoading ? "wait" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                transition: "all 0.2s",
              }}
            >
              {coachLoading ? (
                <><span style={{ display: "inline-block", width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Generating...</>
              ) : (
                <><Sparkles size={14} /> Generate Message</>
              )}
            </button>
          </div>

          {/* 3. SEARCH & FILTER TOOLBAR */}
          <section style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center", 
            flexWrap: "wrap", 
            gap: "1rem", 
            background: "rgba(255, 255, 255, 0.01)", 
            border: "1px solid rgba(255, 255, 255, 0.04)", 
            padding: "0.75rem 1rem", 
            borderRadius: "16px"
          }}>
            {/* Search Box */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "10px", padding: "0.4rem 0.8rem", flex: 1, maxWidth: "300px" }}>
              <Search size={14} style={{ color: "#71717a" }} />
              <input 
                type="text" 
                placeholder="Search drafts..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ background: "none", border: "none", color: "#fff", outline: "none", fontSize: "0.82rem", width: "100%" }}
              />
            </div>

            {/* Filter Pills */}
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              <button
                onClick={() => setFilterType("All")}
                style={{
                  background: filterType === "All" ? "rgba(99, 102, 241, 0.08)" : "transparent",
                  border: "1px solid " + (filterType === "All" ? "rgba(99, 102, 241, 0.2)" : "rgba(255,255,255,0.04)"),
                  color: filterType === "All" ? "#c7d2fe" : "#a1a1aa",
                  padding: "0.4rem 0.85rem",
                  borderRadius: "999px",
                  fontSize: "0.8rem",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                All
              </button>
              {DRAFT_TYPES.map((t) => (
                <button
                  key={t.value}
                  onClick={() => setFilterType(t.value)}
                  style={{
                    background: filterType === t.value ? `${t.color}08` : "transparent",
                    border: "1px solid " + (filterType === t.value ? `${t.color}25` : "rgba(255,255,255,0.04)"),
                    color: filterType === t.value ? t.color : "#a1a1aa",
                    padding: "0.4rem 0.85rem",
                    borderRadius: "999px",
                    fontSize: "0.8rem",
                    fontWeight: "600",
                    cursor: "pointer"
                  }}
                >
                  {t.value}
                </button>
              ))}
            </div>
          </section>

          {/* 4. DRAFTS PANEL & LIST */}
          {loading ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "1.5rem" }}>
              {[1, 2].map(idx => (
                <div key={idx} style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", padding: "1.5rem", borderRadius: "20px", height: "260px" }}>
                  <SkeletonLoader height="25px" width="70%" style={{ marginBottom: "1rem" }} />
                  <SkeletonLoader height="120px" width="100%" style={{ marginBottom: "1rem" }} />
                  <SkeletonLoader height="35px" width="40%" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div style={{ textAlign: "center", padding: "4rem 2rem", border: "1px dashed rgba(239, 68, 68, 0.2)", borderRadius: "20px", background: "rgba(239, 68, 68, 0.02)" }}>
              <AlertCircle size={32} style={{ color: "#ef4444", marginBottom: "1rem" }} />
              <h3 style={{ color: "#fff", fontSize: "1rem", fontWeight: "700", margin: "0 0 0.5rem 0" }}>Ledger Synchronization Error</h3>
              <p style={{ color: "#a1a1aa", margin: 0, fontSize: "0.85rem" }}>{error}</p>
            </div>
          ) : filteredDrafts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "4rem 2rem", border: "1px dashed rgba(255,255,255,0.06)", borderRadius: "24px", background: "rgba(255,255,255,0.01)", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
              <Mail size={32} style={{ color: "#71717a", marginBottom: "0.5rem" }} />
              <h3 style={{ color: "#fff", fontSize: "1.1rem", fontWeight: "700", margin: 0 }}>No Outreach Drafts Found</h3>
              <p style={{ color: "#71717a", maxWidth: "380px", fontSize: "0.82rem", lineHeight: "1.4" }}>
                Add your targeted pipelines or launch from the templates above to initiate outreach copy drafts.
              </p>
            </div>
          ) : (
            <motion.div 
              layout
              style={{ 
                display: "grid", 
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", 
                gap: "1.5rem" 
              }}
            >
              <AnimatePresence mode="popLayout">
                {filteredDrafts.map((d, idx) => {
                  const catInfo = getCategoryColor(d.type);
                  const showHistoryDrawer = showHistoryId === d.id;
                  
                  return (
                    <motion.article
                      key={d.id}
                      layout
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      style={{
                        background: "rgba(255,255,255,0.02)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        borderRadius: "20px",
                        padding: "1.5rem",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        position: "relative",
                        overflow: "hidden",
                        backdropFilter: "blur(12px)",
                        transition: "all 0.3s ease",
                        boxShadow: "0 10px 30px -15px rgba(0,0,0,0.3)"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.25)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                          <span style={{ 
                            fontSize: "0.68rem", 
                            fontWeight: "700", 
                            background: catInfo.bg, 
                            color: catInfo.color, 
                            padding: "2px 8px", 
                            borderRadius: "6px" 
                          }}>
                            {d.type.toUpperCase()}
                          </span>
                          
                          {d.edited && (
                            <span style={{ fontSize: "0.65rem", fontWeight: "600", color: "#818cf8", display: "flex", alignItems: "center", gap: "2px" }}>
                              <Edit3 size={10} /> Edited
                            </span>
                          )}
                        </div>

                        <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#fff", margin: "0 0 0.25rem 0" }}>{d.title}</h3>
                        
                        {(d.company || d.role) && (
                          <div style={{ color: "#a1a1aa", fontSize: "0.78rem", display: "flex", alignItems: "center", gap: "4px", marginBottom: "1rem" }}>
                            <Briefcase size={12} style={{ color: "#71717a" }} />
                            <span>{d.role || "Target Role"}</span>
                            <span style={{ color: "#3f3f46" }}>at</span>
                            <span style={{ color: "#fff", fontWeight: "600" }}>{d.company || "Target Company"}</span>
                          </div>
                        )}

                        <div style={{ 
                          background: "#09090b", 
                          border: "1px solid rgba(255,255,255,0.03)", 
                          borderRadius: "12px", 
                          padding: "1rem", 
                          marginBottom: "1.25rem"
                        }}>
                          <pre style={{ 
                            margin: 0, 
                            whiteSpace: "pre-wrap", 
                            fontSize: "0.78rem", 
                            color: "#d1d5db", 
                            fontFamily: "inherit",
                            lineHeight: "1.5",
                            maxHeight: "120px",
                            overflowY: "auto"
                          }}>{d.content}</pre>
                        </div>
                      </div>

                      <div>
                        <div style={{ display: "flex", gap: "0.4rem" }}>
                          <button
                            onClick={() => handleCopyToClipboard(d.content)}
                            style={{
                              background: "linear-gradient(135deg, #6366f1, #a855f7)",
                              border: "none",
                              color: "#fff",
                              padding: "0.5rem 0.85rem",
                              borderRadius: "8px",
                              fontSize: "0.78rem",
                              fontWeight: "700",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "4px",
                              flex: 1
                            }}
                          >
                            <Copy size={12} />
                            <span>Copy Pitch</span>
                          </button>

                          <button
                            onClick={() => handleOpenEdit(d)}
                            style={{
                              background: "rgba(255,255,255,0.02)",
                              border: "1px solid rgba(255,255,255,0.06)",
                              color: "#fff",
                              padding: "0.5rem",
                              borderRadius: "8px",
                              cursor: "pointer"
                            }}
                          >
                            <Edit3 size={12} style={{ color: "#a1a1aa" }} />
                          </button>

                          {d.edit_history && d.edit_history.length > 0 && (
                            <button
                              onClick={() => setShowHistoryId(showHistoryId === d.id ? null : d.id)}
                              style={{
                                background: "rgba(129, 140, 248, 0.04)",
                                border: "1px solid rgba(129, 140, 248, 0.15)",
                                color: "#c7d2fe",
                                padding: "0.5rem 0.75rem",
                                borderRadius: "8px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "2px"
                              }}
                            >
                              <History size={12} />
                              <span style={{ fontSize: "0.7rem", fontWeight: "700" }}>{d.edit_history.length}</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleDelete(d.id)}
                            style={{
                              background: "rgba(239, 68, 68, 0.03)",
                              border: "1px solid rgba(239, 68, 68, 0.15)",
                              color: "#f87171",
                              padding: "0.5rem",
                              borderRadius: "8px",
                              cursor: "pointer"
                            }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>

                        {showHistoryDrawer && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            style={{
                              background: "#09090b",
                              border: "1px solid rgba(255,255,255,0.06)",
                              borderRadius: "12px",
                              padding: "0.75rem",
                              marginTop: "0.5rem"
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: "0.2rem", fontSize: "0.68rem", color: "#818cf8", fontWeight: "700", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                              <Clock size={10} />
                              <span>Audit History</span>
                            </div>
                            
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", maxHeight: "120px", overflowY: "auto" }}>
                              {d.edit_history.map((h, hIdx) => (
                                <div key={hIdx} style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "6px", padding: "0.5rem" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.25rem" }}>
                                    <span style={{ fontSize: "0.65rem", color: "#71717a" }}>
                                      {new Date(h.edited_at).toLocaleDateString()}
                                    </span>
                                    <button
                                      onClick={() => handleRollback(d, h.content)}
                                      style={{
                                        background: "none",
                                        border: "none",
                                        color: "#10b981",
                                        fontSize: "0.65rem",
                                        fontWeight: "700",
                                        cursor: "pointer"
                                      }}
                                    >
                                      Rollback
                                    </button>
                                  </div>
                                  <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontSize: "0.7rem", color: "#a1a1aa", fontFamily: "inherit" }}>
                                    {h.content.length > 50 ? h.content.substring(0, 50) + "..." : h.content}
                                  </pre>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </section>

        {/* RIGHT COLUMN: AI Sidebar & Timelines */}
        <aside style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          
          {/* AI Recruiter Assistant Sidebar */}
          <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.06)", borderRadius: "24px", padding: "1.5rem", backdropFilter: "blur(12px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "1rem" }}>
              <Sparkles size={16} style={{ color: "#818cf8" }} />
              <h3 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#fff", fontWeight: "700", margin: 0 }}>
                AI Recruiter Copilot
              </h3>
            </div>

            <div style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.15)", borderRadius: "14px", padding: "1rem", marginBottom: "1.25rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
              <span style={{ fontSize: "0.68rem", textTransform: "uppercase", color: "#818cf8", fontWeight: "600" }}>Hiring engagement index</span>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontSize: "1.75rem", fontWeight: "800", color: "#fff" }}>78%</span>
                <span style={{ fontSize: "0.75rem", color: "#10b981", fontWeight: "600" }}>High Engagement</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              <h4 style={{ fontSize: "0.78rem", color: "#a1a1aa", textTransform: "uppercase", margin: 0, fontWeight: "600" }}>Active Copilot Insights</h4>
              {[
                { title: "Subject Line Calibration", desc: "Outreach subject lines that feature specific systems design tags yield a 2.4x higher click rate." },
                { title: "Strategic Send Times", desc: "Target sending networking pitches on Tuesdays at 9:15 AM target timezone for maximum executive visibility." }
              ].map((tip) => (
                <div key={tip.title} style={{ display: "flex", gap: "6px" }}>
                  <span style={{ color: "#818cf8", fontSize: "0.85rem" }}>✦</span>
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "#71717a", lineHeight: "1.4" }}>
                    <strong>{tip.title}:</strong> {tip.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Campaign Timeline Tracker */}
          <div style={{ background: "rgba(255, 255, 255, 0.02)", border: "1px solid rgba(255, 255, 255, 0.06)", borderRadius: "24px", padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "1.25rem" }}>
              <TrendingUp size={16} style={{ color: "#38bdf8" }} />
              <h3 style={{ fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "#fff", fontWeight: "700", margin: 0 }}>
                Campaign Timeline
              </h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", position: "relative", paddingLeft: "1.25rem" }}>
              {/* Center line */}
              <div style={{ position: "absolute", left: "4px", top: "6px", bottom: "6px", width: "1px", background: "rgba(255,255,255,0.06)" }} />

              {[
                { step: "1. Initial Pitch Sent", state: "Completed", date: "T-0", color: "#10b981", active: true },
                { step: "2. Recruiter Follow-up", state: "Pending Send", date: "T+3 Days", color: "#fbbf24", active: true },
                { step: "3. Technical Engagement", state: "Simulated Prediction", date: "T+7 Days", color: "#a855f7", active: false }
              ].map((item) => (
                <div key={item.step} style={{ position: "relative", display: "flex", flexDirection: "column", gap: "2px" }}>
                  {/* Circle dot marker */}
                  <div style={{ position: "absolute", left: "-23px", top: "4px", width: "7px", height: "7px", borderRadius: "50%", background: item.color, border: item.active ? "3px solid rgba(255,255,255,0.1)" : "3px solid transparent" }} />
                  <span style={{ fontSize: "0.8rem", fontWeight: "700", color: "#fff" }}>{item.step}</span>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#71717a" }}>
                    <span>{item.state}</span>
                    <span>{item.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </aside>

      </main>

      {/* ── CREATE / EDIT GLASSMORPHIC DRAWER PANEL ── */}
      <AnimatePresence>
        {showDrawer && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            justifyContent: "flex-end",
            zIndex: 9999
          }}>
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              style={{
                width: "100%",
                maxWidth: "580px",
                background: "#0d0a1b",
                borderLeft: "1px solid rgba(99, 102, 241, 0.2)",
                height: "100vh",
                overflowY: "auto",
                boxShadow: "-10px 0 30px rgba(0,0,0,0.5)",
                padding: "2.5rem"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
                <h2 style={{ fontSize: "1.5rem", fontWeight: "800", color: "#fff", margin: 0 }}>
                  {isEditing ? "Edit Outreach Pitch" : "Compose Outreach Pitch"}
                </h2>
                <button
                  onClick={() => setShowDrawer(false)}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "none",
                    color: "#a1a1aa",
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    cursor: "pointer",
                    fontSize: "1.1rem"
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Presets Row */}
              {!isEditing && (
                <div style={{ marginBottom: "2rem" }}>
                  <div style={{ fontSize: "0.75rem", fontWeight: "700", color: "#71717a", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                    Select Outreach Preset
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {PRESETS.map((p, pIdx) => (
                      <button
                        key={pIdx}
                        onClick={() => handleApplyPreset(p)}
                        type="button"
                        style={{
                          background: "rgba(255,255,255,0.02)",
                          border: "1px solid rgba(255,255,255,0.05)",
                          borderRadius: "12px",
                          padding: "0.75rem 1rem",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          color: "#fff",
                          cursor: "pointer",
                          textAlign: "left"
                        }}
                      >
                        <div>
                          <div style={{ fontSize: "0.85rem", fontWeight: "700" }}>{p.title}</div>
                          <div style={{ fontSize: "0.72rem", color: "#71717a" }}>Starting layout for recruiters</div>
                        </div>
                        <ChevronRight size={14} style={{ color: "#71717a" }} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Compose Form */}
              <form onSubmit={handleFormSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                
                {/* Title */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase" }}>
                    Draft Title
                  </label>
                  <input
                    type="text"
                    value={formState.title}
                    onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                    placeholder="e.g. Stripe ML Followup"
                    style={{
                      background: "#18181f",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "10px",
                      padding: "0.75rem 1rem",
                      color: "#fff",
                      fontSize: "0.9rem",
                      outline: "none"
                    }}
                  />
                </div>

                {/* Grid Type + Company/Role */}
                <div className="comms-drawer-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  {/* Category Type */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase" }}>
                      Outreach Type
                    </label>
                    <select
                      value={formState.type}
                      onChange={(e) => setFormState({ ...formState, type: e.target.value })}
                      style={{
                        background: "#18181f",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "10px",
                        padding: "0.75rem 1rem",
                        color: "#fff",
                        fontSize: "0.9rem",
                        outline: "none"
                      }}
                    >
                      {DRAFT_TYPES.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Company */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                    <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase" }}>
                      Target Company
                    </label>
                    <input
                      type="text"
                      value={formState.company}
                      onChange={(e) => setFormState({ ...formState, company: e.target.value })}
                      placeholder="e.g. Google"
                      style={{
                        background: "#18181f",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "10px",
                        padding: "0.75rem 1rem",
                        color: "#fff",
                        fontSize: "0.9rem",
                        outline: "none"
                      }}
                    />
                  </div>
                </div>

                {/* Role */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase" }}>
                    Target Role
                  </label>
                  <input
                    type="text"
                    value={formState.role}
                    onChange={(e) => setFormState({ ...formState, role: e.target.value })}
                    placeholder="e.g. Senior Machine Learning Scientist"
                    style={{
                      background: "#18181f",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "10px",
                      padding: "0.75rem 1rem",
                      color: "#fff",
                      fontSize: "0.9rem",
                      outline: "none"
                    }}
                  />
                </div>

                {/* Content */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase" }}>
                    Outreach Message Pitch
                  </label>
                  <textarea
                    value={formState.content}
                    onChange={(e) => setFormState({ ...formState, content: e.target.value })}
                    placeholder="Draft your pitch here..."
                    style={{
                      background: "#18181f",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: "10px",
                      padding: "0.75rem 1rem",
                      color: "#fff",
                      fontSize: "0.9rem",
                      height: "220px",
                      resize: "none",
                      outline: "none",
                      fontFamily: "inherit"
                    }}
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  style={{
                    background: "linear-gradient(135deg, #6366f1, #a855f7)",
                    border: "none",
                    color: "#fff",
                    padding: "0.85rem 1rem",
                    borderRadius: "10px",
                    fontSize: "0.95rem",
                    fontWeight: "800",
                    cursor: "pointer",
                    marginTop: "1rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem"
                  }}
                >
                  <Sparkles size={16} />
                  <span>{isEditing ? "Save Outlines Changes" : "Save Pitch to Ledger"}</span>
                </button>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 1024px) {
          .comms-main {
            grid-template-columns: 1fr !important;
          }
          .comms-stats {
            grid-template-columns: repeat(2, 1fr) !important;
          }
          .comms-presets {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 768px) {
          .comms-stats {
            grid-template-columns: 1fr !important;
          }
          .comms-drawer-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
