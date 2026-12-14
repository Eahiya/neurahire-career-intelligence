// frontend/src/pages/Pricing.jsx
// ============================================================
// NeuraHire Track 4 - Public Pricing Page
// Shows Free / Pro / Premium plans with comparison table.
// No auth required.
// ============================================================

import React, { useState } from "react";
import { motion, AnimatePresence, animate } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Check, X, Zap, Star, Shield, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { createCheckoutSession } from "../utils/billingClient";
import { toast } from "react-hot-toast";
import { planFeatures, CREDIT_ACTIONS, creditCost, monthlyCredits } from "../utils/planFeatures";

const PLANS = [
  {
    tier: "free",
    name: "Free",
    price_monthly: 0,
    price_yearly: 0,
    description: "Get started with AI-powered resume analysis",
    badge: null,
    badge_color: "#71717a",
    cta_label: "Get Started Free",
    cta_action: "register",
    monthly_credits: monthlyCredits("free"),
    features: planFeatures("free"),
  },
  {
    tier: "pro",
    name: "Pro",
    price_monthly: 19,
    price_yearly: 190,
    description: "For serious job seekers ready to stand out",
    badge: "Most Popular",
    badge_color: "#6366f1",
    cta_label: "Upgrade to Pro",
    cta_action: "checkout",
    monthly_credits: monthlyCredits("pro"),
    features: planFeatures("pro"),
  },
  {
    tier: "premium",
    name: "Premium",
    price_monthly: 49,
    price_yearly: 490,
    description: "The complete AI career operating system",
    badge: "Best Value",
    badge_color: "#f59e0b",
    cta_label: "Get Premium",
    cta_action: "checkout",
    monthly_credits: monthlyCredits("premium"),
    features: planFeatures("premium"),
  },
];

const FAQ_ITEMS = [
  {
    q: "Can I cancel anytime?",
    a: "Yes. You can cancel your subscription at any time from the billing page. You'll retain access until the end of your current billing period."
  },
  {
    q: "What happens to my credits at month end?",
    a: "Credits reset monthly with your billing cycle. Unused credits do not roll over, but you'll always start fresh each month."
  },
  {
    q: "Is anything limited besides credits?",
    a: "Recruiter simulation needs Pro or Premium. To keep the service up for everyone, every plan has a daily fair-use limit on AI requests, which resets at midnight Pacific time. If the AI fails to answer, the credits for that request are given back."
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept all major credit and debit cards (Visa, Mastercard, American Express) via Stripe. Your payment details are never stored on our servers."
  },
  {
    q: "Can I upgrade or downgrade mid-cycle?",
    a: "Yes. Upgrades take effect immediately. Downgrades take effect at the start of your next billing cycle."
  },
  {
    q: "Is there a free trial for Pro or Premium?",
    a: "The Free plan is your trial. It gives you genuine access to core features. Upgrade when you're ready for more power."
  },
];

function AnimatedCounter({ value }) {
  const [displayValue, setDisplayValue] = useState(value);
  // Latest value on screen, so a new target animates from wherever we are.
  const shownRef = React.useRef(value);
  const prevValue = React.useRef(value);

  React.useEffect(() => {
    const controls = animate(shownRef.current, value, {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(v) {
        shownRef.current = Math.round(v);
        setDisplayValue(shownRef.current);
      }
    });
    return () => controls.stop();
  }, [value]); 
  
  const direction = displayValue >= prevValue.current ? 1 : -1;
  React.useEffect(() => {
    prevValue.current = displayValue;
  }, [displayValue]);

  return (
    <span style={{ display: "inline-block", position: "relative", overflow: "hidden", minWidth: displayValue > 99 ? "2.5ch" : "1.8ch", verticalAlign: "bottom", lineHeight: 1 }}>
      <AnimatePresence mode="popLayout" custom={direction}>
        <motion.span
          key={displayValue}
          custom={direction}
          initial={(d) => ({ y: d * 30, opacity: 0 })}
          animate={{ y: 0, opacity: 1 }}
          exit={(d) => ({ y: d * -30, opacity: 0 })}
          transition={{ duration: 0.15, type: "tween", ease: "easeOut" }}
          style={{ display: "inline-block" }}
        >
          {displayValue}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Pricing() {
  const [interval, setInterval] = useState("monthly");
  const [loadingPlan, setLoadingPlan] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCTA = async (plan) => {
    if (plan.cta_action === "register") {
      navigate("/register");
      return;
    }
    if (!user) {
      toast("Create an account first to upgrade.", { icon: "🔐" });
      navigate("/register");
      return;
    }
    setLoadingPlan(plan.tier);
    try {
      const data = await createCheckoutSession(plan.tier, interval);
      if (data?.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        toast.error("Billing system is being configured. Please try again soon.");
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoadingPlan(null);
    }
  };

  const getPriceNumber = (plan) => {
    if (plan.price_monthly === 0) return 0;
    return interval === "yearly" ? Math.round(plan.price_yearly / 12) : plan.price_monthly;
  };

  const savingsLabel = (plan) => {
    if (plan.price_monthly === 0) return null;
    const monthly = plan.price_monthly * 12;
    const yearly = plan.price_yearly;
    const saved = monthly - yearly;
    return `Save $${saved}/yr`;
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #070711 0%, #0c0c1a 40%, #0a0a12 100%)",
      paddingTop: "6rem",
      paddingBottom: "6rem",
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ textAlign: "center", padding: "0 1.5rem 4rem" }}
      >
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "0.5rem",
          background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)",
          borderRadius: "999px", padding: "0.35rem 1rem", marginBottom: "1.5rem"
        }}>
          <Sparkles size={14} style={{ color: "#818cf8" }} />
          <span style={{ color: "#818cf8", fontSize: "0.8rem", fontWeight: "600", letterSpacing: "0.05em" }}>
            AI CAREER INTELLIGENCE PLANS
          </span>
        </div>

        <h1 style={{
          fontSize: "clamp(2rem, 5vw, 3.5rem)", fontWeight: "800",
          color: "#fff", letterSpacing: "-0.03em", margin: "0 0 1rem",
          lineHeight: 1.1
        }}>
          Invest in your <span style={{
            background: "linear-gradient(135deg, #818cf8, #a78bfa)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
          }}>career trajectory</span>
        </h1>
        <p style={{ color: "#a1a1aa", fontSize: "1.1rem", maxWidth: "520px", margin: "0 auto 2rem", lineHeight: 1.6 }}>
          From your first resume scan to landing your dream role — NeuraHire grows with you.
        </p>

        {/* Billing Toggle */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "0",
          background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "12px", padding: "4px"
        }}>
          {["monthly", "yearly"].map((int) => (
            <button
              key={int}
              onClick={() => setInterval(int)}
              style={{
                padding: "0.5rem 1.25rem", borderRadius: "9px", border: "none", cursor: "pointer",
                fontSize: "0.9rem", fontWeight: "600", transition: "all 0.2s",
                background: interval === int ? "rgba(99,102,241,0.2)" : "transparent",
                color: interval === int ? "#a5b4fc" : "#71717a",
              }}
            >
              {int === "yearly" ? "Yearly" : "Monthly"}
              {int === "yearly" && (
                <span style={{
                  marginLeft: "0.4rem", fontSize: "0.7rem", background: "rgba(16,185,129,0.15)",
                  color: "#10b981", padding: "1px 5px", borderRadius: "4px", fontWeight: "700"
                }}>2 mo free</span>
              )}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Plan Cards */}
      <div style={{
        display: "flex", gap: "1.5rem", justifyContent: "center",
        alignItems: "stretch", flexWrap: "wrap", padding: "0 1.5rem", maxWidth: "1100px", margin: "0 auto 5rem"
      }}>
        {PLANS.map((plan, idx) => (
          <motion.div
            key={plan.tier}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            style={{
              flex: "1 1 300px", maxWidth: "360px",
              background: plan.badge === "Most Popular"
                ? "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))"
                : "rgba(255,255,255,0.025)",
              border: `1px solid ${plan.badge === "Most Popular" ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.07)"}`,
              borderRadius: "24px",
              padding: "2rem",
              position: "relative",
              display: "flex", flexDirection: "column",
              boxShadow: plan.badge === "Most Popular" ? "0 0 60px rgba(99,102,241,0.1)" : "none",
            }}
          >
            {/* Badge */}
            {plan.badge && (
              <div style={{
                position: "absolute", top: "-13px", left: "50%", transform: "translateX(-50%)",
                background: plan.badge_color, color: "#fff", fontSize: "0.72rem", fontWeight: "800",
                padding: "0.25rem 0.85rem", borderRadius: "999px", letterSpacing: "0.06em",
                textTransform: "uppercase", whiteSpace: "nowrap"
              }}>
                {plan.badge}
              </div>
            )}

            {/* Plan Header */}
            <div style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem", marginBottom: "0.25rem" }}>
                <h2 style={{ color: "#fff", fontSize: "1.4rem", fontWeight: "700", margin: 0 }}>
                  {plan.name}
                </h2>
                {interval === "yearly" && plan.price_monthly > 0 && (
                  <span style={{ color: "#10b981", fontSize: "0.8rem", fontWeight: "600" }}>
                    {savingsLabel(plan)} when billed yearly
                  </span>
                )}
              </div>
              <p style={{ color: "#71717a", fontSize: "0.875rem", margin: 0 }}>{plan.description}</p>
            </div>

            {/* Price */}
            <div style={{ marginBottom: "0.5rem" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
                <div style={{ fontSize: "3rem", fontWeight: "800", color: "#fff", letterSpacing: "-0.03em", display: "inline-block", lineHeight: 1 }}>
                  {plan.price_monthly === 0 ? "Free" : (
                    <>
                      $
                      <AnimatedCounter value={getPriceNumber(plan)} />
                    </>
                  )}
                </div>
                {plan.price_monthly > 0 && (
                  <span style={{ color: "#71717a", fontSize: "0.9rem" }}>/month</span>
                )}
              </div>
              {plan.monthly_credits === -1 ? (
                <div style={{ color: "#a1a1aa", fontSize: "0.8rem", marginTop: "0.5rem" }}>✦ Unlimited AI credits</div>
              ) : (
                <div style={{ color: "#a1a1aa", fontSize: "0.8rem", marginTop: "0.5rem" }}>✦ {plan.monthly_credits} AI credits / month</div>
              )}
            </div>

            {/* CTA */}
            <button
              onClick={() => handleCTA(plan)}
              disabled={loadingPlan === plan.tier}
              style={{
                width: "100%", padding: "0.85rem 1rem", borderRadius: "12px",
                border: plan.tier === "pro" ? "none" : "1px solid rgba(255,255,255,0.12)",
                background: plan.tier === "pro"
                  ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                  : plan.tier === "premium"
                  ? "linear-gradient(135deg, #d97706, #f59e0b)"
                  : "rgba(255,255,255,0.05)",
                color: "#fff", fontSize: "0.95rem", fontWeight: "700",
                cursor: loadingPlan === plan.tier ? "wait" : "pointer",
                margin: "1.5rem 0",
                opacity: loadingPlan === plan.tier ? 0.7 : 1,
                transition: "all 0.2s",
                boxShadow: plan.tier === "pro" ? "0 4px 20px rgba(99,102,241,0.3)" : "none",
              }}
            >
              {loadingPlan === plan.tier ? "Redirecting..." : plan.cta_label}
            </button>

            {/* Features */}
            <ul style={{ listStyle: "none", padding: 0, margin: 0, flex: 1 }}>
              {plan.features.map((f, i) => (
                <li key={i} style={{
                  display: "flex", alignItems: "center", gap: "0.625rem",
                  padding: "0.5rem 0", borderBottom: i < plan.features.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                  opacity: f.included ? 1 : 0.4
                }}>
                  {f.included
                    ? <Check size={14} style={{ color: "#10b981", flexShrink: 0 }} />
                    : <X size={14} style={{ color: "#71717a", flexShrink: 0 }} />
                  }
                  <span style={{ color: f.included ? "#d1d5db" : "#71717a", fontSize: "0.875rem" }}>
                    {f.label}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      {/* What credits buy */}
      <section aria-labelledby="credit-costs-title" style={{ maxWidth: "760px", margin: "0 auto", padding: "0 1.5rem 4rem" }}>
        <h2 id="credit-costs-title" style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", textAlign: "center", marginBottom: "0.5rem", letterSpacing: "-0.02em" }}>
          What credits buy
        </h2>
        <p style={{ color: "#a1a1aa", fontSize: "0.9rem", textAlign: "center", margin: "0 0 1.5rem" }}>
          Credits each action uses when you're signed in. Credits reset each month.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem", color: "#d1d5db" }}>
            <thead>
              <tr>
                <th scope="col" style={{ textAlign: "left", padding: "0.6rem 0.75rem", color: "#a1a1aa", fontWeight: 600 }}>Action</th>
                {PLANS.map((plan) => (
                  <th key={plan.tier} scope="col" style={{ textAlign: "right", padding: "0.6rem 0.75rem", color: "#fff", fontWeight: 600 }}>{plan.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CREDIT_ACTIONS.map((action) => (
                <tr key={action.key} style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <th scope="row" style={{ textAlign: "left", padding: "0.6rem 0.75rem", fontWeight: 400 }}>{action.label}</th>
                  {PLANS.map((plan) => {
                    const gated = action.key === "recruiter_simulation" && plan.tier === "free";
                    const text = gated ? "Not included"
                      : plan.monthly_credits === -1 ? "Included"
                      : creditCost(plan.tier, action.key);
                    return (
                      <td key={plan.tier} style={{ textAlign: "right", padding: "0.6rem 0.75rem", color: gated ? "#71717a" : "#d1d5db", fontVariantNumeric: "tabular-nums" }}>
                        {text}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Trust Strip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        style={{
          display: "flex", justifyContent: "center", gap: "2.5rem", flexWrap: "wrap",
          padding: "0 1.5rem 4rem", color: "#71717a", fontSize: "0.85rem"
        }}
      >
        {[
          { icon: <Shield size={16} />, text: "Stripe-secured payments" },
          { icon: <Zap size={16} />, text: "Cancel anytime" },
          { icon: <Star size={16} />, text: "No hidden fees" },
        ].map((item, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#71717a" }}>
            {item.icon}
            {item.text}
          </div>
        ))}
      </motion.div>

      {/* FAQ */}
      <div style={{ maxWidth: "640px", margin: "0 auto", padding: "0 1.5rem" }}>
        <h2 style={{ color: "#fff", fontSize: "1.75rem", fontWeight: "700", textAlign: "center", marginBottom: "2rem", letterSpacing: "-0.02em" }}>
          Frequently asked questions
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {FAQ_ITEMS.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 * i }}
              style={{
                background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: "14px", overflow: "hidden", cursor: "pointer"
              }}
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
            >
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "1.1rem 1.25rem"
              }}>
                <span style={{ color: "#f4f4f5", fontWeight: "600", fontSize: "0.95rem" }}>{item.q}</span>
                {openFaq === i ? <ChevronUp size={16} style={{ color: "#71717a", flexShrink: 0 }} /> : <ChevronDown size={16} style={{ color: "#71717a", flexShrink: 0 }} />}
              </div>
              {openFaq === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  style={{ padding: "0 1.25rem 1.1rem", color: "#a1a1aa", fontSize: "0.9rem", lineHeight: 1.65 }}
                >
                  {item.a}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
