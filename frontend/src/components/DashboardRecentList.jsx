// =========================================
// src/components/DashboardRecentList.jsx — ✅ Final API-Synced Version
// =========================================

import { useCallback, useEffect, useState } from "react";
import { fetchRecentHistory } from "../utils/apiClient";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function DashboardRecentList() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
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
    padding: "1.5rem",
    marginTop: "2rem",
  };

  const loadRecent = useCallback(async () => {
    try {
      if (!user || !user.token) {
        navigate("/login");
        return;
      }

      const data = await fetchRecentHistory(6);
      setItems(data);
    } catch (err) {
      console.error("Recent analyses fetch failed:", err);
      if (err.message === "unauthorized") {
        toast.error("Session expired. Please login again.");
        navigate("/login");
      } else {
        toast.error("⚠️ Could not load recent analyses.");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate, user]);

  useEffect(() => {
    loadRecent();
  }, [loadRecent]);

  if (loading)
    return (
      <div style={{ ...cardStyle, textAlign: "center", color: "#9ca3af" }}>
        Loading recent analyses...
      </div>
    );

  if (items.length === 0)
    return (
      <div style={{ ...cardStyle, textAlign: "center", color: "#9ca3af" }}>
        No recent analyses found.
      </div>
    );

  return (
    <motion.div
      style={cardStyle}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h3
        style={{
          fontSize: "1.3rem",
          fontWeight: 600,
          marginBottom: "1rem",
          color: "#dbeafe",
        }}
      >
        Recent Analyses
      </h3>
      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {items.map((item, i) => (
          <li
            key={item.id || i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px 6px",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              color: "#d1d5db",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "rgba(255,255,255,0.05)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            <span>{item.resume_name || "Untitled Resume"}</span>
            <span style={{ fontWeight: 600, color: "#60a5fa" }}>
              {item.final_score ? Math.round(item.final_score) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
