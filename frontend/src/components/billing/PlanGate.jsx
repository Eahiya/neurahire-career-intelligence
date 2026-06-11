// =========================================
// src/components/billing/PlanGate.jsx
// Gate content behind plan/feature checks
// =========================================

import React from "react";
import { motion } from "framer-motion";
import { useSubscription } from "../../context/SubscriptionContext";
import PremiumBadge from "./PremiumBadge";

const PLAN_ICONS = {
  pro: "⚡",
  premium: "💎",
};

const PLAN_COLORS = {
  pro: {
    accent: "#6366f1",
    accentSoft: "rgba(99,102,241,0.15)",
    accentBorder: "rgba(99,102,241,0.3)",
    glow: "rgba(99,102,241,0.25)",
    ctaGradient: "linear-gradient(135deg, #4f46e5 0%, #6366f1 50%, #8b5cf6 100%)",
    ctaShadow: "0 8px 24px rgba(99,102,241,0.4)",
  },
  premium: {
    accent: "#f59e0b",
    accentSoft: "rgba(245,158,11,0.12)",
    accentBorder: "rgba(245,158,11,0.3)",
    glow: "rgba(245,158,11,0.2)",
    ctaGradient: "linear-gradient(135deg, #b45309 0%, #f59e0b 50%, #fbbf24 100%)",
    ctaShadow: "0 8px 24px rgba(245,158,11,0.35)",
  },
};

export default function PlanGate({
  requiredPlan = "pro",
  feature = "",
  featureLabel = "This Feature",
  children,
}) {
  const { requiresPlan, isLoading } = useSubscription();

  // While loading, render children (avoid flicker on first load)
  if (isLoading) {
    return <>{children}</>;
  }

  const hasAccess = requiresPlan(requiredPlan);

  // User has access — render children normally
  if (hasAccess) {
    return <>{children}</>;
  }

  const colors = PLAN_COLORS[requiredPlan] || PLAN_COLORS.pro;
  const icon = PLAN_ICONS[requiredPlan] || "⚡";
  const planLabel =
    requiredPlan.charAt(0).toUpperCase() + requiredPlan.slice(1);

  return (
    <div
      style={{
        position: "relative",
        borderRadius: "20px",
        overflow: "hidden",
      }}
    >
      {/* Blurred preview of children */}
      <div
        aria-hidden="true"
        style={{
          filter: "blur(4px)",
          pointerEvents: "none",
          userSelect: "none",
          opacity: 0.45,
        }}
      >
        {children}
      </div>

      {/* Lock overlay */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, rgba(9,9,22,0.88) 0%, rgba(14,14,32,0.92) 100%)",
          backdropFilter: "blur(2px)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "14px",
            padding: "36px 40px",
            maxWidth: "380px",
            textAlign: "center",
          }}
        >
          {/* Lock icon ring */}
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              background: colors.accentSoft,
              border: `1.5px solid ${colors.accentBorder}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.6rem",
              boxShadow: `0 0 28px ${colors.glow}`,
            }}
          >
            🔒
          </div>

          {/* Plan badge */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <PremiumBadge plan={requiredPlan} size="md" />
          </div>

          {/* Heading */}
          <div>
            <h3
              style={{
                margin: "0 0 6px 0",
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "rgba(255,255,255,0.92)",
                lineHeight: 1.3,
              }}
            >
              {featureLabel}
            </h3>
            <p
              style={{
                margin: 0,
                fontSize: "0.82rem",
                color: "rgba(255,255,255,0.45)",
                lineHeight: 1.5,
              }}
            >
              This feature requires a{" "}
              <span style={{ color: colors.accent, fontWeight: 600 }}>
                {planLabel} plan
              </span>
              . Upgrade to unlock it and get access to all premium features.
            </p>
          </div>

          {/* CTA button */}
          {/* <a
            href="/pricing"
            id={`plan-gate-upgrade-${feature || requiredPlan}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "11px 24px",
              background: colors.ctaGradient,
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.85rem",
              borderRadius: "12px",
              textDecoration: "none",
              letterSpacing: "0.02em",
              boxShadow: colors.ctaShadow,
              transition: "opacity 0.2s ease, transform 0.15s ease",
              marginTop: "2px",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = "0.88";
              e.currentTarget.style.transform = "translateY(-2px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = "1";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <span style={{ fontSize: "0.9rem" }}>{icon}</span>
            Unlock with {planLabel}
          </a> */}
        </div>
      </motion.div>
    </div>
  );
}
