// =========================================
// src/components/billing/CreditDisplay.jsx
// Compact credit indicator for Navbar
// =========================================

import React, { useRef, useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSubscription } from "../../context/SubscriptionContext";
import UsageBar from "./UsageBar";
import PremiumBadge from "./PremiumBadge";

// -----------------------------------------
// Color helpers
// -----------------------------------------
function getCreditColor(remaining, max, isPremium) {
  if (isPremium) return "hsl(38, 95%, 58%)"; // gold for unlimited
  if (!max || max === 0) return "rgba(255,255,255,0.6)";
  const pct = (remaining / max) * 100;
  if (pct > 20) return "hsl(142, 71%, 45%)";
  if (pct > 10) return "hsl(38, 92%, 50%)";
  return "hsl(0, 72%, 51%)";
}

function formatResetDate(date) {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// -----------------------------------------
// Popover panel
// -----------------------------------------
function CreditPopover({ plan, credits, creditsMax, creditsResetAt, onClose }) {
  const isPremium = plan === "premium";
  const resetLabel = formatResetDate(creditsResetAt);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.93, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.93, y: -6 }}
      transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
      style={{
        position: "absolute",
        top: "calc(100% + 10px)",
        right: 0,
        width: "280px",
        background: "#09090b", // Solid very dark zinc/black
        border: "1px solid #27272a",
        borderRadius: "12px",
        padding: "20px",
        boxShadow: "0 24px 48px rgba(0,0,0,0.6)",
        zIndex: 9999,
        fontFamily: "inherit",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "14px",
        }}
      >
        <div>
          <p
            style={{
              margin: 0,
              fontSize: "0.7rem",
              color: "#a1a1aa",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              fontWeight: 500,
              marginBottom: "6px",
            }}
          >
            Current Plan
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
            <span
              style={{
                fontSize: "0.95rem",
                fontWeight: 700,
                color: "rgba(255,255,255,0.9)",
                textTransform: "capitalize",
              }}
            >
              {plan}
            </span>
            <PremiumBadge plan={plan} size="sm" />
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          aria-label="Close credit panel"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "8px",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
            width: "26px",
            height: "26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "0.85rem",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.1)";
            e.currentTarget.style.color = "rgba(255,255,255,0.9)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.05)";
            e.currentTarget.style.color = "rgba(255,255,255,0.5)";
          }}
        >
          ✕
        </button>
      </div>

      {/* Divider */}
      <div
        style={{
          height: "1px",
          background: "#27272a",
          marginBottom: "16px",
          marginTop: "4px",
        }}
      />

      {/* Usage Bar */}
      <div style={{ marginBottom: "14px" }}>
        <UsageBar
          used={isPremium ? 0 : creditsMax - credits}
          max={creditsMax}
          isUnlimited={isPremium}
          resetDate={creditsResetAt}
        />
      </div>

      {/* Reset info */}
      {!isPremium && resetLabel && (
        <p
          style={{
            margin: "0 0 14px 0",
            fontSize: "0.72rem",
            color: "rgba(255,255,255,0.35)",
            fontWeight: 500,
          }}
        >
          Credits reset on{" "}
          <span style={{ color: "rgba(255,255,255,0.55)" }}>{resetLabel}</span>
        </p>
      )}

      {/* Upgrade CTA */}
      {/* {plan !== "premium" && (
        <a
          href="/pricing"
          id="credit-popover-upgrade-btn"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            width: "100%",
            padding: "10px 16px",
            background: "#fafafa",
            color: "#09090b",
            fontWeight: 600,
            fontSize: "0.85rem",
            borderRadius: "8px",
            textDecoration: "none",
            transition: "all 0.2s ease",
            border: "none",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.opacity = "0.9";
            e.currentTarget.style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.opacity = "1";
            e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          <span>⚡</span>
          Upgrade Plan
        </a>
      )} */}
    </motion.div>
  );
}

// -----------------------------------------
// Main CreditDisplay component
// -----------------------------------------
export default function CreditDisplay() {
  const { plan, credits, creditsMax, creditsResetAt, isLoading } =
    useSubscription();

  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const isPremium = plan === "premium";

  // Click-outside handler
  const handleClickOutside = useCallback(
    (e) => {
      if (
        open &&
        containerRef.current &&
        !containerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    },
    [open]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open, handleClickOutside]);

  // Don't render while loading or if no user (no token scenario handled in context)
  if (isLoading) return null;

  const color = getCreditColor(credits, creditsMax, isPremium);
  const displayLabel = isPremium ? "∞" : credits.toLocaleString();

  return (
    <div
      ref={containerRef}
      style={{ position: "relative", display: "inline-flex" }}
    >
      {/* Trigger button */}
      <button
        id="credit-display-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Credits: ${displayLabel}`}
        aria-expanded={open}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
          padding: "5px 11px",
          background: open
            ? "rgba(99,102,241,0.15)"
            : "rgba(255,255,255,0.04)",
          border: `1px solid ${open ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.08)"}`,
          borderRadius: "10px",
          cursor: "pointer",
          transition: "all 0.2s ease",
          fontFamily: "inherit",
          outline: "none",
        }}
        onMouseEnter={(e) => {
          if (!open) {
            e.currentTarget.style.background = "rgba(255,255,255,0.07)";
            e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)";
          }
        }}
        onMouseLeave={(e) => {
          if (!open) {
            e.currentTarget.style.background = "rgba(255,255,255,0.04)";
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
          }
        }}
      >
        {/* ✦ spark icon */}
        <span
          style={{
            color,
            fontSize: "0.75rem",
            lineHeight: 1,
            fontWeight: 700,
          }}
        >
          ✦
        </span>
        <span
          style={{
            color,
            fontSize: "0.8rem",
            fontWeight: 700,
            letterSpacing: "0.01em",
            lineHeight: 1,
          }}
        >
          {displayLabel}
        </span>
        <span
          style={{
            color: "rgba(255,255,255,0.35)",
            fontSize: "0.72rem",
            fontWeight: 500,
            lineHeight: 1,
          }}
        >
          credits
        </span>
      </button>

      {/* Popover */}
      <AnimatePresence>
        {open && (
          <CreditPopover
            plan={plan}
            credits={credits}
            creditsMax={creditsMax}
            creditsResetAt={creditsResetAt}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
