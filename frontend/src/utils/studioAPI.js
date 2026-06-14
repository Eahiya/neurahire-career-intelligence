// =========================================
// src/utils/studioAPI.js
// ResumeStudio — Streaming AI API Client
// =========================================

import { API_BASE } from '../config/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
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
    headers: getHeaders(),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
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
      try {
        const data = JSON.parse(part.slice(6));
        if (data.chunk && onChunk) onChunk(data.chunk);
        if (data.done) {
          if (onDone) onDone(data.result ?? null);
          return;
        }
        if (data.error) throw new Error(data.error);
      } catch (e) {
        // Ignore JSON parse errors on partial chunks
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
    headers: getHeaders(),
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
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

  const token = localStorage.getItem('token');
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

/** Generate a unique ID for resume entries. */
export const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
