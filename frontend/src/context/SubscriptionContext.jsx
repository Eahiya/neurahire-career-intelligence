// =========================================
// src/context/SubscriptionContext.jsx
// NeuraHire Subscription & Plan State Management
// =========================================

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { API_BASE } from "../config/api";
import { getAuthHeaderOptional } from "../utils/apiClient";

// -----------------------------------------
// Plan hierarchy for comparison
// -----------------------------------------
const PLAN_HIERARCHY = { free: 0, pro: 1, premium: 2 };

// -----------------------------------------
// Default state for unauthenticated / free users
// -----------------------------------------
const DEFAULT_FREE_STATE = {
  plan: "free",
  credits: 3,
  creditsMax: 3,
  subscriptionStatus: "active",
  expiresAt: null,
  creditsResetAt: null,
  planLimits: {
    features: {
      resume_analysis: true,
      cover_letter: false,
      recruiter_simulation: false,
      smart_match: false,
      career_intelligence: false,
      target_role_optimizer: false,
      export_pdf: false,
      priority_support: false,
    },
    maxAnalysesPerMonth: 3,
    maxCoverLetters: 0,
    historyDays: 7,
  },
  isLoading: false,
  billingEnabled: false,
};

// -----------------------------------------
// Context
// -----------------------------------------
const SubscriptionContext = createContext(null);

// -----------------------------------------
// Provider
// -----------------------------------------
export function SubscriptionProvider({ children }) {
  const [state, setState] = useState({
    ...DEFAULT_FREE_STATE,
    isLoading: true,
  });

  const fetchSubscriptionData = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true }));

    const headers = getAuthHeaderOptional();

    // If no auth token present, set default free state immediately
    if (!headers.Authorization) {
      setState({ ...DEFAULT_FREE_STATE, isLoading: false });
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/billing/subscription`, {
        headers,
      });

      // 401 = not authenticated — fall back silently to free state
      if (res.status === 401) {
        setState({ ...DEFAULT_FREE_STATE, isLoading: false });
        return;
      }

      if (!res.ok) {
        // Non-auth error — still fall back to free state without crashing
        console.warn(
          `[SubscriptionContext] Billing endpoint returned ${res.status}. Falling back to free plan.`
        );
        setState({ ...DEFAULT_FREE_STATE, isLoading: false });
        return;
      }

      const data = await res.json();

      setState({
        plan: data.plan ?? "free",
        credits: data.credits ?? 0,
        creditsMax: data.credits_max ?? 0,
        subscriptionStatus: data.status ?? "active",
        expiresAt: data.expires_at ? new Date(data.expires_at) : null,
        creditsResetAt: data.credits_reset_at
          ? new Date(data.credits_reset_at)
          : null,
        planLimits: data.plan_limits ?? DEFAULT_FREE_STATE.planLimits,
        isLoading: false,
        billingEnabled: data.billing_enabled ?? true,
      });
    } catch (err) {
      // Network error — fall back to free plan gracefully
      console.warn("[SubscriptionContext] Backend unavailable or connection refused. Falling back to free plan.");
      setState({ ...DEFAULT_FREE_STATE, isLoading: false });
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchSubscriptionData();
  }, [fetchSubscriptionData]);

  // Refresh subscription (callable externally)
  const refreshSubscription = useCallback(() => {
    return fetchSubscriptionData();
  }, [fetchSubscriptionData]);

  // Check if user can use a specific feature
  const canUseFeature = useCallback(
    (feature) => {
      const features = state.planLimits?.features ?? {};
      return features[feature] === true;
    },
    [state.planLimits]
  );

  // Check if user is on at least the required plan
  const requiresPlan = useCallback(
    (minPlan) => {
      const userLevel = PLAN_HIERARCHY[state.plan] ?? 0;
      const requiredLevel = PLAN_HIERARCHY[minPlan] ?? 0;
      return userLevel >= requiredLevel;
    },
    [state.plan]
  );

  const value = {
    // State
    plan: state.plan,
    credits: state.credits,
    creditsMax: state.creditsMax,
    subscriptionStatus: state.subscriptionStatus,
    expiresAt: state.expiresAt,
    creditsResetAt: state.creditsResetAt,
    planLimits: state.planLimits,
    isLoading: state.isLoading,
    billingEnabled: state.billingEnabled,

    // Actions
    refreshSubscription,
    canUseFeature,
    requiresPlan,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

// -----------------------------------------
// Hook
// -----------------------------------------
export function useSubscription() {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error(
      "useSubscription must be used within a <SubscriptionProvider>"
    );
  }
  return ctx;
}

export default SubscriptionContext;
