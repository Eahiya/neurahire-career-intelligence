// =========================================
// src/components/billing/PremiumBadge.jsx
// Reusable plan badge — Pro / Premium
// =========================================

import React from "react";

const BADGE_STYLES = {
  pro: {
    background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
    color: "#fff",
    icon: "⚡",
    label: "Pro",
    boxShadow: "0 0 10px rgba(99,102,241,0.35)",
  },
  premium: {
    background: "linear-gradient(135deg, #b45309 0%, #f59e0b 50%, #fbbf24 100%)",
    color: "#fff",
    icon: "💎",
    label: "Premium",
    boxShadow: "0 0 10px rgba(251,191,36,0.35)",
  },
};

const SIZE_STYLES = {
  sm: {
    padding: "2px 8px",
    fontSize: "0.65rem",
    gap: "3px",
    borderRadius: "999px",
    fontWeight: 700,
    letterSpacing: "0.04em",
    iconSize: "0.65rem",
  },
  md: {
    padding: "4px 12px",
    fontSize: "0.75rem",
    gap: "5px",
    borderRadius: "999px",
    fontWeight: 700,
    letterSpacing: "0.04em",
    iconSize: "0.75rem",
  },
};

export default function PremiumBadge({ plan, size = "sm" }) {
  if (!plan || plan === "free") return null;

  const badge = BADGE_STYLES[plan];
  const sizing = SIZE_STYLES[size] || SIZE_STYLES.sm;

  if (!badge) return null;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: sizing.gap,
        padding: sizing.padding,
        fontSize: sizing.fontSize,
        fontWeight: sizing.fontWeight,
        letterSpacing: sizing.letterSpacing,
        borderRadius: sizing.borderRadius,
        background: badge.background,
        color: badge.color,
        boxShadow: badge.boxShadow,
        userSelect: "none",
        lineHeight: 1,
        whiteSpace: "nowrap",
        fontFamily: "inherit",
      }}
      aria-label={`${badge.label} plan`}
    >
      <span style={{ fontSize: sizing.iconSize }}>{badge.icon}</span>
      {badge.label}
    </span>
  );
}
