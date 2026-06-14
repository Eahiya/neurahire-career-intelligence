// =========================================
// src/utils/apiEngineV2.js — AUTH ONLY
// =========================================

import { API_BASE } from "../config/api";

// -----------------------------------------
function buildFormData(data) {
  const form = new FormData();
  Object.entries(data).forEach(([k, v]) => form.append(k, v));
  return form;
}

// -----------------------------------------
// 🔐 REGISTER
// -----------------------------------------
export async function signup(name, email, password) {
  try {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      body: buildFormData({ name, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      // Return error object so AuthContext can display the real message
      return { error: data.detail || "Signup failed" };
    }

    return data;
  } catch (err) {
    console.error("Network error during signup:", err);
    return { error: "Unable to connect to the server. Please try again." };
  }
}

// -----------------------------------------
// 🔑 LOGIN
// -----------------------------------------
export async function login(email, password) {
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      body: buildFormData({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      // Return error object so AuthContext can display the real message
      return { error: data.detail || "Login failed" };
    }

    return data;
  } catch (err) {
    console.error("Network error during login:", err);
    return { error: "Unable to connect to the server. Please try again." };
  }
}

// -----------------------------------------
// 🔒 PASSWORD RECOVERY
// -----------------------------------------
export async function forgotPassword(email) {
  try {
    const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
      method: "POST",
      body: buildFormData({ email }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.detail || "Failed to process request." };
    }
    return data;
  } catch (err) {
    console.error("Network error during forgot password:", err);
    return { error: "Unable to connect to the server. Please try again." };
  }
}

export async function resetPassword(token, password) {
  try {
    const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
      method: "POST",
      body: buildFormData({ token, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.detail || "Failed to reset password." };
    }
    return data;
  } catch (err) {
    console.error("Network error during reset password:", err);
    return { error: "Unable to connect to the server. Please try again." };
  }
}

// -----------------------------------------
// 🧹 LOGOUT
// -----------------------------------------
export function logout() {
  localStorage.removeItem("neura_user");
}

// -----------------------------------------
// 🧩 SESSION
// -----------------------------------------
export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("neura_user"));
  } catch {
    return null;
  }
}
