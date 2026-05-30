// =========================================
// src/pages/ResumeStudio.jsx
// NeuraHire ResumeStudio — AI-Powered Resume Operating System
// Complete Rebuild v2.0
// =========================================

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import {
  Sparkles, Download, Copy, RotateCcw, Cpu, Save,
  ChevronRight, Wand2, FileText, Zap, CheckCircle2,
  Loader2, Brain
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import StudioSidebar from '../components/resumeStudio/StudioSidebar';
import ResumeCanvas from '../components/resumeStudio/ResumeCanvas';
import AIInsightsPanel from '../components/resumeStudio/AIInsightsPanel';
import { generateResumeStream, rewriteToneStream, genId } from '../utils/studioAPI';
import { exportElementToPDF } from '../utils/exportPDF';

// ─── Default Data Model ──────────────────────────────
const BLANK_RESUME = () => ({
  contact: { name: '', email: '', phone: '', location: '', linkedin: '', website: '' },
  summary: '',
  skills: [],
  experience: [
    { id: genId(), title: '', company: '', duration: '', location: '', bullets: [''] }
  ],
  education: [
    { id: genId(), institution: '', degree: '', year: '', gpa: '' }
  ],
  projects: [],
  certifications: [],
  targetRole: '',
  seniority: 'Mid-Level',
  tone: 'professional',
});

const SENIORITY_LEVELS = ['Student / Fresher', 'Junior', 'Mid-Level', 'Senior', 'Principal / Staff'];

// ─── Autosave to localStorage ────────────────────────
const STORAGE_KEY = 'neurahire_studio_data';
const VERSIONS_KEY = 'neurahire_studio_versions';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveToStorage(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

function loadVersions() {
  try {
    const raw = localStorage.getItem(VERSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveVersions(versions) {
  try { localStorage.setItem(VERSIONS_KEY, JSON.stringify(versions)); } catch {}
}

// ─── Setup Wizard ────────────────────────────────────
function SetupWizard({ onStart }) {
  const [form, setForm] = useState({
    name: '', role: '', seniority: 'Mid-Level', tone: 'professional'
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.role.trim()) {
      toast.error('Please enter a target role.');
      return;
    }
    onStart(form);
  };

  return (
    <div className="setup-overlay">
      <motion.div
        className="setup-card-v2"
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Header */}
        <div className="setup-card-header">
          <div className="setup-badge">
            <Brain size={14} />
            <span>NeuraHire Studio</span>
          </div>
          <h1 className="setup-headline">Build Your AI-Powered Resume</h1>
          <p className="setup-subline">
            Configure your workspace and let AI intelligence guide every section.
          </p>
        </div>

        <form className="setup-form-v2" onSubmit={handleSubmit}>
          <div className="setup-field">
            <label>Your Name</label>
            <input
              type="text"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Full Name"
            />
          </div>

          <div className="setup-field">
            <label>Target Role <span className="required-star">*</span></label>
            <input
              type="text"
              value={form.role}
              onChange={e => set('role', e.target.value)}
              placeholder="e.g., Senior Data Scientist"
              required
            />
          </div>

          <div className="setup-field-row">
            <div className="setup-field">
              <label>Experience Level</label>
              <div className="select-wrapper-v2">
                <select value={form.seniority} onChange={e => set('seniority', e.target.value)}>
                  {SENIORITY_LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <div className="setup-field">
              <label>AI Writing Tone</label>
              <div className="select-wrapper-v2">
                <select value={form.tone} onChange={e => set('tone', e.target.value)}>
                  <option value="professional">Professional</option>
                  <option value="technical">Technical</option>
                  <option value="executive">Executive</option>
                  <option value="startup">Startup</option>
                  <option value="leadership">Leadership</option>
                  <option value="minimal">Minimal</option>
                </select>
              </div>
            </div>
          </div>

          <button className="setup-launch-btn" type="submit">
            <Sparkles size={16} />
            Launch Resume Studio
          </button>
        </form>

        {/* Feature pills */}
        <div className="setup-features">
          {['Live ATS Scoring', 'AI Bullet Rewriter', 'Recruiter Intelligence', 'Streaming AI'].map(f => (
            <span key={f} className="setup-feature-pill">
              <CheckCircle2 size={11} /> {f}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Studio Top Bar ──────────────────────────────────
function StudioTopBar({
  resumeData, onAIGenerate, onToneRewrite, onExport, onCopy, onReset,
  isGenerating, genStep, isToneRewriting, autoSaved, canvasRef
}) {
  return (
    <header className="studio-topbar">
      <div className="topbar-left">
        <div className="topbar-brand">
          <Brain size={16} className="topbar-brand-icon" />
          <span className="topbar-brand-name">ResumeStudio</span>
        </div>
        <div className="topbar-divider" />
        <div className="topbar-meta">
          <span className="topbar-role">
            {resumeData.contact?.name || 'Untitled'} — {resumeData.targetRole || 'No role set'}
          </span>
          {autoSaved && (
            <span className="topbar-autosaved">
              <CheckCircle2 size={11} /> Autosaved
            </span>
          )}
        </div>
      </div>

      <div className="topbar-actions">
        <button
          className={`rs-btn rs-btn--secondary topbar-btn--ai ${isGenerating ? 'topbar-btn--loading' : ''}`}
          onClick={onAIGenerate}
          disabled={isGenerating || isToneRewriting}
          title="AI-generate summary, skills and bullets"
        >
          {isGenerating ? (
            <><Loader2 size={14} className="spin" /> {genStep || 'Generating...'}</>
          ) : (
            <><Cpu size={14} /> AI Generate</>
          )}
        </button>

        <button
          className={`rs-btn rs-btn--secondary topbar-btn--tone ${isToneRewriting ? 'topbar-btn--loading' : ''}`}
          onClick={onToneRewrite}
          disabled={isGenerating || isToneRewriting}
          title={`Rewrite resume in ${resumeData.tone || 'professional'} tone`}
        >
          {isToneRewriting ? (
            <><Loader2 size={14} className="spin" /> Rewriting...</>
          ) : (
            <><Wand2 size={14} /> Rewrite Tone</>
          )}
        </button>

        <button className="rs-btn rs-btn--ghost" onClick={onCopy} title="Copy as plain text">
          <Copy size={14} />
          <span>Copy</span>
        </button>

        <button className="rs-btn rs-btn--primary" onClick={onExport} title="Export as PDF">
          <Download size={14} />
          <span>Export PDF</span>
        </button>
      </div>
    </header>
  );
}

// ─── Main ResumeStudio Component ─────────────────────
export default function ResumeStudio() {
  const [step, setStep] = useState('setup'); // 'setup' | 'workspace'
  const [resumeData, setResumeData] = useState(() => loadFromStorage() || BLANK_RESUME());
  const [activeSection, setActiveSection] = useState('contact');
  const [activeTemplate, setActiveTemplate] = useState(() => localStorage.getItem('rs_template') || 'classic');
  const [sidebarTab, setSidebarTab] = useState('sections');
  const [versions, setVersions] = useState(loadVersions);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStep, setGenStep] = useState('');
  const [isToneRewriting, setIsToneRewriting] = useState(false);

  // ─── Smart Generation Steps ───────────────────
  useEffect(() => {
    if (!isGenerating) return;
    const steps = [
      'Analyzing target role...',
      'Building ATS optimization...',
      'Enhancing achievements...',
      'Refining recruiter tone...'
    ];
    let i = 0;
    setGenStep(steps[0]);
    const interval = setInterval(() => {
      i = (i + 1) % steps.length;
      setGenStep(steps[i]);
    }, 2500);
    return () => clearInterval(interval);
  }, [isGenerating]);
  const [autoSaved, setAutoSaved] = useState(false);

  const canvasRef = useRef(null);
  const autoSaveTimer = useRef(null);

  // ─── Autosave & Template persistence ─────────
  useEffect(() => {
    localStorage.setItem('rs_template', activeTemplate);
  }, [activeTemplate]);

  // ─── Load from storage on mount ─────────────────
  useEffect(() => {
    const saved = loadFromStorage();
    if (saved && saved.targetRole) {
      setResumeData(saved);
      setStep('workspace');
    }
  }, []);

  // ─── Autosave ─────────────────────────────────
  useEffect(() => {
    if (step !== 'workspace') return;
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      saveToStorage(resumeData);
      setAutoSaved(true);
      setTimeout(() => setAutoSaved(false), 2000);
    }, 1500);
    return () => clearTimeout(autoSaveTimer.current);
  }, [resumeData, step]);

  // ─── Setup: Start Workspace ──────────────────
  const handleStart = useCallback((form) => {
    const initial = BLANK_RESUME();
    initial.contact.name = form.name;
    initial.targetRole = form.role;
    initial.seniority = form.seniority;
    initial.tone = form.tone;
    setResumeData(initial);
    setStep('workspace');
    toast.success('Workspace ready!', { icon: '🚀' });
  }, []);

  // ─── Update resume data ──────────────────────
  const handleUpdate = useCallback((newData) => {
    setResumeData(newData);
  }, []);

  // ─── AI Full Generate ────────────────────────
  const handleAIGenerate = useCallback(async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    toast.success('AI generation started!', { id: 'ai-gen' });

    let accumulated = '';
    const safeParseField = (str, field) => {
      const match = str.match(new RegExp(`"${field}"\\s*:\\s*"([^"\\\\]*(?:\\\\.[^"\\\\]*)*)`));
      return match ? match[1].replace(/\\"/g, '"').replace(/\\n/g, '\n') : null;
    };
    const safeParseArray = (str, field) => {
      const match = str.match(new RegExp(`"${field}"\\s*:\\s*\\[([^\\]]*)\\]?`));
      if (!match) return null;
      return match[1].split('","').map(i => i.replace(/(^"|"$)/g, '').replace(/\\"/g, '"').trim()).filter(Boolean);
    };

    try {
      await generateResumeStream(
        {
          name: resumeData.contact?.name || '',
          role: resumeData.targetRole || '',
          tone: resumeData.tone || 'professional',
          summaryHints: resumeData.summary || '',
          mySkills: resumeData.skills?.join(', ') || '',
        },
        (chunk) => {
          accumulated += chunk;
          const clean = accumulated.replace(/```(json)?/g, '');
          const liveSummary = safeParseField(clean, 'summary');
          const liveSkills = safeParseArray(clean, 'skills');
          const liveExp = safeParseArray(clean, 'expBullets');
          
          setResumeData(prev => ({
             ...prev,
             summary: liveSummary || prev.summary,
             skills: liveSkills?.length ? liveSkills : prev.skills,
             experience: liveExp?.length
                ? prev.experience.map((e, i) => i === 0 ? { ...e, bullets: liveExp } : e)
                : prev.experience
          }));
        },
        (finalData) => {
          if (finalData && typeof finalData === 'object') {
            setResumeData(prev => ({
              ...prev,
              summary: finalData.summary || prev.summary,
              skills: finalData.skills?.length ? finalData.skills : prev.skills,
              experience: finalData.expBullets?.length
                ? prev.experience.map((e, i) => i === 0
                    ? { ...e, bullets: finalData.expBullets }
                    : e)
                : prev.experience,
            }));
            toast.success('AI generation complete!', { id: 'ai-gen' });
          } else {
            toast.success('AI content ready!', { id: 'ai-gen' });
          }
          setIsGenerating(false);
        }
      );
    } catch (err) {
      toast.error('AI generation failed. Check your connection.', { id: 'ai-gen' });
      setIsGenerating(false);
    }
  }, [isGenerating, resumeData]);

  // ─── AI Tone Rewriter ─────────────────────────
  const handleToneRewrite = useCallback(async () => {
    if (isToneRewriting) return;
    const tone = resumeData.tone || 'professional';
    const bullets = (resumeData.experience || []).flatMap(e => e.bullets || []).filter(Boolean);
    const contentToRewrite = [resumeData.summary, ...bullets].filter(Boolean).join('\n');

    if (contentToRewrite.trim().length < 20) {
      toast.error('Add a summary or experience bullets first.');
      return;
    }

    setIsToneRewriting(true);
    toast.loading(`Rewriting in "${tone}" tone...`, { id: 'tone-rewrite' });

    let accumulated = '';
    try {
      await rewriteToneStream(
        contentToRewrite,
        tone,
        resumeData.targetRole,
        (chunk) => { accumulated += chunk; },
        (finalResult) => {
          const text = finalResult || accumulated;
          if (text) {
            const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 5);
            const newSummary = lines[0] || resumeData.summary;
            const newBullets = lines.slice(1);
            setResumeData(prev => ({
              ...prev,
              summary: newSummary,
              experience: newBullets.length
                ? prev.experience.map((e, i) => i === 0 ? { ...e, bullets: newBullets } : e)
                : prev.experience,
            }));
            toast.success(`Rewritten in "${tone}" tone!`, { id: 'tone-rewrite' });
          } else {
            toast.success('Tone rewrite complete!', { id: 'tone-rewrite' });
          }
          setIsToneRewriting(false);
        }
      );
    } catch {
      toast.error('Tone rewrite failed.', { id: 'tone-rewrite' });
      setIsToneRewriting(false);
    }
  }, [isToneRewriting, resumeData]);

  // ─── Export PDF ──────────────────────────────
  const handleExport = useCallback(() => {
    if (!canvasRef.current) {
      toast.error('Nothing to export yet.');
      return;
    }
    exportElementToPDF(canvasRef.current, `${resumeData.contact?.name || 'Resume'}_NeuraHire.pdf`);
    toast.success('Exporting PDF...');
  }, [resumeData]);

  // ─── Copy plain text ─────────────────────────
  const handleCopy = useCallback(async () => {
    const d = resumeData;
    const c = d.contact || {};
    const lines = [
      c.name && `${c.name}`,
      [c.email, c.phone, c.location].filter(Boolean).join(' | '),
      [c.linkedin, c.website].filter(Boolean).join(' | '),
      '',
      d.targetRole && `Target Role: ${d.targetRole}`,
      '',
      d.summary && `PROFESSIONAL SUMMARY\n${d.summary}`,
      '',
      d.skills?.length && `SKILLS\n${d.skills.join(', ')}`,
      '',
      d.experience?.length && `EXPERIENCE\n${d.experience.map(e =>
        `${e.title} at ${e.company} (${e.duration})\n${(e.bullets || []).map(b => `• ${b}`).join('\n')}`
      ).join('\n\n')}`,
      '',
      d.education?.length && `EDUCATION\n${d.education.map(e =>
        `${e.degree}, ${e.institution} (${e.year})`
      ).join('\n')}`,
    ].filter(Boolean).join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      toast.success('Copied as plain text!');
    } catch {
      toast.error('Could not access clipboard.');
    }
  }, [resumeData]);

  // ─── Version Control ─────────────────────────
  const handleSaveVersion = useCallback(() => {
    const newVersions = [{
      id: genId(),
      time: new Date().toLocaleTimeString(),
      label: resumeData.targetRole || 'Saved Snapshot',
      data: resumeData
    }, ...versions].slice(0, 10);
    setVersions(newVersions);
    localStorage.setItem('rs_versions', JSON.stringify(newVersions));
    toast.success('Version saved!');
  }, [resumeData, versions]);

  // ─── Keyboard Shortcuts ──────────────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSaveVersion();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSaveVersion]);

  const handleRestoreVersion = useCallback((version) => {
    setResumeData(version.data);
    toast.success(`Restored: ${version.label}`);
  }, []);

  // ─── Reset ───────────────────────────────────
  const handleReset = useCallback(() => {
    if (!window.confirm('Reset workspace? All unsaved data will be lost.')) return;
    localStorage.removeItem(STORAGE_KEY);
    setStep('setup');
    setResumeData(BLANK_RESUME());
  }, []);

  // ─── Tone change ─────────────────────────────
  const handleToneChange = useCallback((tone) => {
    setResumeData(prev => ({ ...prev, tone }));
    toast(`Tone set to ${tone}`, { icon: '✍️' });
  }, []);

  // ─── Render ───────────────────────────────────
  return (
    <div className={`studio-root ${step === 'workspace' ? 'studio-root--workspace' : ''}`}>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { background: '#141420', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.08)' }
        }}
      />

      <AnimatePresence mode="wait">
        {step === 'setup' && (
          <motion.div
            key="setup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
          >
            <SetupWizard onStart={handleStart} />
          </motion.div>
        )}
      </AnimatePresence>

      {step === 'workspace' && (
        <div className="studio-workspace-v2">
          {/* Top Bar */}
          <StudioTopBar
            resumeData={resumeData}
            onAIGenerate={handleAIGenerate}
            onToneRewrite={handleToneRewrite}
            onExport={handleExport}
            onCopy={handleCopy}
            onReset={handleReset}
            isGenerating={isGenerating}
            genStep={genStep}
            isToneRewriting={isToneRewriting}
            autoSaved={autoSaved}
            canvasRef={canvasRef}
          />

          {/* Three-Panel Layout */}
          <div className="studio-panels">
            {/* Left Sidebar */}
            <StudioSidebar
              activeSection={activeSection}
              activeTemplate={activeTemplate}
              activeTone={resumeData.tone}
              versions={versions}
              onNavigate={setActiveSection}
              onTemplateSelect={setActiveTemplate}
              onToneSelect={handleToneChange}
              onVersionRestore={handleRestoreVersion}
              onVersionSave={handleSaveVersion}
              activeTab={sidebarTab}
              onTabChange={setSidebarTab}
            />

            {/* Center Canvas */}
            <main className="studio-canvas-wrapper">
              <ResumeCanvas
                resumeData={resumeData}
                onUpdate={handleUpdate}
                canvasRef={canvasRef}
                template={activeTemplate}
              />
            </main>

            {/* Right AI Panel */}
            <AIInsightsPanel
              resumeData={resumeData}
              isGenerating={isGenerating}
            />
          </div>
        </div>
      )}
    </div>
  );
}