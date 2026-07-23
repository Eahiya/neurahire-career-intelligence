import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Code2, Zap, Target, Flame, CheckCircle2,
  ExternalLink, Search, BarChart2, Award, Hexagon, Circle, Brain, Calendar
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { DSA_PROBLEMS } from "../../data/dsaProblems";
import { fetchDsaChecklist, syncDsaChecklist } from "../../utils/apiClient";
import HeroAurora from "../../components/HeroAurora";
import "../../styles/dsa.css";

const DIFFICULTY_ORDER = { Easy: 1, Medium: 2, Hard: 3 };

export default function DSADashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [filterDifficulty, setFilterDifficulty] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [filterSet, setFilterSet] = useState("All"); // All, Blind 75, NeetCode 150
  const [search, setSearch] = useState("");

  // Local storage for tracking solved status: { id: { date: timestamp } }
  const [solvedProblems, setSolvedProblems] = useState(() => {
    try {
      const stored = localStorage.getItem("neurahire_dsa_solved");
      if (!stored) return {};

      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        const migrated = {};
        const now = Date.now();
        parsed.forEach(id => { migrated[id] = { date: now }; });
        return migrated;
      }
      return parsed;
    } catch (e) {
      return {};
    }
  });

  const syncTimerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("neurahire_dsa_solved", JSON.stringify(solvedProblems));
  }, [solvedProblems]);

  // On mount: fetch backend checklist and merge with localStorage
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchDsaChecklist();
        if (cancelled || !res || res.status !== "success") return;
        const serverSolved = res.solved || {};
        setSolvedProblems(prev => {
          const merged = { ...serverSolved };
          for (const [pid, data] of Object.entries(prev)) {
            if (!merged[pid]) {
              merged[pid] = data;
            } else {
              const sDate = merged[pid]?.date || Infinity;
              const cDate = data?.date || Infinity;
              if (cDate < sDate) merged[pid] = data;
            }
          }
          if (Object.keys(merged).length !== Object.keys(prev).length ||
              Object.keys(merged).length !== Object.keys(serverSolved).length) {
            syncDsaChecklist(merged).catch(() => {});
          }
          return merged;
        });
      } catch (e) {
        // Offline or not authenticated — localStorage is still the source of truth
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  const toggleSolved = (e, id) => {
    e.stopPropagation();
    setSolvedProblems(prev => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = { date: Date.now() };
      }
      // Debounce backend sync
      if (user) {
        clearTimeout(syncTimerRef.current);
        syncTimerRef.current = setTimeout(() => {
          syncDsaChecklist(next).catch(() => {});
        }, 1500);
      }
      return next;
    });
  };

  const categories = ["All", ...new Set(DSA_PROBLEMS.map(p => p.category))];
  const difficulties = ["All", "Easy", "Medium", "Hard"];
  const problemSets = ["All", "Blind 75", "NeetCode 150"];

  const filtered = DSA_PROBLEMS
    .filter(p => filterDifficulty === "All" || p.difficulty === filterDifficulty)
    .filter(p => filterCategory === "All" || p.category === filterCategory)
    .filter(p => {
      if (filterSet === "Blind 75") return p.isBlind75;
      if (filterSet === "NeetCode 150") return p.isNeetCode150;
      return true;
    })
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.tags.some(t => t.toLowerCase().includes(search.toLowerCase())))
    .sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]);

  const easyCount = DSA_PROBLEMS.filter(p => p.difficulty === "Easy").length;
  const mediumCount = DSA_PROBLEMS.filter(p => p.difficulty === "Medium").length;
  const hardCount = DSA_PROBLEMS.filter(p => p.difficulty === "Hard").length;

  const easySolved = DSA_PROBLEMS.filter(p => p.difficulty === "Easy" && solvedProblems[p.id]).length;
  const mediumSolved = DSA_PROBLEMS.filter(p => p.difficulty === "Medium" && solvedProblems[p.id]).length;
  const hardSolved = DSA_PROBLEMS.filter(p => p.difficulty === "Hard" && solvedProblems[p.id]).length;
  const totalSolved = Object.keys(solvedProblems).length;

  // Daily Challenge Logic
  const dailyChallenge = useMemo(() => {
    const unsolved = DSA_PROBLEMS.filter(p => !solvedProblems[p.id]);
    if (unsolved.length === 0) return null;
    
    // Simple deterministic seed based on current day
    const today = new Date();
    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    return unsolved[seed % unsolved.length];
  }, [solvedProblems]);

  // Spaced Repetition (Needs Review)
  const needsReview = useMemo(() => {
    const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
    const now = Date.now();
    return DSA_PROBLEMS.filter(p => {
      const solvedData = solvedProblems[p.id];
      // Only review hard problems for now, solved > 3 days ago
      return solvedData && p.difficulty === "Hard" && (now - solvedData.date > THREE_DAYS_MS);
    });
  }, [solvedProblems]);

  return (
    <div className="dsa-dashboard" style={{ paddingBottom: '80px', paddingTop: '0px' }}>
      <HeroAurora />
      {/* Premium Header */}
      <div className="dsa-list-header" style={{
        background: "linear-gradient(180deg, rgba(15,23,42,0.4) 0%, rgba(8,9,10,0) 100%)",
        borderBottom: "1px solid rgba(255,255,255,0.05)",
        padding: "clamp(96px, 16vw, 120px) clamp(16px, 4vw, 40px) 40px",
        marginBottom: "32px",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Background Accents */}
        <div style={{ position: "absolute", top: "-50%", right: "-10%", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)", zIndex: 0 }} />
        <div style={{ position: "absolute", bottom: "-30%", left: "-10%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)", zIndex: 0 }} />
        
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{ position: "relative", zIndex: 1 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
            <div style={{ padding: "12px", background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))", borderRadius: 12, border: "1px solid rgba(99,102,241,0.3)", boxShadow: "0 8px 24px rgba(99,102,241,0.15)" }}>
              <Code2 size={26} style={{ color: "#818cf8" }} />
            </div>
            <h1 className="dsa-list-title" style={{ fontSize: "2.2rem", fontWeight: 800, margin: 0, background: "linear-gradient(to right, #ffffff, #a5b4fc)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>DSA Masterclass</h1>
          </div>
          <p className="dsa-list-subtitle" style={{ fontSize: "1.05rem", color: "#94a3b8", maxWidth: "600px", lineHeight: 1.6 }}>
            The top highly-curated data structures & algorithms questions frequently asked by FAANG and top MNCs. Click a problem to practice it directly on LeetCode.
          </p>
        </motion.div>
      </div>

      {/* Advanced Feature Row: Daily Challenge & Review */}
      <div style={{ padding: "0 clamp(16px, 4vw, 40px)", marginBottom: "32px", display: "flex", gap: "24px", flexWrap: "wrap" }}>
        {/* Daily Challenge Card */}
        {dailyChallenge && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            style={{ flex: "1 1 300px", background: "linear-gradient(145deg, rgba(99,102,241,0.1), rgba(139,92,246,0.05))", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 16, padding: "20px 24px", backdropFilter: "blur(12px)", boxShadow: "0 10px 30px rgba(99,102,241,0.1)", display: "flex", flexDirection: "column", justifyContent: "center", cursor: "pointer" }}
            onClick={() => window.open(dailyChallenge.leetcode_url, '_blank', 'noopener,noreferrer')}
            whileHover={{ scale: 1.02 }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "#818cf8" }}>
              <Calendar size={18} />
              <span style={{ fontSize: "0.85rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>Daily Challenge</span>
            </div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "white", margin: "0 0 8px 0" }}>{dailyChallenge.title}</h3>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, padding: "4px 10px", borderRadius: "100px", background: dailyChallenge.difficulty === "Easy" ? "rgba(16,185,129,0.15)" : dailyChallenge.difficulty === "Medium" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)", color: dailyChallenge.difficulty === "Easy" ? "#34d399" : dailyChallenge.difficulty === "Medium" ? "#fbbf24" : "#f87171", border: `1px solid ${dailyChallenge.difficulty === "Easy" ? "rgba(16,185,129,0.3)" : dailyChallenge.difficulty === "Medium" ? "rgba(245,158,11,0.3)" : "rgba(239,68,68,0.3)"}` }}>
                {dailyChallenge.difficulty}
              </span>
              <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>{dailyChallenge.category}</span>
            </div>
          </motion.div>
        )}

        {/* Needs Review Card */}
        {needsReview.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{ flex: "1 1 300px", background: "linear-gradient(145deg, rgba(239,68,68,0.1), rgba(245,158,11,0.05))", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 16, padding: "20px 24px", backdropFilter: "blur(12px)", boxShadow: "0 10px 30px rgba(239,68,68,0.1)", display: "flex", flexDirection: "column", justifyContent: "center" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "#f87171" }}>
              <Brain size={18} />
              <span style={{ fontSize: "0.85rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>Needs Review</span>
            </div>
            <p style={{ fontSize: "0.95rem", color: "#cbd5e1", margin: "0 0 12px 0", lineHeight: 1.5 }}>
              You have <strong>{needsReview.length}</strong> hard problem{needsReview.length > 1 ? 's' : ''} solved over 3 days ago. Spaced repetition is key!
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {needsReview.slice(0, 2).map(p => (
                <span key={p.id} onClick={() => window.open(p.leetcode_url, '_blank')} style={{ fontSize: "0.75rem", fontWeight: 600, padding: "4px 10px", borderRadius: "100px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#cbd5e1", cursor: "pointer" }} onMouseOver={e => e.currentTarget.style.background="rgba(255,255,255,0.1)"} onMouseOut={e => e.currentTarget.style.background="rgba(255,255,255,0.05)"}>
                  {p.title}
                </span>
              ))}
              {needsReview.length > 2 && <span style={{ fontSize: "0.75rem", color: "#94a3b8", padding: "4px" }}>+{needsReview.length - 2} more</span>}
            </div>
          </motion.div>
        )}
      </div>

      {/* Stats Row */}
      <div className="dsa-stats-row" style={{ padding: "0 clamp(16px, 4vw, 40px)" }}>
        {[
          {
            icon: <CheckCircle2 size={18} style={{ color: "#10b981" }} />,
            value: totalSolved,
            label: "Total Solved",
            color: "#10b981",
          },
          {
            icon: <Zap size={18} style={{ color: "#f59e0b" }} />,
            value: Math.round((totalSolved / DSA_PROBLEMS.length) * 100) + "%",
            label: "Completion",
            color: "#f59e0b",
          },
          {
            icon: <BarChart2 size={18} style={{ color: "#8b5cf6" }} />,
            value: DSA_PROBLEMS.length,
            label: "Total Questions",
            color: "#8b5cf6",
          },
        ].map((stat, i) => (
          <motion.div
            key={i}
            className="dsa-stat-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.1, duration: 0.5 }}
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(12px)",
              padding: "20px 24px",
              borderRadius: "16px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              {stat.icon}
            </div>
            <div className="dsa-stat-value" style={{ color: stat.color, fontSize: "2rem", fontWeight: 800 }}>{stat.value}</div>
            <div className="dsa-stat-label" style={{ fontSize: "0.85rem", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 4 }}>{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Progress Bar */}
      <div style={{ padding: "32px clamp(16px, 4vw, 40px)" }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          style={{ background: "linear-gradient(145deg, rgba(30,41,59,0.5), rgba(15,23,42,0.5))", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "24px", backdropFilter: "blur(12px)" }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "#cbd5e1", textTransform: "uppercase", letterSpacing: "0.05em" }}>Preparation Progress</span>
            <span style={{ fontSize: "0.9rem", color: "#94a3b8", fontWeight: 600 }}><span style={{ color: 'white' }}>{totalSolved}</span> / {DSA_PROBLEMS.length}</span>
          </div>
          <div style={{ display: "flex", gap: 6, height: 10 }}>
            {[
              { count: easySolved, total: easyCount, color: "linear-gradient(90deg, #10b981, #34d399)" },
              { count: mediumSolved, total: mediumCount, color: "linear-gradient(90deg, #f59e0b, #fbbf24)" },
              { count: hardSolved, total: hardCount, color: "linear-gradient(90deg, #ef4444, #f87171)" },
            ].map((seg, i) => (
              <div key={i} style={{ flex: seg.total, background: "rgba(255,255,255,0.05)", borderRadius: 6, overflow: "hidden", position: "relative" }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${seg.total > 0 ? (seg.count / seg.total) * 100 : 0}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.4 + i * 0.15 }}
                  style={{ height: "100%", background: seg.color, borderRadius: 6, boxShadow: "0 0 10px rgba(0,0,0,0.3)" }}
                />
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 24, marginTop: 16 }}>
            {[
              { label: `Easy`, count: easySolved, total: easyCount, color: "#34d399" },
              { label: `Medium`, count: mediumSolved, total: mediumCount, color: "#fbbf24" },
              { label: `Hard`, count: hardSolved, total: hardCount, color: "#f87171" },
            ].map((seg, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: seg.color }} />
                <span style={{ fontSize: "0.8rem", fontWeight: 600, color: "#94a3b8" }}>
                  <span style={{ color: 'white' }}>{seg.count}</span> / {seg.total} {seg.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Filters */}
      <div style={{ padding: "0 clamp(16px, 4vw, 40px) 24px", display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
        
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1", minWidth: 260, maxWidth: 320 }}>
            <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#64748b" }} />
            <input
              placeholder="Search problems, tags..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 10,
                padding: "10px 14px 10px 38px",
                color: "white",
                fontSize: "0.9rem",
                outline: "none",
                transition: "all 0.2s"
              }}
              onFocus={e => e.target.style.borderColor = "#6366f1"}
              onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
            />
          </div>

          <div style={{ display: "flex", gap: 8, background: "rgba(255,255,255,0.02)", padding: 4, borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)" }}>
            {difficulties.map(d => (
              <button
                key={d}
                onClick={() => setFilterDifficulty(d)}
                style={{
                  padding: "8px 16px",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  borderRadius: 8,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s",
                  background: filterDifficulty === d ? "rgba(99,102,241,0.2)" : "transparent",
                  color: filterDifficulty === d ? "#a5b4fc" : "#94a3b8",
                  boxShadow: filterDifficulty === d ? "0 4px 12px rgba(0,0,0,0.1)" : "none"
                }}
                onMouseOver={e => { if(filterDifficulty !== d) e.currentTarget.style.color = "white"; }}
                onMouseOut={e => { if(filterDifficulty !== d) e.currentTarget.style.color = "#94a3b8"; }}
              >
                {d}
              </button>
            ))}
          </div>

          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            style={{ 
              padding: "10px 16px", 
              background: "rgba(255,255,255,0.03)", 
              border: "1px solid rgba(255,255,255,0.1)", 
              borderRadius: 10, 
              color: "white", 
              fontSize: "0.9rem", 
              outline: "none",
              cursor: "pointer",
              appearance: "none",
              minWidth: 180
            }}
          >
            {categories.map(c => <option key={c} value={c} style={{ background: "#0f172a" }}>{c}</option>)}
          </select>
        </div>

        {/* Problem Set Toggles */}
        <div style={{ display: "flex", gap: 8, background: "rgba(255,255,255,0.02)", padding: 4, borderRadius: 12, border: "1px solid rgba(255,255,255,0.05)" }}>
          {problemSets.map(set => (
            <button
              key={set}
              onClick={() => setFilterSet(set)}
              style={{
                padding: "8px 16px",
                fontSize: "0.85rem",
                fontWeight: 600,
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                transition: "all 0.2s",
                background: filterSet === set ? "rgba(16,185,129,0.15)" : "transparent",
                color: filterSet === set ? "#34d399" : "#94a3b8",
                boxShadow: filterSet === set ? "0 4px 12px rgba(0,0,0,0.1)" : "none"
              }}
              onMouseOver={e => { if(filterSet !== set) e.currentTarget.style.color = "white"; }}
              onMouseOut={e => { if(filterSet !== set) e.currentTarget.style.color = "#94a3b8"; }}
            >
              {set}
            </button>
          ))}
        </div>
        
      </div>

      {/* Premium Problem Table */}
      <div style={{ padding: "0 clamp(16px, 4vw, 40px)" }}>
        <div style={{
          background: "rgba(15,23,42,0.4)",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: 16,
          overflow: "hidden",
          backdropFilter: "blur(12px)"
        }}>
          <div className="dsa-tbl-head" style={{
            padding: "16px 24px",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            fontSize: "0.8rem",
            fontWeight: 700,
            color: "#64748b",
            textTransform: "uppercase",
            letterSpacing: "0.05em"
          }}>
            <div style={{ textAlign: "center" }}>Status</div>
            <div>#</div>
            <div>Problem</div>
            <div>Difficulty</div>
            <div>Category</div>
            <div>Topics</div>
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "80px 0", color: "#475569" }}>
              <Code2 size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
              <p style={{ fontSize: "1.1rem" }}>No problems match your filters.</p>
              <button 
                onClick={() => {setFilterDifficulty("All"); setFilterCategory("All"); setSearch(""); setFilterSet("All");}}
                style={{ marginTop: 12, background: "transparent", border: "1px solid rgba(99,102,241,0.5)", color: "#818cf8", padding: "8px 16px", borderRadius: 8, cursor: "pointer" }}
              >
                Clear Filters
              </button>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column" }}>
            <AnimatePresence>
              {filtered.map((p, i) => {
                const isSolved = !!solvedProblems[p.id];
                return (
                  <motion.div
                    key={p.id}
                    className="dsa-tbl-row"
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3, delay: i < 15 ? i * 0.03 : 0 }}
                    onClick={() => window.open(p.leetcode_url, '_blank', 'noopener,noreferrer')}
                    style={{
                      padding: "18px 24px",
                      borderBottom: "1px solid rgba(255,255,255,0.04)",
                      alignItems: "center",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      background: isSolved ? "rgba(16,185,129,0.03)" : "transparent"
                    }}
                    onMouseOver={e => { e.currentTarget.style.background = isSolved ? "rgba(16,185,129,0.06)" : "rgba(255,255,255,0.03)"; }}
                    onMouseOut={e => { e.currentTarget.style.background = isSolved ? "rgba(16,185,129,0.03)" : "transparent"; }}
                  >
                    {/* Status Toggle */}
                    <div style={{ display: "flex", justifyContent: "center" }} onClick={(e) => toggleSolved(e, p.id)}>
                      {isSolved ? (
                        <CheckCircle2 size={22} style={{ color: "#10b981", transition: "all 0.2s" }} />
                      ) : (
                        <Circle size={22} style={{ color: "#475569", opacity: 0.5, transition: "all 0.2s" }} 
                          onMouseOver={e => e.currentTarget.style.color = "#8b5cf6"}
                          onMouseOut={e => e.currentTarget.style.color = "#475569"}
                        />
                      )}
                    </div>
                    
                    {/* ID */}
                    <div style={{ color: "#64748b", fontSize: "0.9rem", fontWeight: 600 }}>{p.id}</div>
                    
                    {/* Title */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: "1rem", fontWeight: 600, color: isSolved ? "#cbd5e1" : "white", transition: "color 0.2s" }}>{p.title}</span>
                      <ExternalLink size={14} style={{ color: "#64748b", opacity: 0.5 }} />
                    </div>
                    
                    {/* Difficulty */}
                    <div>
                      <span style={{
                        fontSize: "0.75rem", fontWeight: 700, padding: "4px 10px", borderRadius: "100px",
                        background: p.difficulty === "Easy" ? "rgba(16,185,129,0.15)" : p.difficulty === "Medium" ? "rgba(245,158,11,0.15)" : "rgba(239,68,68,0.15)",
                        color: p.difficulty === "Easy" ? "#34d399" : p.difficulty === "Medium" ? "#fbbf24" : "#f87171",
                        border: `1px solid ${p.difficulty === "Easy" ? "rgba(16,185,129,0.3)" : p.difficulty === "Medium" ? "rgba(245,158,11,0.3)" : "rgba(239,68,68,0.3)"}`
                      }}>
                        {p.difficulty}
                      </span>
                    </div>

                    {/* Category */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.85rem", color: "#94a3b8", fontWeight: 500 }}>
                      <Hexagon size={14} style={{ color: "#6366f1" }} />
                      {p.category}
                    </div>
                    
                    {/* Tags */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {p.tags?.slice(0, 3).map(t => (
                        <span key={t} style={{ 
                          fontSize: "0.7rem", fontWeight: 600, padding: "2px 8px", borderRadius: 4, 
                          background: "rgba(255,255,255,0.05)", color: "#cbd5e1", border: "1px solid rgba(255,255,255,0.08)"
                        }}>
                          {t}
                        </span>
                      ))}
                      {p.tags?.length > 3 && (
                        <span style={{ fontSize: "0.7rem", fontWeight: 600, padding: "2px 8px", borderRadius: 4, background: "transparent", color: "#64748b" }}>
                          +{p.tags.length - 3}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
