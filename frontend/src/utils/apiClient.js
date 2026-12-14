// =========================================
// src/utils/apiClient.js — ✅ FINAL & FIXED
// =========================================

import { API_BASE } from "../config/api";
import { toast } from "react-hot-toast";

let isRefreshing = false;
let refreshSubscribers = [];

function subscribeTokenRefresh(cb) {
  refreshSubscribers.push(cb);
}

function onRefreshed(newToken) {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
}

const REFRESH_URL = `${API_BASE}/api/auth/refresh`;

function readStoredUser() {
  try {
    const raw = localStorage.getItem("neura_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Exchange the stored refresh token for a new token pair.
 * Returns the new access token, or null if the session can't be renewed.
 */
async function refreshTokens() {
  const user = readStoredUser();
  const refreshToken = user?.refresh_token;
  if (!refreshToken) return null;

  const body = new URLSearchParams();
  body.append("refresh_token", refreshToken);
  const res = await fetch(REFRESH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  if (!res.ok) return null;

  const data = await res.json();
  localStorage.setItem(
    "neura_user",
    JSON.stringify({ ...user, token: data.token, refresh_token: data.refresh_token || refreshToken })
  );
  return data.token;
}

function tokenExpiresSoon(token, skewSeconds = 60) {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { exp } = JSON.parse(atob(part));
    return !exp || exp * 1000 - Date.now() < skewSeconds * 1000;
  } catch {
    return true;
  }
}

/**
 * Return a valid access token, refreshing it first if it is about to expire.
 * Use before opening connections that can't retry on 401 (e.g. WebSockets).
 */
export async function getFreshAccessToken() {
  const token = readStoredUser()?.token;
  if (token && !tokenExpiresSoon(token)) return token;
  try {
    return (await refreshTokens()) || null;
  } catch {
    return null;
  }
}

export async function authFetch(url, options = {}) {
  let res;
  try {
    res = await fetch(url, options);
  } catch (err) {
    console.warn(`[apiClient] Connection refused to ${url}. Is the backend running?`);
    return { 
      ok: false, 
      status: 503, 
      json: async () => ({ detail: "Backend connection failed. Please ensure the server is running." }) 
    };
  }
  if (res.status === 401) {
    if (readStoredUser()?.refresh_token) {
      let newToken = null;
      if (isRefreshing) {
        // Another request is already refreshing: wait for its result.
        newToken = await new Promise((resolve) => subscribeTokenRefresh(resolve));
      } else {
        isRefreshing = true;
        try {
          newToken = await refreshTokens();
        } catch (e) {
          console.error("Token refresh failed:", e);
          newToken = null;
        }
        isRefreshing = false;
        onRefreshed(newToken);
      }

      if (newToken) {
        const headers = { ...(options.headers || {}), Authorization: `Bearer ${newToken}` };
        return fetch(url, { ...options, headers });
      }
    }

    localStorage.removeItem("neura_user");
    toast.error("Session expired. Please log in again.", { id: "session-expired" });
    window.location.href = "/login";
    return res;
  }

  if (res.status === 402) {
    // Out of AI credits: the server says why and what to do.
    const body = await res.clone().json().catch(() => null);
    toast.error(body?.detail?.message || "You've used all your AI credits for this month.", { id: "no-credits" });
  }

  if (res.status === 429) {
    // The daily AI limit sends its own reason; plain rate limits don't.
    const body = await res.clone().json().catch(() => null);
    const reason = typeof body?.detail === "string" && body.detail.includes("AI limit")
      ? body.detail
      : "You're making requests too quickly. Please wait a minute and try again.";
    toast.error(reason, { id: "rate-limited" });
  }

  return res;
}

// -----------------------------------------
// 🔐 AUTH HEADER (SAFE)
// -----------------------------------------
export function getAuthHeaderOptional() {
  try {
    const raw = localStorage.getItem("neura_user");
    if (!raw) return {};

    const user = JSON.parse(raw);
    if (user?.token) {
      return {
        Authorization: `Bearer ${user.token}`,
      };
    }
  } catch (err) {
    console.warn("⚠️ Failed to read auth token:", err);
  }
  return {};
}

// -----------------------------------------
// ⚡ REQUEST CACHING ENGINE (TTL + CONCURRENT DEDUPLICATION)
// -----------------------------------------
const apiCache = new Map();
const inflightPromises = new Map();

async function cachedFetch(url, cacheKey, ttl = 5000) {
  const now = Date.now();
  const cached = apiCache.get(cacheKey);

  // 1. Check if there's valid cached data
  if (cached && now - cached.timestamp < ttl) {
    return cached.data;
  }

  // 2. Check if there's an active in-flight request to deduplicate concurrent requests
  if (inflightPromises.has(cacheKey)) {
    return inflightPromises.get(cacheKey);
  }

  // 3. Make the request and store the promise
  const promise = (async () => {
    try {
      const headers = getAuthHeaderOptional();
      const res = await authFetch(url, { headers });
      if (!res.ok) {
        throw new Error(`Fetch failed for ${url}`);
      }
      const data = await res.json();
      apiCache.set(cacheKey, {
        timestamp: Date.now(),
        data
      });
      return data;
    } finally {
      inflightPromises.delete(cacheKey);
    }
  })();

  inflightPromises.set(cacheKey, promise);
  return promise;
}

export function invalidateApiCache(pattern = null) {
  if (!pattern) {
    apiCache.clear();
  } else {
    for (const key of apiCache.keys()) {
      if (key.includes(pattern)) {
        apiCache.delete(key);
      }
    }
  }
  inflightPromises.clear();
}

// -----------------------------------------
// 🧠 ANALYZE RESUME (GUEST + AUTH)
// -----------------------------------------
export async function analyzeResume(file, jobDescription = "") {
  if (!file) throw new Error("No resume file provided");

  const formData = new FormData();
  formData.append("resume", file);
  formData.append("job_description", jobDescription);

  const res = await authFetch(`${API_BASE}/api/analyze_v2`, {
    method: "POST",
    headers: getAuthHeaderOptional(),
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Resume analysis failed");
  }

  return await res.json();
}

// -----------------------------------------
// 🧠 ANALYZE RAW TEXT (LIVE STUDIO)
// -----------------------------------------
export async function analyzeRawText(text, jobDescription = "") {
  if (!text) throw new Error("No text provided");

  const res = await authFetch(`${API_BASE}/api/analyze-text`, {
    method: "POST",
    headers: {
      ...getAuthHeaderOptional(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      job_description: jobDescription,
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || "Live text analysis failed");
  }

  return await res.json();
}

// -----------------------------------------
// 📊 HISTORY
// -----------------------------------------
export async function fetchHistoryStats() {
  const res = await authFetch(`${API_BASE}/api/history/stats`, {
    headers: getAuthHeaderOptional(),
  });

  if (!res.ok) throw new Error("Unauthorized");
  return await res.json();
}

export async function fetchHistoryTrend() {
  const res = await authFetch(`${API_BASE}/api/history/risk-trend`, {
    headers: getAuthHeaderOptional(),
  });

  if (!res.ok) throw new Error("Unauthorized");
  return await res.json();
}

export async function fetchRecentHistory(limit = 6) {
  const res = await authFetch(`${API_BASE}/api/history?limit=${limit}`, {
    headers: getAuthHeaderOptional(),
  });

  if (!res.ok) throw new Error("Unauthorized");
  return await res.json();
}

// -----------------------------------------
// 🚀 CAREER PROFILE
// -----------------------------------------
export async function fetchCareerProfile() {
  return cachedFetch(`${API_BASE}/api/profile`, 'profile');
}

export async function fetchResumeComparison(prevId = null, currId = null) {
  const headers = getAuthHeaderOptional();
  if (!headers.Authorization) throw new Error("Unauthorized");

  let url = `${API_BASE}/api/profile/resume-comparison`;
  const params = [];
  if (prevId) params.push(`prev_id=${prevId}`);
  if (currId) params.push(`curr_id=${currId}`);
  if (params.length > 0) {
    url += `?${params.join("&")}`;
  }

  const res = await authFetch(url, { headers });
  if (!res.ok) {
    throw new Error("Resume version comparison fetch failed");
  }
  return await res.json();
}

export async function fetchCareerGoals() {
  return cachedFetch(`${API_BASE}/api/profile/goals`, 'goals');
}

export async function createCareerGoal(payload) {
  const headers = getAuthHeaderOptional();
  if (!headers.Authorization) throw new Error("Unauthorized");

  const res = await authFetch(`${API_BASE}/api/profile/goals`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error("Failed to create career goal");
  }
  
  // Invalidate goals and insights alerts to fetch fresh milestones
  invalidateApiCache('goals');
  invalidateApiCache('insights');
  invalidateApiCache('missions');
  invalidateApiCache('streak');
  invalidateApiCache('achievements');
  invalidateApiCache('daily-brief');
  
  return await res.json();
}

export async function fetchCareerInsights() {
  return cachedFetch(`${API_BASE}/api/profile/insights`, 'insights');
}

export async function markCareerInsightRead(insightId) {
  const headers = getAuthHeaderOptional();
  if (!headers.Authorization) throw new Error("Unauthorized");

  const res = await authFetch(`${API_BASE}/api/profile/insights/${insightId}/read`, {
    method: "PATCH",
    headers
  });
  if (!res.ok) {
    throw new Error("Failed to mark career insight as read");
  }
  
  invalidateApiCache('insights');
  
  return await res.json();
}

export async function fetchMarketIntelligence() {
  return cachedFetch(`${API_BASE}/api/profile/market-intelligence`, 'market-intel');
}

export async function fetchWeeklyMissions() {
  return cachedFetch(`${API_BASE}/api/profile/missions`, 'missions');
}

export async function markMissionComplete(missionId) {
  const headers = getAuthHeaderOptional();
  if (!headers.Authorization) throw new Error("Unauthorized");

  const res = await authFetch(`${API_BASE}/api/profile/missions/${missionId}/complete`, {
    method: "PATCH",
    headers
  });
  if (!res.ok) {
    throw new Error("Failed to complete mission");
  }
  
  // Invalidate cache for dependent data so fresh values are populated immediately
  invalidateApiCache('missions');
  invalidateApiCache('insights');
  invalidateApiCache('adaptive-signals');
  invalidateApiCache('achievements');
  invalidateApiCache('profile');
  invalidateApiCache('streak');
  invalidateApiCache('daily-brief');
  
  return await res.json();
}

export async function fetchDailyBrief() {
  const localTime = encodeURIComponent(new Date().toISOString());
  return cachedFetch(`${API_BASE}/api/profile/daily-brief?local_time=${localTime}`, 'daily-brief');
}

export async function fetchAdaptiveSignals() {
  return cachedFetch(`${API_BASE}/api/profile/adaptive-signals`, 'adaptive-signals');
}

export async function fetchAchievements() {
  return cachedFetch(`${API_BASE}/api/profile/achievements`, 'achievements');
}

export async function fetchCareerStreak() {
  return cachedFetch(`${API_BASE}/api/profile/streak`, 'streak');
}

export async function fetchInterviewReports() {
  const res = await authFetch(`${API_BASE}/api/interview/reports`, {
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchInterviewReportDetail(reportId) {
  const res = await authFetch(`${API_BASE}/api/interview/reports/${reportId}`, {
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchDsaProfile() {
  const res = await authFetch(`${API_BASE}/api/dsa/profile`, {
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function fetchDsaChecklist() {
  const res = await authFetch(`${API_BASE}/api/dsa/checklist`, {
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function syncDsaChecklist(solved) {
  const res = await authFetch(`${API_BASE}/api/dsa/sync-checklist`, {
    method: "POST",
    headers: { ...getAuthHeaderOptional(), "Content-Type": "application/json" },
    body: JSON.stringify({ solved }),
  });
  if (!res.ok) return null;
  return res.json();
}

// -----------------------------------------
// CONNECTED ACCOUNTS (GitHub / LeetCode)
// -----------------------------------------
export async function fetchConnectedAccounts() {
  const res = await authFetch(`${API_BASE}/api/profile/connected-accounts`, {
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function connectAccounts(payload) {
  const res = await authFetch(`${API_BASE}/api/profile/connect-accounts`, {
    method: "POST",
    headers: { ...getAuthHeaderOptional(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to connect account");
  }
  return res.json();
}

// -----------------------------------------
// CAREER INTELLIGENCE: SMART MATCH PREVIEW
// -----------------------------------------
export async function fetchSmartMatch(analysisId) {
  if (!analysisId) return null;

  try {
    const headers = getAuthHeaderOptional();
    if (!headers.Authorization) return null;

    const res = await fetch(`${API_BASE}/api/internal/intelligence/smart-match-preview/${analysisId}`, {
      headers,
    });

    if (!res.ok) return { status: "unavailable" };
    return await res.json();
  } catch (err) {
    console.warn("Smart Match unavailable:", err);
    return { status: "unavailable" };
  }
}

export async function clearHistory() {
  const res = await authFetch(`${API_BASE}/api/history/clear`, {
    method: "DELETE",
    headers: getAuthHeaderOptional(),
  });

  if (!res.ok) throw new Error("Unauthorized");
  return await res.json();
}

export async function saveOpportunity(payload) {
  console.log("SENDING PAYLOAD", payload);
  
  // Phase 3 & 4: Robust payload mapper with safe defaults
  const mappedPayload = {
    opportunity_id: payload.opportunity_id || payload.id || `opp_gen_${Date.now()}`,
    title: payload.title || "Unknown",
    company: payload.company || "Unknown",
    match_score: typeof payload.match_score === "number" 
      ? payload.match_score 
      : (typeof payload.fit_score === "number" ? payload.fit_score : 0),
    type: payload.type || payload.source || "Internal",
    difficulty: payload.difficulty || "Medium",
    missing_skills: Array.isArray(payload.missing_skills) ? payload.missing_skills : [],
    reason: payload.reason || "Matched standard pathway requirements.",
    notes: payload.notes || "Direct match recommendation.",
    job_url: payload.apply_url || payload.job_url || "",
    job_description: payload.job_description || ""
  };

  console.log("MAPPED PAYLOAD SENT TO BACKEND", mappedPayload);

  const res = await authFetch(`${API_BASE}/api/opportunities/save`, {
    method: "POST",
    headers: {
      ...getAuthHeaderOptional(),
      "Content-Type": "application/json"
    },
    body: JSON.stringify(mappedPayload)
  });
  
  if (!res.ok) {
    const text = await res.text();
    let errorMessage = "Failed to save opportunity";
    
    // Phase 5: Structured error parsing, prevent raw validation JSON inside card
    try {
      const parsed = JSON.parse(text);
      if (parsed.detail) {
        if (Array.isArray(parsed.detail)) {
          errorMessage = parsed.detail.map(d => `${d.loc.join('.')}: ${d.msg}`).join(', ');
        } else if (typeof parsed.detail === "string") {
          errorMessage = parsed.detail;
        }
      }
    } catch (e) {
      if (text) errorMessage = text;
    }
    
    throw new Error(errorMessage);
  }
  return await res.json();
}

export async function changeOpportunityStatus(opportunity_id, status, notes = null) {
  const res = await authFetch(`${API_BASE}/api/opportunities/status`, {
    method: "PATCH",
    headers: {
      ...getAuthHeaderOptional(),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ opportunity_id, status, notes })
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to update opportunity status");
  }
  return await res.json();
}

export async function fetchTrackedOpportunities() {
  return cachedFetch(`${API_BASE}/api/opportunities/tracker`, 'tracked_opportunities');
}

export async function fetchOpportunitiesFeedback() {
  return cachedFetch(`${API_BASE}/api/opportunities/feedback`, 'opportunities_feedback');
}

export async function fetchOpportunitiesFollowups() {
  return cachedFetch(`${API_BASE}/api/opportunities/followups`, 'opportunities_followups');
}

export async function fetchOpportunities(opts = {}) {
  const { query, location, remote } = opts;
  const params = new URLSearchParams();
  if (query) params.set('query', query);
  if (location) params.set('location', location);
  if (remote) params.set('remote', 'true');
  const qs = params.toString();
  const url = `${API_BASE}/api/opportunities${qs ? `?${qs}` : ''}`;
  // Param-aware cache key so live searches don't collide with the default feed.
  const cacheKey = qs ? `opportunities_${qs}` : 'opportunities';
  return cachedFetch(url, cacheKey);
}

// -----------------------------------------
// 🎯 SKILL-GAP HEATMAP → LEARNING PATH
// -----------------------------------------
export async function fetchSkillGap(role = null) {
  const url = role
    ? `${API_BASE}/api/skill-gap?role=${encodeURIComponent(role)}`
    : `${API_BASE}/api/skill-gap`;
  return cachedFetch(url, `skill_gap_${role || 'default'}`, 15000);
}

export async function searchTargetRoles(q = "") {
  const res = await authFetch(`${API_BASE}/api/skill-gap/roles?q=${encodeURIComponent(q)}`, {
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) return { roles: [] };
  return await res.json();
}

export async function fetchLearningResources(skill, role) {
  const params = new URLSearchParams({ skill });
  if (role) params.set("role", role);
  const res = await authFetch(`${API_BASE}/api/skill-gap/learning-resources?${params}`, {
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function generateNetworkingMessage(payload) {
  const res = await authFetch(`${API_BASE}/api/communications/generate`, {
    method: "POST",
    headers: { ...getAuthHeaderOptional(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  return res.json();
}

// -----------------------------------------
// 🗂️ APPLICATION PIPELINE (KANBAN) + AUTO-TAILORING
// -----------------------------------------
export async function fetchPipelineBoard() {
  return cachedFetch(`${API_BASE}/api/pipeline/board`, 'pipeline_board', 3000);
}

export async function fetchPipelineResumeStatus() {
  return cachedFetch(`${API_BASE}/api/pipeline/resume-status`, 'pipeline_resume_status', 10000);
}

export async function createPipelineCard(payload) {
  const res = await authFetch(`${API_BASE}/api/pipeline/card`, {
    method: "POST",
    headers: { ...getAuthHeaderOptional(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error((await res.text()) || "Failed to create card");
  invalidateApiCache('pipeline_board');
  return await res.json();
}

export async function updatePipelineCard(opportunityId, payload) {
  const res = await authFetch(`${API_BASE}/api/pipeline/card/${encodeURIComponent(opportunityId)}`, {
    method: "PATCH",
    headers: { ...getAuthHeaderOptional(), "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error((await res.text()) || "Failed to update card");
  invalidateApiCache('pipeline_board');
  return await res.json();
}

export async function deletePipelineCard(opportunityId) {
  const res = await authFetch(`${API_BASE}/api/pipeline/card/${encodeURIComponent(opportunityId)}`, {
    method: "DELETE",
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) throw new Error((await res.text()) || "Failed to delete card");
  invalidateApiCache('pipeline_board');
  return await res.json();
}

export async function tailorPipelineCard(opportunityId) {
  const res = await authFetch(`${API_BASE}/api/pipeline/card/${encodeURIComponent(opportunityId)}/tailor`, {
    method: "POST",
    headers: getAuthHeaderOptional(),
  });
  if (!res.ok) {
    let detail = "TAILOR_FAILED";
    try { detail = (await res.json()).detail || detail; } catch (e) {}
    throw new Error(detail);
  }
  invalidateApiCache('pipeline_board');
  return await res.json();
}

export async function fetchReport(analysisId) {
  const res = await authFetch(`${API_BASE}/api/history/${analysisId}`, {
    headers: getAuthHeaderOptional(),
  });

  if (!res.ok) {
    throw new Error("Report not found or unauthorized");
  }

  return await res.json();
}

export async function fetchCommunications() {
  return cachedFetch(`${API_BASE}/api/communications`, 'communications');
}

export async function saveCommunication(payload) {
  const res = await authFetch(`${API_BASE}/api/communications`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaderOptional()
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to save draft");
  }
  return res.json();
}

export async function updateCommunication(draftId, payload) {
  const res = await authFetch(`${API_BASE}/api/communications/${draftId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaderOptional()
    },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to update draft");
  }
  return res.json();
}

export async function deleteCommunication(draftId) {
  const res = await authFetch(`${API_BASE}/api/communications/${draftId}`, {
    method: "DELETE",
    headers: getAuthHeaderOptional()
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to delete draft");
  }
  return res.json();
}

export async function updateProfilePicture(profilePictureUrl) {
  const res = await authFetch(`${API_BASE}/api/profile/picture`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaderOptional()
    },
    body: JSON.stringify({ profile_picture_url: profilePictureUrl })
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to update profile picture");
  }
  return res.json();
}

export async function deleteProfilePicture() {
  const res = await authFetch(`${API_BASE}/api/profile/picture`, {
    method: "DELETE",
    headers: getAuthHeaderOptional()
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to delete profile picture");
  }
  return res.json();
}

// -----------------------------------------
// 🎯 ROLE OPTIMIZER
// -----------------------------------------
// `profile` (optional) is what the resume analysis found: { detected_role,
// matched_skills, missing_skills }. With it the guide is tailored to the resume.
export async function optimizeForRole(role, profile = null) {
  if (!role || typeof role !== 'string' || !role.trim()) {
    throw new Error("Role must be a non-empty string");
  }

  const res = await authFetch(`${API_BASE}/api/optimize-role`, {
    method: "POST",
    headers: {
      ...getAuthHeaderOptional(),
      "Content-Type": "application/json"
    },
    body: JSON.stringify(profile ? { role: role.trim(), profile } : { role: role.trim() })
  });

  if (!res.ok) {
    const text = await res.text();
    let errorMessage = "Failed to optimize for role";
    
    try {
      const parsed = JSON.parse(text);
      if (typeof parsed.detail === "string") {
        errorMessage = parsed.detail;
      } else if (parsed.detail?.message) {
        errorMessage = parsed.detail.message;
      }
    } catch (e) {
      if (text) errorMessage = text;
    }
    
    throw new Error(errorMessage);
  }

  return await res.json();
}

// -----------------------------------------
// ?? RECRUITER SIMULATION
// -----------------------------------------
export async function fetchRecruiterSimulation(payload) {
  const headers = getAuthHeaderOptional();
  const res = await fetch(API_BASE + '/api/career-intelligence/recruiter-simulation', {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) throw new Error('Failed to run recruiter simulation');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let result = null;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const chunkStr = decoder.decode(value);
    const lines = chunkStr.split('\n');
    for (let line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const data = JSON.parse(line.slice(6));
          if (data.result) result = data.result;
        } catch (e) {}
      }
    }
  }
  return { result };
}

// Deletes the signed-in user's account and every record stored for them.
// The password is asked again on the server.
export async function deleteAccount(password) {
  const form = new FormData();
  form.append("password", password);
  const res = await authFetch(`${API_BASE}/api/auth/account/delete`, {
    method: "POST",
    headers: { ...getAuthHeaderOptional() },
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Could not delete your account. Please try again.");
  }
  invalidateApiCache();
  return res.json();
}
