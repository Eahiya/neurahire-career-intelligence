// =========================================
// src/utils/studioAPI.js
// ResumeStudio — Streaming AI API Client
// =========================================

import { API_BASE } from '../config/api';
import { apiErrorMessage } from "./apiError";
import { getFreshAccessToken } from './apiClient';

/** A valid access token (refreshed first if it is about to expire). */
const getToken = () => getFreshAccessToken();

const getHeaders = async () => {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

/**
 * Streams SSE from a POST endpoint.
 * Handles `data.chunk` for incremental text and `data.done` for completion.
 */
export async function streamPost(path, body, onChunk, onDone) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(await apiErrorMessage(response, `API error: ${response.status}`));
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() ?? '';

    for (const part of parts) {
      if (!part.startsWith('data: ')) continue;
      let data;
      try {
        data = JSON.parse(part.slice(6));
      } catch {
        continue; // partial chunk
      }
      // The server reports AI failures in-stream; surface them to the caller.
      if (data.error) throw new Error(data.error);
      if (data.chunk && onChunk) onChunk(data.chunk);
      if (data.done) {
        if (onDone) onDone(data.result ?? null);
        return;
      }
    }
  }

  // Failsafe: If stream ends without formal 'done' packet
  if (onDone) onDone(null);
}

/** Non-streaming POST, returns JSON response. */
export async function apiPost(path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: await getHeaders(),
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(await apiErrorMessage(response, `API error: ${response.status}`));
  return response.json();
}

/** Rewrite a single bullet with streaming AI. */
export const rewriteBulletStream = (bullet, role, tone, onChunk, onDone) =>
  streamPost('/api/resume/rewrite-bullet', { bullet, role, tone }, onChunk, onDone);

/** Enhance an achievement (non-streaming, returns { enhanced: string }). */
export const enhanceAchievement = (bullet, role) =>
  apiPost('/api/resume/enhance-achievement', { bullet, role });

/** Generate full AI resume content with streaming. */
export const generateResumeStream = (data, onChunk, onDone) =>
  streamPost('/api/resume/ai-stream', data, onChunk, onDone);

/** Rewrite content in a new tone with streaming. */
export const rewriteToneStream = (content, targetTone, role, onChunk, onDone) =>
  streamPost('/api/resume/rewrite-tone', { content, target_tone: targetTone, role }, onChunk, onDone);

/** Analyze resume text for ATS scoring — uses public studio endpoint (no auth required). */
export const analyzeResumeText = async (text, role) => {
  try {
    return await apiPost('/api/analyze-text-studio', { text, job_description: role || '' });
  } catch {
    return null;
  }
};

/** Generate streaming recruiter POV via the tone-rewrite endpoint. */
export const generateRecruiterPOVStream = (name, role, summary, skills, onChunk, onDone) =>
  streamPost(
    '/api/resume/rewrite-tone',
    {
      content: `Candidate: ${name || 'Unknown'}\nTarget Role: ${role || 'General'}\nSummary: ${summary || 'N/A'}\nSkills: ${(skills || []).slice(0, 8).join(', ')}\n\nAs a senior technical recruiter with 15 years of experience, write a candid 3-sentence evaluation. Mention one concrete strength, one specific gap, and one actionable recommendation. Be direct and specific.`,
      target_tone: 'professional',
      role: role || 'general professional',
    },
    onChunk,
    onDone
  );

/** Fetch LLM-powered recruiter critique. */
export const fetchRecruiterCritique = async (resumeData) => {
  try {
    return await apiPost('/api/internal/intelligence/recruiter-critique', resumeData);
  } catch (err) {
    console.error("Failed to fetch recruiter critique:", err);
    return null;
  }
};

/** Upload PDF and import into Studio state */
export const importResumeFromPDF = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const token = await getToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}/api/internal/intelligence/studio/import-resume`, {
    method: 'POST',
    headers,
    body: formData
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return response.json();
};

// =========================================
// Serialization — turn the structured Studio
// resume model into plain text for scoring /
// cover-letter / JD-matching backends.
// =========================================
export function serializeResume(resumeData) {
  if (!resumeData) return '';
  const d = resumeData;
  const out = [];
  const c = d.contact || {};
  if (c.name) out.push(c.name);
  if (c.title || c.tagline) out.push(c.title || c.tagline);
  const line = [c.email, c.phone, c.location, c.linkedin, c.website].filter(Boolean).join(' | ');
  if (line) out.push(line);

  if (d.summary) out.push('\nSUMMARY\n' + d.summary);

  if (Array.isArray(d.experience) && d.experience.length) {
    out.push('\nEXPERIENCE');
    d.experience.forEach((e) => {
      out.push([e.title, e.company, e.duration].filter(Boolean).join(' — '));
      (e.bullets || []).forEach((b) => {
        const t = typeof b === 'string' ? b : (b?.text || '');
        if (t && !t.startsWith('[HIDDEN]')) out.push('• ' + t);
      });
    });
  }

  if (Array.isArray(d.skills) && d.skills.length) {
    out.push('\nSKILLS');
    d.skills.forEach((s) => {
      if (typeof s === 'string') { out.push(s); return; }
      const items = s.items || '';
      out.push([s.category, items].filter(Boolean).join(': '));
    });
  }

  if (Array.isArray(d.education) && d.education.length) {
    out.push('\nEDUCATION');
    d.education.forEach((e) => out.push([e.degree, e.institution, e.year].filter(Boolean).join(' — ')));
  }

  if (Array.isArray(d.projects) && d.projects.length) {
    out.push('\nPROJECTS');
    d.projects.forEach((p) => {
      out.push([p.name, p.tech].filter(Boolean).join(' — '));
      (p.bullets || []).forEach((b) => { if (b) out.push('• ' + b); });
    });
  }

  if (Array.isArray(d.certifications) && d.certifications.length) {
    out.push('\nCERTIFICATIONS');
    d.certifications.forEach((c2) => out.push([c2.name, c2.issuer, c2.year].filter(Boolean).join(' — ')));
  }

  return out.join('\n').trim();
}

/**
 * Score the current resume via the public studio ATS endpoint.
 * Hard-timeouts so a slow model never leaves the UI stuck "scoring…".
 * Returns { ats_score, final_score, matched_skills, missing_skills, missing_keywords } or null.
 */
export const scoreResume = async (resumeData, jobDescription = '', { timeoutMs = 30000 } = {}) => {
  const text = serializeResume(resumeData);
  if (!text || text.length < 40) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}/api/analyze-text-studio`, {
      method: 'POST',
      headers: await getHeaders(),
      body: JSON.stringify({ text, job_description: jobDescription || '' }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const json = await res.json();
    const data = json?.data || null;
    if (!data) return null;
    return {
      ats_score: Math.round(data.ats_score ?? data.final_score ?? 0),
      final_score: Math.round(data.final_score ?? data.ats_score ?? 0),
      matched_skills: data.matched_skills || [],
      missing_skills: data.missing_skills || [],
      missing_keywords: data.missing_keywords || data.missing_skills || [],
      readability_score: data.readability_score ?? null,
    };
  } catch (e) {
    return null; // aborted/timeout/network — caller keeps the previous score
  } finally {
    clearTimeout(timer);
  }
};

// =========================================
// Cover letter — real backend (was a client-side mock).
// =========================================
/** Generate a full cover letter. Backend expects multipart form fields. */
export const generateCoverLetter = async (resumeText, role, company, tone = 'Professional') => {
  const form = new FormData();
  form.append('resume_text', resumeText || '');
  form.append('role', role || '');
  form.append('company', company || '');
  form.append('tone', tone);

  const token = await getToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}/api/cover-letter`, { method: 'POST', headers, body: form });
  if (!res.ok) throw new Error(await apiErrorMessage(res, `API error: ${res.status}`));
  const json = await res.json();
  return json.cover_letter || '';
};

/** Rewrite a selected passage of the cover letter (streaming). */
export const rewriteCoverLetterSelection = (text, instruction, role, company, onChunk, onDone) =>
  streamPost('/api/cover-letter/rewrite', { text, instruction, role, company }, onChunk, onDone);

/** Generate a unique ID for resume entries. */
export const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
