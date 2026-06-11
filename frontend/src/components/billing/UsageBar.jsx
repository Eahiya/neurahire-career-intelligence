// =========================================
// src/components/billing/UsageBar.jsx
// Visual credit usage progress bar
// =========================================

import React from "react";

function getBarStyles(pct) {
  if (pct > 20) {
    return {
      bg: "#0ea5e9", // Electric cyan
      text: "#38bdf8",
    };
  }
  if (pct > 10) {
    return {
      bg: "#f59e0b",
      text: "#fbbf24",
    };
  }
  return {
    bg: "#ef4444",
    text: "#f87171",
  };
}

function formatResetDate(date) {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Pulsing infinite bar for unlimited plans
function InfinityBar() {
  return (
    <div style={{ width: "100%" }}>
      {/* Label */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
        }}
      >
        <span
          style={{
            fontSize: "0.75rem",
            color: "#a1a1aa",
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Credits
        </span>
        <span
          style={{
            fontSize: "0.75rem",
            color: "#10b981",
            fontWeight: 600,
            letterSpacing: "0.02em",
          }}
        >
          ∞ Unlimited
        </span>
      </div>

      {/* Bar track */}
      <div
        style={{
          width: "100%",
          height: "4px",
          borderRadius: "999px",
          background: "#27272a",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, #059669, #10b981, #059669)",
            backgroundSize: "200% 100%",
            animation: "shimmerBar 2.2s ease-in-out infinite",
            borderRadius: "999px",
          }}
        />
      </div>

      <style>{`
        @keyframes shimmerBar {
          0%   { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
      `}</style>
    </div>
  );
}

export default function UsageBar({
  used = 0,
  max = 0,
  isUnlimited = false,
  resetDate = null,
}) {
  if (isUnlimited) return <InfinityBar />;

  const safeMax = max > 0 ? max : 1;
  const remaining = Math.max(0, safeMax - used);
  const pct = Math.min(100, Math.max(0, (remaining / safeMax) * 100));
  const styles = getBarStyles(pct);
  const resetLabel = formatResetDate(resetDate);

  return (
    <div style={{ width: "100%" }}>
      {/* Top row: label + count */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "10px",
        }}
      >
        <span
          style={{
            fontSize: "0.75rem",
            color: "#a1a1aa",
            fontWeight: 500,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          Credits used
        </span>
        <span
          style={{
            fontSize: "0.85rem",
            color: "#ffffff",
            fontWeight: 500,
            fontFamily: "var(--font-mono, monospace)",
          }}
        >
          {used.toLocaleString()} <span style={{ color: "#52525b" }}>/</span> {max.toLocaleString()}
        </span>
      </div>

      {/* Bar track */}
      <div
        style={{
          width: "100%",
          height: "4px",
          borderRadius: "999px",
          background: "#27272a",
          position: "relative",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            borderRadius: "999px",
            background: styles.bg,
            transition: "width 0.8s cubic-bezier(0.4,0,0.2,1), background 0.4s ease",
          }}
        />
      </div>

      {/* Bottom row: remaining + reset date */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "8px",
        }}
      >
        <span
          style={{
            fontSize: "0.75rem",
            color: styles.text,
            fontWeight: 500,
          }}
        >
          {remaining.toLocaleString()} remaining
        </span>
        {resetLabel && (
          <span
            style={{
              fontSize: "0.7rem",
              color: "#71717a",
              fontWeight: 400,
            }}
          >
            Resets {resetLabel}
          </span>
        )}
      </div>
    </div>
  );
}
