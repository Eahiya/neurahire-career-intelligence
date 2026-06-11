import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";

export default function AIFallbackState({ message = "AI infrastructure is currently experiencing high load. Showing degraded results.", onRetry }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="ai-fallback-alert"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(239, 68, 68, 0.1)",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        borderRadius: "8px",
        padding: "12px 16px",
        marginBottom: "16px",
        color: "#fca5a5"
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <AlertTriangle size={18} color="#ef4444" />
        <span style={{ fontSize: "0.9rem", fontWeight: 500 }}>{message}</span>
      </div>
      {onRetry && (
        <button 
          onClick={onRetry}
          style={{
            background: "transparent",
            border: "none",
            color: "#f87171",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            fontSize: "0.85rem",
            fontWeight: 600,
            transition: "all 0.2s"
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = "#fef2f2"}
          onMouseLeave={(e) => e.currentTarget.style.color = "#f87171"}
        >
          <RefreshCw size={14} /> Retry
        </button>
      )}
    </motion.div>
  );
}
