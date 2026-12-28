// =========================================
// src/components/DashboardCard.jsx — ✅ Final Synced Version (Accurate Tone + Roles)
// =========================================

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { fetchHistoryStats, fetchHistoryTrend, clearHistory } from "../utils/apiClient";
import { BarChart, Bar, LineChart, Line, YAxis, CartesianGrid, ResponsiveContainer, XAxis, Tooltip } from "recharts";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// ✅ Debug log for safety
console.log("✅ DashboardCard.jsx loaded (accurate tone + roles)");

export default function DashboardCard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [trend, setTrend] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // Render charts only after mount so ResponsiveContainer measures a laid-out
  // container — avoids recharts' width(-1)/height(-1) console warning.
  const [chartsMounted, setChartsMounted] = useState(false);
  useEffect(() => { setChartsMounted(true); }, []);
  const navigate = useNavigate();

  const cardStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "18px",
    boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    color: "#fff",
    width: "100%",
    maxWidth: "950px",
    padding: "2rem",
    marginTop: "2rem",
  };

  const headerText = {
    background: "linear-gradient(90deg, #60a5fa, #818cf8)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  };

  const buttonPrimary = {
    background: "linear-gradient(90deg, #3b82f6, #6366f1)",
    border: "none",
    color: "white",
    padding: "10px 18px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: 500,
    transition: "0.25s",
  };

  const buttonDanger = {
    background: "linear-gradient(90deg, #ef4444, #dc2626)",
    border: "none",
    color: "white",
    padding: "10px 18px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: 500,
    transition: "0.25s",
  };

  const metricBox = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "12px",
    padding: "1rem",
    transition: "all 0.25s ease",
  };

  // 🧠 Load Stats
  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      if (!user || !user.token) {
        setError("Unauthorized access — please log in.");
        navigate("/login");
        return;
      }

      const [data, trendData] = await Promise.all([
        fetchHistoryStats(),
        fetchHistoryTrend().catch(() => ({ trend: [] }))
      ]);

      if (data.message?.includes("No records")) {
        setStats(null);
        setTrend(null);
      } else {
        setStats(data);
        setTrend(trendData.trend || []);
      }
    } catch (err) {
      console.error("❌ Dashboard stats fetch failed:", err);
      if (err.message === "unauthorized") {
        toast.error("Session expired. Please login again.");
        navigate("/login");
      } else {
        setError("Failed to load stats. Check your backend connection.");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, user]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // 🧹 Clear History
  const handleClear = async () => {
    if (!confirm("Are you sure you want to clear all history?")) return;

    try {
      await clearHistory();
      toast.success("🧹 History cleared!");
      setStats(null);
      setTrend(null);
      setTimeout(() => loadStats(), 600);
    } catch (err) {
      console.error("❌ Clear history failed:", err);
      toast.error("Failed to clear history.");
    }
  };

  // 🌀 Loading / Error / Empty States
  if (loading)
    return (
      <div style={{ ...cardStyle, textAlign: "center", color: "#9ca3af" }}>
        Loading dashboard data...
      </div>
    );

  if (error)
    return (
      <div style={{ ...cardStyle, color: "#f87171", textAlign: "center" }}>
        ❌ {error}
      </div>
    );

  if (!stats)
    return (
      <div style={{ ...cardStyle, textAlign: "center", color: "#d1d5db" }}>
        <p style={{ fontSize: "1.1rem", fontWeight: 500 }}>
          No analysis data found yet.
        </p>
        <p style={{ color: "#9ca3af", fontSize: "0.9rem" }}>
          Run your first resume analysis to see insights here.
        </p>
      </div>
    );

  const chartData = Object.entries(stats.tone_distribution || {}).map(
    ([key, val]) => ({
      tone: key,
      value: val || 0,
    })
  );

  // === 🏅 Rank Gamification Logic ===
  let rankBadge = { name: "Rookie 🔰", color: "#fbbf24", glow: "rgba(251,191,36,0.3)" };
  const avgATS = stats.avg_ats_score || 0;

  if (avgATS >= 85) {
    rankBadge = { name: "Master 👑", color: "#facc15", glow: "rgba(250,204,21,0.5)" };
  } else if (avgATS >= 60) {
    rankBadge = { name: "Pro ⚡", color: "#38bdf8", glow: "rgba(56,189,248,0.4)" };
  }

  return (
    <motion.div
      style={cardStyle}
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <h2 style={{ ...headerText, fontSize: "1.5rem", fontWeight: 600, margin: 0 }}>
              Analysis Summary
            </h2>
            <span style={{
              background: `linear-gradient(135deg, ${rankBadge.color}33, ${rankBadge.color}11)`,
              border: `1px solid ${rankBadge.color}66`,
              color: rankBadge.color,
              boxShadow: `0 0 12px ${rankBadge.glow}`,
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "0.85rem",
              fontWeight: "600"
            }}>
              {rankBadge.name}
            </span>
          </div>
          <p style={{ color: "#9ca3af", fontSize: "0.9rem", marginTop: "8px" }}>
            Last updated:{" "}
            {new Date(stats.last_updated).toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
        <button
          onClick={loadStats}
          style={{
            ...buttonPrimary,
            padding: "6px 12px",
            fontSize: "0.85rem",
          }}
        >
          ⟳ Refresh
        </button>
      </div>

      {/* === Main Stats === */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
          marginTop: "1.5rem",
          textAlign: "center",
        }}
      >
        <div style={metricBox}>
          <h4 style={{ color: "#9ca3af", fontSize: "0.85rem" }}>Avg ATS Score</h4>
          <p style={{ fontSize: "1.8rem", fontWeight: 600 }}>
            {Math.round(stats.avg_ats_score)}%
          </p>
        </div>
        <div style={metricBox}>
          <h4 style={{ color: "#9ca3af", fontSize: "0.85rem" }}>
            Avg Readability
          </h4>
          <p style={{ fontSize: "1.8rem", fontWeight: 600 }}>
            {Math.round(stats.avg_readability_score)}%
          </p>
        </div>
        <div style={metricBox}>
          <h4 style={{ color: "#9ca3af", fontSize: "0.85rem" }}>Avg Final Score</h4>
          <p style={{ fontSize: "1.8rem", fontWeight: 600 }}>
            {Math.round(stats.avg_final_score)}%
          </p>
        </div>
      </div>

      {/* === Tone Chart === */}
      <div style={{ marginTop: "2rem" }}>
        <h3
          style={{
            color: "#d1d5db",
            fontSize: "1.05rem",
            fontWeight: 500,
            marginBottom: "0.5rem",
          }}
        >
          Tone Distribution
        </h3>
        <div style={{ height: "160px" }}>
          {chartsMounted && (
          <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
            <BarChart data={chartData}>
              <XAxis dataKey="tone" stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e1e2e",
                  borderRadius: "8px",
                  border: "none",
                }}
                labelStyle={{ color: "#e5e7eb" }}
              />
              <Bar dataKey="value" fill="url(#toneGradient)" radius={8} />
              <defs>
                <linearGradient id="toneGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="5%" stopColor="#2563eb" />
                  <stop offset="95%" stopColor="#7b61ff" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* === Top Roles === */}
      <div style={{ marginTop: "2rem" }}>
        <h3
          style={{
            color: "#d1d5db",
            fontSize: "1.05rem",
            fontWeight: 500,
            marginBottom: "0.5rem",
          }}
        >
          Top Recommended Roles
        </h3>

        {Object.keys(stats.top_roles_percent || {}).length > 0 ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {Object.entries(stats.top_roles_percent).map(([role, percent]) => (
              <span
                key={role}
                style={{
                  background: "linear-gradient(90deg, #4f46e5, #2563eb)",
                  padding: "6px 12px",
                  borderRadius: "9999px",
                  fontSize: "0.85rem",
                  boxShadow: "0 2px 8px rgba(37, 99, 235, 0.3)",
                }}
              >
                {role} — {percent}%
              </span>
            ))}
          </div>
        ) : (
          <p style={{ color: "#9ca3af", fontSize: "0.9rem", marginTop: "0.5rem" }}>
            No recommended roles found yet.
          </p>
        )}
      </div>

      {/* === 📈 Historical Trend Chart === */}
      {trend && trend.length > 1 && (
        <div style={{ marginTop: "3rem" }}>
          <h3
            style={{
              color: "#d1d5db",
              fontSize: "1.05rem",
              fontWeight: 500,
              marginBottom: "1rem",
            }}
          >
            ATS Score Progression
          </h3>
          <div style={{ height: "220px", background: "rgba(0,0,0,0.1)", borderRadius: "12px", padding: "10px" }}>
            {chartsMounted && (
            <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
              <LineChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="created_at"
                  stroke="#9ca3af"
                  fontSize={12}
                  tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                />
                <YAxis stroke="#9ca3af" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e1e2e", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)" }}
                  labelFormatter={(val) => new Date(val).toLocaleDateString()}
                  labelStyle={{ color: "#e5e7eb" }}
                />
                <Line
                  type="monotone"
                  dataKey="risk_score"
                  name="Score"
                  stroke="#34d399"
                  strokeWidth={3}
                  activeDot={{ r: 6, fill: "#34d399", stroke: "#fff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      {/* === Actions === */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "2rem",
        }}
      >
        <button onClick={() => navigate("/my-reports")} style={buttonPrimary}>
          View History
        </button>
        <button onClick={handleClear} style={buttonDanger}>
          Clear History
        </button>
      </div>
    </motion.div>
  );
}
