// src/pages/dsa/DSADashboard.jsx
// =====================================================
// DSA Playground Dashboard — Problem List + User Stats
// Entry point for the DSA Playground feature
// =====================================================

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Code2, Zap, Target, TrendingUp, Flame, CheckCircle2,
  ChevronRight, Filter, Search, BarChart2, Clock, Award
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import "../../styles/dsa.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const DIFFICULTY_ORDER = { Easy: 1, Medium: 2, Hard: 3 };

export default function DSADashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [problems, setProblems] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterDifficulty, setFilterDifficulty] = useState("All");
  const [filterCategory, setFilterCategory] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    // Load problems
    fetch(`${API_BASE}/api/dsa/problems`)
      .then(r => r.json())
      .then(data => {
        if (data.status === "success") setProblems(data.problems);
      })
      .catch(console.error)
      .finally(() => setLoading(false));

    // Load user profile
    if (user?.token) {
      fetch(`${API_BASE}/api/dsa/profile`, {
        headers: { Authorization: `Bearer ${user.token}` },
      })
        .then(r => r.json())
        .then(data => { if (data.status === "success") setProfile(data.profile); })
        .catch(console.error);
    }
  }, [user]);

  const categories = ["All", ...new Set(problems.map(p => p.category))];
  const difficulties = ["All", "Easy", "Medium", "Hard"];

  const filtered = problems
    .filter(p => filterDifficulty === "All" || p.difficulty === filterDifficulty)
    .filter(p => filterCategory === "All" || p.category === filterCategory)
    .filter(p => !search || p.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]);

  const easyCount = problems.filter(p => p.difficulty === "Easy").length;
  const mediumCount = problems.filter(p => p.difficulty === "Medium").length;
  const hardCount = problems.filter(p => p.difficulty === "Hard").length;

  return (
    <div className="dsa-dashboard">
      {/* Header */}
      <div className="dsa-list-header">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{ padding: "8px", background: "rgba(99,102,241,0.15)", borderRadius: 10, display: "flex" }}>
              <Code2 size={22} style={{ color: "#6366f1" }} />
            </div>
            <h1 className="dsa-list-title">DSA Playground</h1>
          </div>
          <p className="dsa-list-subtitle">
            Interview-grade coding challenges with AI complexity analysis and real-time execution.
          </p>
        </motion.div>
      </div>

      {/* Stats Row */}
      {user && (
        <div className="dsa-stats-row">
          {[
            {
              icon: <CheckCircle2 size={16} style={{ color: "#10b981" }} />,
              value: profile?.total_solved ?? 0,
              label: "Total Solved",
              color: "#10b981",
            },
            {
              icon: <Flame size={16} style={{ color: "#f59e0b" }} />,
              value: profile?.current_streak ?? 0,
              label: "Day Streak",
              color: "#f59e0b",
            },
            {
              icon: <Award size={16} style={{ color: "#6366f1" }} />,
              value: profile?.total_interview_sessions ?? 0,
              label: "Interview Sessions",
              color: "#6366f1",
            },
            {
              icon: <BarChart2 size={16} style={{ color: "#8b5cf6" }} />,
              value: problems.length,
              label: "Problems Available",
              color: "#8b5cf6",
            },
          ].map((stat, i) => (
            <motion.div
              key={i}
              className="dsa-stat-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                {stat.icon}
              </div>
              <div className="dsa-stat-value" style={{ color: stat.color }}>{stat.value}</div>
              <div className="dsa-stat-label">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Progress Bar */}
      {profile && profile.total_solved > 0 && (
        <div style={{ padding: "0 40px 24px" }}>
          <div style={{ background: "var(--dsa-surface)", border: "1px solid var(--dsa-border)", borderRadius: 12, padding: "16px 20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em" }}>Progress</span>
              <span style={{ fontSize: "0.8rem", color: "#94a3b8" }}>{profile.total_solved}/{problems.length} solved</span>
            </div>
            <div style={{ display: "flex", gap: 4, height: 8 }}>
              {[
                { count: profile.easy_solved, total: easyCount, color: "#10b981" },
                { count: profile.medium_solved, total: mediumCount, color: "#f59e0b" },
                { count: profile.hard_solved, total: hardCount, color: "#ef4444" },
              ].map((seg, i) => (
                <div key={i} style={{ flex: seg.total, background: "var(--dsa-surface-3)", borderRadius: 4, overflow: "hidden" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${seg.total > 0 ? (seg.count / seg.total) * 100 : 0}%` }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 + i * 0.1 }}
                    style={{ height: "100%", background: seg.color, borderRadius: 4 }}
                  />
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 20, marginTop: 8 }}>
              {[
                { label: `Easy ${profile.easy_solved}/${easyCount}`, color: "#10b981" },
                { label: `Medium ${profile.medium_solved}/${mediumCount}`, color: "#f59e0b" },
                { label: `Hard ${profile.hard_solved}/${hardCount}`, color: "#ef4444" },
              ].map((seg, i) => (
                <span key={i} style={{ fontSize: "0.72rem", fontWeight: 700, color: seg.color }}>
                  {seg.label}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ padding: "0 40px 16px", display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ position: "relative", flex: "1", maxWidth: 280 }}>
          <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#475569" }} />
          <input
            placeholder="Search problems..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: "100%",
              background: "var(--dsa-surface)",
              border: "1px solid var(--dsa-border)",
              borderRadius: 8,
              padding: "8px 12px 8px 32px",
              color: "var(--dsa-text)",
              fontSize: "0.85rem",
              outline: "none",
            }}
          />
        </div>

        <div style={{ display: "flex", gap: 6 }}>
          {difficulties.map(d => (
            <button
              key={d}
              onClick={() => setFilterDifficulty(d)}
              className="dsa-btn dsa-btn-ghost"
              style={{
                padding: "6px 12px",
                fontSize: "0.78rem",
                background: filterDifficulty === d ? "rgba(99,102,241,0.15)" : "transparent",
                borderColor: filterDifficulty === d ? "rgba(99,102,241,0.4)" : "var(--dsa-border)",
                color: filterDifficulty === d ? "#a5b4fc" : "var(--dsa-text-muted)",
              }}
            >
              {d}
            </button>
          ))}
        </div>

        <select
          value={filterCategory}
          onChange={e => setFilterCategory(e.target.value)}
          className="dsa-lang-select"
          style={{ padding: "7px 12px" }}
        >
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Problem Table */}
      <div className="dsa-problem-table">
        <div className="dsa-table-header">
          <div>#</div>
          <div>Problem</div>
          <div>Difficulty</div>
          <div>Category</div>
          <div>Topics</div>
          <div>Status</div>
        </div>

        {loading && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#475569" }}>
            <div style={{ width: 32, height: 32, border: "3px solid var(--dsa-surface-3)", borderTopColor: "#6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 12px" }} />
            Loading problems...
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#475569" }}>
            <Code2 size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
            <p>No problems match your filters.</p>
          </div>
        )}

        {filtered.map((p, i) => (
          <motion.div
            key={p.id}
            className="dsa-problem-row"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => navigate(`/dsa/${p.slug}`)}
          >
            <div style={{ color: "#475569", fontSize: "0.85rem" }}>{i + 1}</div>
            <div className="dsa-problem-name">{p.title}</div>
            <div><span className={`dsa-badge ${p.difficulty}`}>{p.difficulty}</span></div>
            <div style={{ fontSize: "0.82rem", color: "#94a3b8" }}>{p.category}</div>
            <div className="dsa-problem-tags">
              {p.tags?.slice(0, 2).map(t => (
                <span key={t} className="dsa-problem-tag-chip">{t}</span>
              ))}
            </div>
            <div>
              {/* In a real app, check against solved problems list */}
              <ChevronRight size={16} style={{ color: "#475569" }} />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
