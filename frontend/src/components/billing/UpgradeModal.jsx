// =========================================
// src/components/billing/UpgradeModal.jsx
// Upgrade prompt modal with plan comparison
// =========================================

import React, { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// -----------------------------------------
// Plan comparison data
// -----------------------------------------
const COMPARISON_ROWS = [
  { label: "Resume analyses / month", free: "3", pro: "50", premium: "Unlimited" },
  { label: "Cover letter generation", free: "—", pro: "✓", premium: "✓" },
  { label: "Recruiter simulation", free: "—", pro: "✓", premium: "✓" },
  { label: "Smart match scoring", free: "—", pro: "✓", premium: "✓" },
  { label: "Career intelligence", free: "—", pro: "✓", premium: "✓" },
  { label: "Target role optimizer", free: "—", pro: "✓", premium: "✓" },
  { label: "PDF export", free: "—", pro: "✓", premium: "✓" },
  { label: "Priority support", free: "—", pro: "—", premium: "✓" },
];

const PLAN_CONFIG = {
  pro: {
    icon: "⚡",
    label: "Pro",
    price: "$19",
    interval: "mo",
    accentColor: "#6366f1",
    accentSoft: "rgba(99,102,241,0.15)",
    accentBorder: "rgba(99,102,241,0.3)",
    gradient: "linear-gradient(135deg, #4f46e5 0%, #6366f1 50%, #8b5cf6 100%)",
    glow: "rgba(99,102,241,0.4)",
    highlightCol: "pro",
  },
  premium: {
    icon: "💎",
    label: "Premium",
    price: "$49",
    interval: "mo",
    accentColor: "#f59e0b",
    accentSoft: "rgba(245,158,11,0.12)",
    accentBorder: "rgba(245,158,11,0.3)",
    gradient: "linear-gradient(135deg, #b45309 0%, #f59e0b 50%, #fbbf24 100%)",
    glow: "rgba(245,158,11,0.4)",
    highlightCol: "premium",
  },
};

// -----------------------------------------
// Table Cell helper
// -----------------------------------------
function TableCell({ value, isHighlighted, accentColor }) {
  const isCheckmark = value === "✓";
  const isDash = value === "—";
  return (
    <td
      style={{
        padding: "9px 14px",
        textAlign: "center",
        fontSize: "0.78rem",
        fontWeight: isHighlighted && !isDash ? 700 : 500,
        color: isHighlighted
          ? isDash
            ? "rgba(255,255,255,0.2)"
            : accentColor
          : isDash
          ? "rgba(255,255,255,0.2)"
          : "rgba(255,255,255,0.6)",
        background: isHighlighted ? "rgba(99,102,241,0.06)" : "transparent",
        borderRight: "1px solid rgba(255,255,255,0.04)",
        transition: "all 0.2s ease",
      }}
    >
      {isCheckmark ? (
        <span style={{ color: isHighlighted ? accentColor : "hsl(142,71%,45%)" }}>
          ✓
        </span>
      ) : (
        value
      )}
    </td>
  );
}

// -----------------------------------------
// Main UpgradeModal component
// -----------------------------------------
export default function UpgradeModal({
  isOpen,
  onClose,
  feature = "this feature",
  requiredPlan = "pro",
}) {
  const config = PLAN_CONFIG[requiredPlan] || PLAN_CONFIG.pro;
  const highlightCol = config.highlightCol;

  // ESC key close
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleKeyDown]);

  const featureLabel =
    feature.charAt(0).toUpperCase() +
    feature.slice(1).replace(/_/g, " ");

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="upgrade-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.72)",
              backdropFilter: "blur(6px)",
              zIndex: 10000,
            }}
          />

          {/* Modal card */}
          <motion.div
            key="upgrade-modal-card"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 24 }}
            transition={{ duration: 0.26, ease: [0.34, 1.56, 0.64, 1] }}
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              zIndex: 10001,
              width: "min(560px, calc(100vw - 32px))",
              maxHeight: "90vh",
              overflowY: "auto",
              background:
                "linear-gradient(145deg, rgba(13,13,28,0.98) 0%, rgba(18,18,40,0.98) 100%)",
              border: `1px solid ${config.accentBorder}`,
              borderRadius: "24px",
              boxShadow: `0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.04), 0 0 40px ${config.glow}`,
              fontFamily: "inherit",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              id="upgrade-modal-close"
              aria-label="Close upgrade modal"
              style={{
                position: "absolute",
                top: "16px",
                right: "16px",
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "rgba(255,255,255,0.45)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.9rem",
                zIndex: 1,
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.1)";
                e.currentTarget.style.color = "rgba(255,255,255,0.85)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                e.currentTarget.style.color = "rgba(255,255,255,0.45)";
              }}
            >
              ✕
            </button>

            {/* Header section */}
            <div
              style={{
                padding: "36px 36px 0 36px",
                textAlign: "center",
              }}
            >
              {/* Icon animation */}
              <motion.div
                animate={{
                  scale: [1, 1.12, 1],
                  rotate: [0, -4, 4, 0],
                }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                  repeatDelay: 1.2,
                }}
                style={{
                  display: "inline-flex",
                  width: "72px",
                  height: "72px",
                  borderRadius: "50%",
                  background: config.accentSoft,
                  border: `1.5px solid ${config.accentBorder}`,
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2rem",
                  marginBottom: "18px",
                  boxShadow: `0 0 32px ${config.glow}`,
                }}
              >
                🔒
              </motion.div>

              <h2
                style={{
                  margin: "0 0 8px 0",
                  fontSize: "1.3rem",
                  fontWeight: 800,
                  color: "rgba(255,255,255,0.95)",
                  lineHeight: 1.25,
                }}
              >
                Requires {config.icon} {config.label} Plan
              </h2>
              <p
                style={{
                  margin: "0 0 28px 0",
                  fontSize: "0.85rem",
                  color: "rgba(255,255,255,0.45)",
                  lineHeight: 1.55,
                }}
              >
                <strong
                  style={{ color: config.accentColor, fontWeight: 600 }}
                >
                  {featureLabel}
                </strong>{" "}
                is a {config.label} feature. Upgrade your plan to unlock it
                and all other premium capabilities.
              </p>
            </div>

            {/* Divider */}
            <div
              style={{
                height: "1px",
                background: `linear-gradient(90deg, transparent, ${config.accentBorder}, transparent)`,
                margin: "0 36px",
              }}
            />

            {/* Plan comparison table */}
            <div style={{ padding: "20px 24px" }}>
              <p
                style={{
                  margin: "0 0 12px 12px",
                  fontSize: "0.72rem",
                  color: "rgba(255,255,255,0.3)",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  fontWeight: 600,
                }}
              >
                Plan Comparison
              </p>
              <div
                style={{
                  borderRadius: "12px",
                  border: "1px solid rgba(255,255,255,0.06)",
                  overflow: "hidden",
                }}
              >
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "0.8rem",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        background: "rgba(255,255,255,0.03)",
                        borderBottom: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <th
                        style={{
                          padding: "10px 14px",
                          textAlign: "left",
                          fontSize: "0.72rem",
                          color: "rgba(255,255,255,0.35)",
                          fontWeight: 600,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          borderRight: "1px solid rgba(255,255,255,0.04)",
                        }}
                      >
                        Feature
                      </th>
                      <th
                        style={{
                          padding: "10px 14px",
                          textAlign: "center",
                          fontSize: "0.72rem",
                          color: "rgba(255,255,255,0.35)",
                          fontWeight: 600,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          borderRight: "1px solid rgba(255,255,255,0.04)",
                        }}
                      >
                        Free
                      </th>
                      <th
                        style={{
                          padding: "10px 14px",
                          textAlign: "center",
                          fontSize: "0.72rem",
                          color:
                            highlightCol === "pro"
                              ? config.accentColor
                              : "rgba(255,255,255,0.35)",
                          fontWeight: highlightCol === "pro" ? 700 : 600,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          background:
                            highlightCol === "pro"
                              ? "rgba(99,102,241,0.08)"
                              : "transparent",
                          borderRight: "1px solid rgba(255,255,255,0.04)",
                        }}
                      >
                        ⚡ Pro
                      </th>
                      <th
                        style={{
                          padding: "10px 14px",
                          textAlign: "center",
                          fontSize: "0.72rem",
                          color:
                            highlightCol === "premium"
                              ? config.accentColor
                              : "rgba(255,255,255,0.35)",
                          fontWeight:
                            highlightCol === "premium" ? 700 : 600,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          background:
                            highlightCol === "premium"
                              ? "rgba(245,158,11,0.08)"
                              : "transparent",
                        }}
                      >
                        💎 Premium
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {COMPARISON_ROWS.map((row, idx) => (
                      <tr
                        key={row.label}
                        style={{
                          borderBottom:
                            idx < COMPARISON_ROWS.length - 1
                              ? "1px solid rgba(255,255,255,0.04)"
                              : "none",
                          background:
                            idx % 2 === 0
                              ? "transparent"
                              : "rgba(255,255,255,0.012)",
                        }}
                      >
                        <td
                          style={{
                            padding: "9px 14px",
                            fontSize: "0.78rem",
                            color: "rgba(255,255,255,0.55)",
                            fontWeight: 500,
                            borderRight: "1px solid rgba(255,255,255,0.04)",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {row.label}
                        </td>
                        <TableCell value={row.free} isHighlighted={false} />
                        <TableCell
                          value={row.pro}
                          isHighlighted={highlightCol === "pro"}
                          accentColor="#6366f1"
                        />
                        <TableCell
                          value={row.premium}
                          isHighlighted={highlightCol === "premium"}
                          accentColor="#f59e0b"
                        />
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* CTA footer */}
            <div
              style={{
                padding: "0 36px 32px 36px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "10px",
              }}
            >
              {/* <button
                id="upgrade-modal-cta"
                onClick={() =>
                  (window.location.href = "/pricing")
                }
                style={{
                  width: "100%",
                  padding: "14px 24px",
                  background: config.gradient,
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  borderRadius: "14px",
                  border: "none",
                  cursor: "pointer",
                  letterSpacing: "0.02em",
                  boxShadow: `0 8px 28px ${config.glow}`,
                  transition: "opacity 0.2s ease, transform 0.15s ease",
                  fontFamily: "inherit",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = "0.9";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = "1";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {config.icon} Upgrade to {config.label} — {config.price}/{config.interval}
              </button> */}
              <button
                onClick={onClose}
                style={{
                  background: "none",
                  border: "none",
                  color: "rgba(255,255,255,0.3)",
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  padding: "4px 8px",
                  transition: "color 0.2s ease",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "rgba(255,255,255,0.55)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "rgba(255,255,255,0.3)")
                }
              >
                Maybe later
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
