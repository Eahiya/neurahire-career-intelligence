// =========================================
// src/components/resumeStudio/AIInsightsPanel.jsx
// Right AI Panel — ATS Score, Suggestions, Recruiter POV
// =========================================

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Brain, Zap, Target, TrendingUp, AlertTriangle,
  CheckCircle, Info, Sparkles, RefreshCw, ChevronRight
} from 'lucide-react';
import ATSScoreGauge from './ATSScoreGauge';
import { analyzeResumeText, generateRecruiterPOVStream } from '../../utils/studioAPI';

function compileResumeText(data) {
  const parts = [
    data.contact?.name,
    data.summary,
    ...(data.skills || []),
    ...(data.experience || []).flatMap(e => [e.title, e.company, ...(e.bullets || [])]),
    ...(data.education || []).map(e => `${e.degree} ${e.institution}`),
    ...(data.projects || []).flatMap(p => [p.name, ...(p.bullets || [])]),
    ...(data.certifications || []).map(c => c.name),
  ].filter(Boolean);
  return parts.join(' ');
}

// ─── Sub-score Bar ────────────────────────────────────
function ScoreBar({ label, value, max = 100 }) {
  const pct = Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  const color = pct >= 80 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div className="score-bar-row">
      <div className="score-bar-label">{label}</div>
      <div className="score-bar-track">
        <div className="score-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="score-bar-value" style={{ color }}>{pct}</div>
    </div>
  );
}

// ─── Suggestion Card ─────────────────────────────────
function SuggestionCard({ type, title, description }) {
  const icons = {
    warning: <AlertTriangle size={14} className="suggestion-icon suggestion-icon--warn" />,
    tip: <Zap size={14} className="suggestion-icon suggestion-icon--tip" />,
    success: <CheckCircle size={14} className="suggestion-icon suggestion-icon--success" />,
    info: <Info size={14} className="suggestion-icon suggestion-icon--info" />,
  };
  return (
    <div className={`suggestion-card suggestion-card--${type}`}>
      {icons[type] || icons.info}
      <div>
        <div className="suggestion-title">{title}</div>
        {description && <div className="suggestion-desc">{description}</div>}
      </div>
    </div>
  );
}

// ─── Main Panel ───────────────────────────────────────
export default function AIInsightsPanel({ resumeData, isGenerating }) {
  const [atsData, setAtsData] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [recruiterPOV, setRecruiterPOV] = useState('');
  const [loadingPOV, setLoadingPOV] = useState(false);
  const [activeTab, setActiveTab] = useState('ats'); // 'ats' | 'recruiter' | 'suggestions'
  const debounceRef = useRef(null);

  // ─── Debounced Live ATS Analysis ─────────────────
  const runAnalysis = useCallback(async (data) => {
    const text = compileResumeText(data);
    if (text.length < 80) return;
    setAnalyzing(true);
    try {
      const result = await analyzeResumeText(text, data.targetRole || '');
      if (result) {
        // /analyze-text returns { data: { ats_score, readability_score, final_score, ... } }
        setAtsData(result.data || result);
      }
    } catch (err) {
      console.warn('ATS analysis error:', err);
    } finally {
      setAnalyzing(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runAnalysis(resumeData), 1800);
    return () => clearTimeout(debounceRef.current);
  }, [resumeData, runAnalysis]);

  // ─── Recruiter POV Generation ─────────────────────
  const generateRecruiterPOV = async () => {
    setLoadingPOV(true);
    setRecruiterPOV('');
    try {
      await generateRecruiterPOVStream(
        resumeData.contact?.name,
        resumeData.targetRole,
        resumeData.summary,
        resumeData.skills,
        (chunk) => setRecruiterPOV(prev => prev + chunk),
        () => setLoadingPOV(false)
      );
    } catch {
      setLoadingPOV(false);
    }
  };

  // ─── Build suggestion cards from ATS data ────────
  const buildSuggestions = () => {
    if (!atsData) return [];
    const suggestions = [];
    const score = atsData.ats_score || atsData.final_score || 0;

    if (score < 60) {
      suggestions.push({ type: 'warning', title: 'Low ATS match', description: 'Your resume needs more role-specific keywords.' });
    } else if (score >= 80) {
      suggestions.push({ type: 'success', title: 'Strong ATS alignment', description: 'Your keywords align well with the target role.' });
    }

    if (atsData.readability_score < 70) {
      suggestions.push({ type: 'tip', title: 'Improve readability', description: 'Use shorter sentences and clearer structure.' });
    }

    if ((resumeData.skills || []).length < 5) {
      suggestions.push({ type: 'warning', title: 'Add more skills', description: 'Recruiters expect 6-12 skills for most roles.' });
    }

    const bulletCount = (resumeData.experience || []).reduce((n, e) => n + (e.bullets?.length || 0), 0);
    if (bulletCount < 4) {
      suggestions.push({ type: 'tip', title: 'Add more experience bullets', description: 'Each role should have 3-5 quantified bullets.' });
    }

    const text = compileResumeText(resumeData);
    if (!text.match(/\d+%|\$\d+|\d+x|\d+ (users|customers|clients)/i)) {
      suggestions.push({ type: 'tip', title: 'Add metrics', description: 'Quantify impact with numbers, percentages, or revenue.' });
    }

    if (!resumeData.summary || resumeData.summary.length < 100) {
      suggestions.push({ type: 'warning', title: 'Expand your summary', description: 'A strong 3-4 sentence summary dramatically improves ATS scoring.' });
    }

    return suggestions;
  };

  const suggestions = buildSuggestions();
  const atsScore = atsData?.ats_score ?? atsData?.final_score ?? null;

  return (
    <aside className="ai-insights-panel">
      {/* Panel Header */}
      <div className="ai-panel-header">
        <div className="ai-panel-title">
          <Brain size={16} className="ai-panel-icon" />
          <span>AI Intelligence</span>
        </div>
        {analyzing && (
          <div className="ai-analyzing-badge">
            <span className="ai-pulse" />
            <span>Analyzing...</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="ai-panel-tabs">
        {['ats', 'recruiter', 'suggestions'].map(tab => (
          <button
            key={tab}
            className={`ai-tab ${activeTab === tab ? 'ai-tab--active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'ats' ? 'ATS' : tab === 'recruiter' ? 'Recruiter POV' : 'Suggestions'}
            {tab === 'suggestions' && suggestions.length > 0 && (
              <span className="ai-tab-badge">{suggestions.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ─── ATS Tab ─── */}
      {activeTab === 'ats' && (
        <div className="ai-tab-content">
          <div className="ats-gauge-section">
            <ATSScoreGauge score={atsScore ?? 0} size={140} label="ATS Score" />
          </div>

          {atsData && (
            <>
              <div className="sub-scores-section">
                <div className="sub-scores-title">Score Breakdown</div>
                <ScoreBar label="Readability" value={atsData.readability_score ?? 0} />
                <ScoreBar label="Keywords" value={atsData.ats_score ?? 0} />
                <ScoreBar label="Overall" value={atsData.final_score ?? 0} />
              </div>

              {atsData.top_skills_found?.length > 0 && (
                <div className="keyword-section">
                  <div className="keyword-section-title">
                    <CheckCircle size={13} className="kw-icon kw-icon--found" />
                    Keywords Found
                  </div>
                  <div className="keyword-chips">
                    {atsData.top_skills_found.slice(0, 8).map(kw => (
                      <span key={kw} className="keyword-chip keyword-chip--found">{kw}</span>
                    ))}
                  </div>
                </div>
              )}

              {atsData.missing_skills?.length > 0 && (
                <div className="keyword-section">
                  <div className="keyword-section-title">
                    <AlertTriangle size={13} className="kw-icon kw-icon--missing" />
                    Missing Keywords
                  </div>
                  <div className="keyword-chips">
                    {atsData.missing_skills.slice(0, 8).map(kw => (
                      <span key={kw} className="keyword-chip keyword-chip--missing">{kw}</span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {!atsData && !analyzing && (
            <div className="ai-empty-state premium-empty-state">
              <div className="ai-empty-state-content">
                <Target size={32} className="ai-empty-icon premium-icon" />
                <h4>Optimize for the ATS</h4>
                <p>Paste your current resume into the canvas, and enter your target job title.</p>
                <div className="premium-empty-steps">
                  <span>1. Set Target Role</span>
                  <span>2. Add Experience</span>
                  <span>3. Get Live Score</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Recruiter POV Tab ─── */}
      {activeTab === 'recruiter' && (
        <div className="ai-tab-content">
          <div className="recruiter-pov-section">
            <p className="recruiter-pov-desc">
              Get a candid AI-generated recruiter perspective on your profile.
            </p>
            <button
              className={`rs-btn rs-btn--primary recruiter-pov-btn ${loadingPOV ? 'rs-btn--loading' : ''}`}
              onClick={generateRecruiterPOV}
              disabled={loadingPOV}
              style={{ width: '100%', marginBottom: '1.25rem' }}
            >
              {loadingPOV ? (
                <><div className="rs-thinking"><span></span><span></span><span></span></div> Generating...</>
              ) : (
                <><Sparkles size={14} /> Get Recruiter Feedback</>
              )}
            </button>

            {(recruiterPOV || loadingPOV) && (
              <div className="recruiter-pov-output">
                <div className="recruiter-pov-badge">
                  <Brain size={12} /> Senior Recruiter POV
                </div>
                <p className="recruiter-pov-text">
                  {recruiterPOV}
                  {loadingPOV && <span className="recruiter-cursor">|</span>}
                </p>
              </div>
            )}

            {!recruiterPOV && !loadingPOV && (
              <div className="ai-empty-state premium-empty-state">
                <div className="ai-empty-state-content">
                  <Brain size={32} className="ai-empty-icon premium-icon" />
                  <h4>Simulated Recruiter</h4>
                  <p>Get brutally honest feedback from an AI trained on 15+ years of senior tech recruiting data.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Suggestions Tab ─── */}
      {activeTab === 'suggestions' && (
        <div className="ai-tab-content">
          {suggestions.length > 0 ? (
            <div className="suggestions-list">
              {suggestions.map((s, i) => (
                <SuggestionCard key={i} {...s} />
              ))}
            </div>
          ) : (
            <div className="ai-empty-state premium-empty-state">
              <div className="ai-empty-state-content">
                <CheckCircle size={32} className="ai-empty-icon ai-empty-icon--success premium-icon" />
                <h4>Looking Good</h4>
                <p>We'll surface smart suggestions here as you build your resume. Keep writing!</p>
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
