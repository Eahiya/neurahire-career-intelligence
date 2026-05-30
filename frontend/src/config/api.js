// =========================================
// src/config/api.js — ✅ FIXED & SAFE
// Single Source of Truth for API Base
// =========================================

const ENV_BASE = import.meta.env.VITE_API_BASE_URL;

export const API_BASE = ENV_BASE && ENV_BASE.trim().length > 0
  ? ENV_BASE
  : "http://127.0.0.1:8000";

if (!ENV_BASE) {
  console.warn(
    "⚠️ VITE_API_BASE_URL not set. Falling back to http://127.0.0.1:8000"
  );
}
