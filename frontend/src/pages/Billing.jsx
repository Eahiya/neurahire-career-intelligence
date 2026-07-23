// frontend/src/pages/Billing.jsx
// ============================================================
// NeuraHire Track 4 - Billing Management Page (Protected)
// Shows current plan, credit usage, history, and actions.
// ============================================================

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  CreditCard, Zap, BarChart2, Clock, ExternalLink,
  AlertTriangle, CheckCircle, XCircle, RefreshCw, Sparkles
} from "lucide-react";
import { useSubscription } from "../context/SubscriptionContext";
import {
  fetchUsageHistory,
  createBillingPortalSession,
  cancelSubscription,
  reactivateSubscription,
} from "../utils/billingClient";
import { toast } from "react-hot-toast";

const PLAN_COLORS = {
  free: { border: "rgba(113,113,122,0.3)", glow: "transparent", badge: "#71717a", bg: "rgba(113,113,122,0.06)" },
  pro: { border: "rgba(99,102,241,0.4)", glow: "rgba(99,102,241,0.08)", badge: "#6366f1", bg: "rgba(99,102,241,0.06)" },
  premium: { border: "rgba(245,158,11,0.4)", glow: "rgba(245,158,11,0.06)", badge: "#f59e0b", bg: "rgba(245,158,11,0.04)" },
};

const STATUS_ICONS = {
  active: <CheckCircle size={14} style={{ color: "#10b981" }} />,
  trialing: <Sparkles size={14} style={{ color: "#818cf8" }} />,
  canceled: <XCircle size={14} style={{ color: "#f87171" }} />,
  past_due: <AlertTriangle size={14} style={{ color: "#f59e0b" }} />,
  free: <CheckCircle size={14} style={{ color: "#71717a" }} />,
};

function CreditBar({ remaining, max, isUnlimited }) {
  const pct = isUnlimited ? 100 : Math.min(100, Math.round((remaining / Math.max(max, 1)) * 100));
  const color = isUnlimited ? "#10b981" : pct > 30 ? "#6366f1" : pct > 10 ? "#f59e0b" : "#ef4444";

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
        <span style={{ color: "#a1a1aa", fontSize: "0.8rem" }}>AI Credits</span>
        <span style={{ color: "#f4f4f5", fontSize: "0.85rem", fontWeight: "600" }}>
          {isUnlimited ? "∞ Unlimited" : `${remaining} / ${max}`}
        </span>
      </div>
      <div style={{ height: "6px", background: "rgba(255,255,255,0.06)", borderRadius: "99px", overflow: "hidden" }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: "100%", borderRadius: "99px", background: color }}
        />
      </div>
    </div>
  );
}

export default function Billing() {
  const { plan, credits, creditsMax, subscriptionStatus, expiresAt, isLoading, refreshSubscription, planConfig } = useSubscription();
  const [usageHistory, setUsageHistory] = useState([]);
  const [usagePage, setUsagePage] = useState(1);
  const [usageTotal, setUsageTotal] = useState(0);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const colors = PLAN_COLORS[plan] || PLAN_COLORS.free;
  const isUnlimited = creditsMax === -1;
  const isPaid = plan !== "free";

  useEffect(() => {
    loadUsageHistory(1);
  }, []);

  const loadUsageHistory = async (page) => {
    setHistoryLoading(true);
    try {
      const data = await fetchUsageHistory(page);
      if (data?.status === "success") {
        setUsageHistory(data.usage || []);
        setUsageTotal(data.total || 0);
        setUsagePage(page);
      }
    } catch (err) {
      // Silent fail for usage history
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleManageBilling = async () => {
    setActionLoading(true);
    try {
      const data = await createBillingPortalSession();
      if (data?.portal_url) {
        window.location.href = data.portal_url;
      } else {
        toast.error("Billing portal unavailable. Please try again.");
      }
    } catch (err) {
      toast.error(err.message || "Could not open billing portal.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    setActionLoading(true);
    try {
      await cancelSubscription();
      toast.success("Subscription will be canceled at the end of your billing period.");
      setShowCancelConfirm(false);
      refreshSubscription();
    } catch (err) {
      toast.error(err.message || "Cancellation failed. Please try again.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReactivate = async () => {
    setActionLoading(true);
    try {
      await reactivateSubscription();
      toast.success("Subscription reactivated!");
      refreshSubscription();
    } catch (err) {
      toast.error(err.message || "Reactivation failed.");
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", background: "#070711", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "#71717a", fontSize: "1rem" }}>Loading billing information...</div>
      </div>
    );
  }

  const formattedExpiry = expiresAt ? new Date(expiresAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #070711 0%, #0c0c1a 50%, #070711 100%)",
      paddingTop: "6rem",
      paddingBottom: "4rem",
      fontFamily: "'Inter', sans-serif",
    }}>
      <div style={{ maxWidth: "860px", margin: "0 auto", padding: "0 1.5rem" }}>

        {/* Page Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
            <CreditCard size={20} style={{ color: "#818cf8" }} />
            <h1 style={{ color: "#fff", fontSize: "1.75rem", fontWeight: "700", margin: 0, letterSpacing: "-0.02em" }}>
              Billing & Plan
            </h1>
          </div>
          <p style={{ color: "#71717a", fontSize: "0.9rem", margin: 0 }}>
            Manage your subscription, credits, and usage history.
          </p>
        </motion.div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

          {/* Current Plan Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            style={{
              background: colors.bg,
              border: `1px solid ${colors.border}`,
              borderRadius: "20px",
              padding: "1.75rem",
              boxShadow: `0 0 40px ${colors.glow}`,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1.5rem" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.625rem", marginBottom: "0.25rem" }}>
                  <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "700", margin: 0 }}>
                    {plan === "free" ? "Free Plan" : plan === "pro" ? "Pro Plan" : "Premium Plan"}
                  </h2>
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: "4px",
                    background: `${colors.badge}22`, color: colors.badge,
                    fontSize: "0.7rem", fontWeight: "700", padding: "2px 8px",
                    borderRadius: "999px", textTransform: "uppercase", letterSpacing: "0.05em"
                  }}>
                    {STATUS_ICONS[subscriptionStatus] || STATUS_ICONS.free}
                    {subscriptionStatus || "Free"}
                  </span>
                </div>
                {formattedExpiry && (
                  <p style={{ color: "#71717a", fontSize: "0.82rem", margin: 0 }}>
                    {subscriptionStatus === "canceled" ? "Access until" : "Renews"} {formattedExpiry}
                  </p>
                )}
              </div>

              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
                {isPaid && (
                  <button
                    onClick={handleManageBilling}
                    disabled={actionLoading}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.4rem",
                      padding: "0.55rem 1rem", borderRadius: "10px",
                      background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
                      color: "#e2e8f0", fontSize: "0.85rem", fontWeight: "600", cursor: "pointer",
                      transition: "all 0.2s"
                    }}
                  >
                    <ExternalLink size={14} />
                    Manage Billing
                  </button>
                )}
                {/* {!isPaid && (
                  <Link
                    to="/pricing"
                    style={{
                      display: "flex", alignItems: "center", gap: "0.4rem",
                      padding: "0.55rem 1.25rem", borderRadius: "10px",
                      background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                      color: "#fff", fontSize: "0.85rem", fontWeight: "700",
                      textDecoration: "none", transition: "all 0.2s",
                      boxShadow: "0 4px 16px rgba(99,102,241,0.25)"
                    }}
                  >
                    <Zap size={14} />
                    Upgrade Plan
                  </Link>
                )} */}
                {isPaid && subscriptionStatus === "active" && !showCancelConfirm && (
                  <button
                    onClick={() => setShowCancelConfirm(true)}
                    style={{
                      padding: "0.55rem 1rem", borderRadius: "10px",
                      background: "transparent", border: "1px solid rgba(239,68,68,0.25)",
                      color: "#f87171", fontSize: "0.85rem", fontWeight: "600", cursor: "pointer"
                    }}
                  >
                    Cancel
                  </button>
                )}
                {isPaid && subscriptionStatus === "canceled" && (
                  <button
                    onClick={handleReactivate}
                    disabled={actionLoading}
                    style={{
                      padding: "0.55rem 1rem", borderRadius: "10px",
                      background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)",
                      color: "#10b981", fontSize: "0.85rem", fontWeight: "600", cursor: "pointer"
                    }}
                  >
                    Reactivate
                  </button>
                )}
              </div>
            </div>

            {/* Cancel Confirmation */}
            {showCancelConfirm && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: "12px", padding: "1rem", marginBottom: "1.25rem",
                  display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", flexWrap: "wrap"
                }}
              >
                <div>
                  <p style={{ color: "#f87171", fontWeight: "600", fontSize: "0.9rem", margin: "0 0 0.25rem" }}>
                    Cancel subscription?
                  </p>
                  <p style={{ color: "#a1a1aa", fontSize: "0.82rem", margin: 0 }}>
                    You'll retain access until {formattedExpiry || "end of billing period"}.
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button onClick={() => setShowCancelConfirm(false)} style={{ padding: "0.45rem 0.875rem", borderRadius: "8px", background: "rgba(255,255,255,0.06)", border: "none", color: "#a1a1aa", fontSize: "0.85rem", cursor: "pointer" }}>
                    Keep Plan
                  </button>
                  <button onClick={handleCancel} disabled={actionLoading} style={{ padding: "0.45rem 0.875rem", borderRadius: "8px", background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", fontSize: "0.85rem", fontWeight: "600", cursor: "pointer" }}>
                    {actionLoading ? "Canceling..." : "Yes, Cancel"}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Credit Bar */}
            <CreditBar remaining={credits} max={creditsMax} isUnlimited={isUnlimited} />
          </motion.div>

          {/* Usage History */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            style={{
              background: "rgba(255,255,255,0.02)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "20px",
              padding: "1.75rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <BarChart2 size={16} style={{ color: "#818cf8" }} />
                <h3 style={{ color: "#fff", fontSize: "1rem", fontWeight: "600", margin: 0 }}>Usage History</h3>
              </div>
              <button
                onClick={() => loadUsageHistory(usagePage)}
                style={{ background: "none", border: "none", color: "#71717a", cursor: "pointer", padding: "4px" }}
              >
                <RefreshCw size={14} />
              </button>
            </div>

            {historyLoading ? (
              <div style={{ color: "#71717a", fontSize: "0.875rem", textAlign: "center", padding: "2rem" }}>
                Loading usage data...
              </div>
            ) : usageHistory.length === 0 ? (
              <div style={{ color: "#71717a", fontSize: "0.875rem", textAlign: "center", padding: "2rem" }}>
                No usage recorded yet. Start analyzing to see your history here.
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "0", overflowX: "auto" }}>
                  <div style={{
                    display: "grid", gridTemplateColumns: "1fr 100px 100px 140px", minWidth: "460px",
                    padding: "0.5rem 0.75rem", borderBottom: "1px solid rgba(255,255,255,0.06)"
                  }}>
                    {["Feature", "Cost", "Remaining", "Time"].map((h) => (
                      <span key={h} style={{ color: "#52525b", fontSize: "0.72rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                        {h}
                      </span>
                    ))}
                  </div>
                  {usageHistory.map((log, i) => (
                    <div key={i} style={{
                      display: "grid", gridTemplateColumns: "1fr 100px 100px 140px", minWidth: "460px",
                      padding: "0.65rem 0.75rem",
                      borderBottom: i < usageHistory.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                    }}>
                      <span style={{ color: "#d1d5db", fontSize: "0.85rem", textTransform: "capitalize" }}>
                        {log.feature?.replace(/_/g, " ")}
                      </span>
                      <span style={{ color: "#f87171", fontSize: "0.85rem", fontWeight: "600" }}>
                        −{log.credits_cost}
                      </span>
                      <span style={{ color: "#a1a1aa", fontSize: "0.85rem" }}>
                        {log.credits_after}
                      </span>
                      <span style={{ color: "#52525b", fontSize: "0.78rem" }}>
                        {log.created_at ? new Date(log.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {usageTotal > 20 && (
                  <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", marginTop: "1rem" }}>
                    <button
                      onClick={() => loadUsageHistory(usagePage - 1)}
                      disabled={usagePage === 1}
                      style={{ padding: "0.4rem 0.875rem", borderRadius: "8px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "#a1a1aa", fontSize: "0.8rem", cursor: usagePage === 1 ? "not-allowed" : "pointer", opacity: usagePage === 1 ? 0.4 : 1 }}
                    >
                      Previous
                    </button>
                    <span style={{ color: "#71717a", fontSize: "0.8rem", lineHeight: "2rem" }}>
                      Page {usagePage}
                    </span>
                    <button
                      onClick={() => loadUsageHistory(usagePage + 1)}
                      disabled={usagePage * 20 >= usageTotal}
                      style={{ padding: "0.4rem 0.875rem", borderRadius: "8px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "#a1a1aa", fontSize: "0.8rem", cursor: usagePage * 20 >= usageTotal ? "not-allowed" : "pointer", opacity: usagePage * 20 >= usageTotal ? 0.4 : 1 }}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </motion.div>

          {/* Upgrade CTA for Free Users */}
          {/* {!isPaid && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.06))",
                border: "1px solid rgba(99,102,241,0.25)",
                borderRadius: "20px", padding: "1.75rem",
                display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem"
              }}
            >
              <div>
                <h3 style={{ color: "#fff", fontWeight: "700", fontSize: "1.1rem", margin: "0 0 0.25rem" }}>
                  Ready to unlock your full potential?
                </h3>
                <p style={{ color: "#a1a1aa", fontSize: "0.875rem", margin: 0 }}>
                  Pro gives you 10× more AI power, recruiter simulation, and watermark-free exports.
                </p>
              </div>
              <Link
                to="/pricing"
                style={{
                  display: "inline-flex", alignItems: "center", gap: "0.5rem",
                  padding: "0.7rem 1.5rem", borderRadius: "12px",
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "#fff", fontWeight: "700", fontSize: "0.9rem",
                  textDecoration: "none", whiteSpace: "nowrap",
                  boxShadow: "0 4px 20px rgba(99,102,241,0.3)"
                }}
              >
                <Zap size={15} />
                View Plans
              </Link>
            </motion.div>
          )} */}
        </div>
      </div>
    </div>
  );
}
