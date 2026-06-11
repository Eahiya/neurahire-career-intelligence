// =========================================
// src/utils/billingClient.js — Billing API Client
// =========================================

import { API_BASE } from "../config/api";
import { getAuthHeaderOptional } from "./apiClient";

// -----------------------------------------
// 🔧 INTERNAL HELPER
// -----------------------------------------
async function billingFetch(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    let errorMessage = `Request failed with status ${res.status}`;
    try {
      const body = await res.clone().json();
      if (body.detail) {
        errorMessage =
          typeof body.detail === "string"
            ? body.detail
            : Array.isArray(body.detail)
            ? body.detail.map((d) => `${d.loc?.join(".")}: ${d.msg}`).join(", ")
            : errorMessage;
      } else if (body.message) {
        errorMessage = body.message;
      }
    } catch (_) {
      try {
        const text = await res.clone().text();
        if (text) errorMessage = text;
      } catch (__) {
        // ignore
      }
    }
    throw new Error(errorMessage);
  }
  return res.json();
}

// -----------------------------------------
// 📋 FETCH SUBSCRIPTION
// GET /api/billing/subscription
// -----------------------------------------
export async function fetchSubscription() {
  const headers = getAuthHeaderOptional();
  return billingFetch(`${API_BASE}/api/billing/subscription`, { headers });
}

// -----------------------------------------
// 📦 FETCH PLAN CONFIG
// GET /api/billing/plans
// -----------------------------------------
export async function fetchPlanConfig() {
  const headers = getAuthHeaderOptional();
  return billingFetch(`${API_BASE}/api/billing/plans`, { headers });
}

// -----------------------------------------
// 💳 FETCH CREDIT BALANCE
// GET /api/billing/credits
// -----------------------------------------
export async function fetchCreditBalance() {
  const headers = getAuthHeaderOptional();
  return billingFetch(`${API_BASE}/api/billing/credits`, { headers });
}

// -----------------------------------------
// 📊 FETCH USAGE HISTORY
// GET /api/billing/usage?page=N
// -----------------------------------------
export async function fetchUsageHistory(page = 1) {
  const headers = getAuthHeaderOptional();
  return billingFetch(`${API_BASE}/api/billing/usage?page=${page}`, { headers });
}

// -----------------------------------------
// 💰 CREATE CHECKOUT SESSION
// POST /api/billing/checkout
// -----------------------------------------
export async function createCheckoutSession(plan, interval) {
  const headers = getAuthHeaderOptional();
  return billingFetch(`${API_BASE}/api/billing/checkout`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ plan, interval }),
  });
}

// -----------------------------------------
// 🔗 CREATE BILLING PORTAL SESSION
// POST /api/billing/portal
// -----------------------------------------
export async function createBillingPortalSession() {
  const headers = getAuthHeaderOptional();
  return billingFetch(`${API_BASE}/api/billing/portal`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
  });
}

// -----------------------------------------
// ❌ CANCEL SUBSCRIPTION
// POST /api/billing/cancel
// -----------------------------------------
export async function cancelSubscription(reason = null) {
  const headers = getAuthHeaderOptional();
  const body = reason ? JSON.stringify({ reason }) : "{}";
  return billingFetch(`${API_BASE}/api/billing/cancel`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body,
  });
}

// -----------------------------------------
// 🔄 REACTIVATE SUBSCRIPTION
// POST /api/billing/reactivate
// -----------------------------------------
export async function reactivateSubscription() {
  const headers = getAuthHeaderOptional();
  return billingFetch(`${API_BASE}/api/billing/reactivate`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
  });
}
