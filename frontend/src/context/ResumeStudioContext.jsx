import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { genId, scoreResume, serializeResume } from '../utils/studioAPI';

export const ResumeStudioContext = createContext();

const BLANK_RESUME = () => ({
  contact: { name: '', email: '', phone: '', location: '', linkedin: '', website: '', photo: '' },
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
  languages: [],
  awards: [],
  references: [],
  targetRole: '',
  seniority: 'Mid-Level',
  tone: 'professional',
  layout: ['summary', 'experience', 'skills', 'education', 'projects', 'certifications'],
  customSections: [],
});

const ONBOARDING_PHASE_KEY = 'neurahire_studio_onboarding_phase';

const STORAGE_KEY = 'neurahire_studio_v2_data';
const VERSIONS_KEY = 'neurahire_studio_versions';

const ensureId = item => (item && item.id && item.id !== 'generated_unique_string') ? item.id : genId();

export function ResumeStudioProvider({ children }) {
  const [resumeData, setResumeData] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Migration: inject layout if missing
        if (!parsed.layout) {
          parsed.layout = ['summary', 'experience', 'skills', 'education', 'projects', 'certifications'];
        }
        
        // --- SANITIZE MALFORMED DATA ---
        if (!Array.isArray(parsed.skills)) parsed.skills = [];
        if (!Array.isArray(parsed.experience)) parsed.experience = [];
        parsed.experience = parsed.experience.map(e => ({
          ...e,
          id: ensureId(e),
          bullets: Array.isArray(e.bullets) ? e.bullets : (e.bullets ? [e.bullets] : [])
        }));
        if (!Array.isArray(parsed.education)) parsed.education = [];
        parsed.education = parsed.education.map(e => ({ ...e, id: ensureId(e) }));
        
        if (!Array.isArray(parsed.projects)) parsed.projects = [];
        parsed.projects = parsed.projects.map(p => ({
          ...p,
          id: ensureId(p),
          bullets: Array.isArray(p.bullets) ? p.bullets : (p.bullets ? [p.bullets] : [])
        }));
        if (!Array.isArray(parsed.certifications)) parsed.certifications = [];
        parsed.certifications = parsed.certifications.map(c => ({ ...c, id: ensureId(c) }));
        
        if (!Array.isArray(parsed.customSections)) parsed.customSections = [];

        return parsed;
      }
      return BLANK_RESUME();
    } catch {
      return BLANK_RESUME();
    }
  });

  const [activeSection, setActiveSection] = useState('contact');
  const [activeTemplate, setActiveTemplate] = useState(() => localStorage.getItem('rs_template') || 'classic');
  const [isGenerating, setIsGenerating] = useState(false);
  const [autoSaved, setAutoSaved] = useState(false);

  // ── Live ATS score (real backend, debounced) ────────────────────────────
  const [liveScore, setLiveScore] = useState(null); // { ats_score, final_score, matched_skills, missing_skills, ... }
  const [isScoring, setIsScoring] = useState(false);
  const scoreTimer = useRef(null);
  const scoreReqId = useRef(0);
  const lastScoredText = useRef('');

  // ── Onboarding Phase State Machine ───────────────────────────────────────
  // Persisted so refreshing in the editor doesn't restart the wizard.
  // 'entry' → 'personal' → 'template' → 'guided' → 'studio'
  const [onboardingPhase, setOnboardingPhase] = useState(() => {
    try {
      const saved = localStorage.getItem(ONBOARDING_PHASE_KEY);
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.targetRole) {
          return 'studio';
        }
      }
      // Always bypass to studio in this layout
      return 'studio';
    } catch {
      return 'studio';
    }
  });

  const advancePhase = useCallback((phase) => {
    setOnboardingPhase(phase);
    try { localStorage.setItem(ONBOARDING_PHASE_KEY, phase); } catch {}
  }, []);

  const resetOnboarding = useCallback(() => {
    try { localStorage.removeItem(ONBOARDING_PHASE_KEY); } catch {}
    setOnboardingPhase('entry');
  }, []);

  // V3 — new workspace state
  const [focusMode, setFocusMode] = useState(false);
  const [isRecruiterMode, setIsRecruiterMode] = useState(false);
  const [recruiterInsights, setRecruiterInsights] = useState(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [activeInlineSection, setActiveInlineSection] = useState(null);
  const [isTailoringPanelOpen, setIsTailoringPanelOpen] = useState(false);
  const [isContentPanelOpen, setIsContentPanelOpen] = useState(false);
  const [activeDocument, setActiveDocument] = useState('resume');
  const [coverLetterData, setCoverLetterData] = useState({ content: '', generated: false });
  const [design, setDesign] = useState(() => {
    try {
      const raw = localStorage.getItem('neurahire_studio_design');
      return raw ? JSON.parse(raw) : { fontSize: 14, lineHeight: 1.6, margins: 60, accentColor: '#6366f1', fontFamily: 'Inter', columnLayout: 'single' };
    } catch {
      return { fontSize: 14, lineHeight: 1.6, margins: 60, accentColor: '#6366f1', fontFamily: 'Inter', columnLayout: 'single' };
    }
  });
  const [isDesignPanelOpen, setIsDesignPanelOpen] = useState(false);
  const [isHeatmapActive, setIsHeatmapActive] = useState(false);
  const [versions, setVersions] = useState(() => {
    try {
      const raw = localStorage.getItem(VERSIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const autoSaveTimer = useRef(null);

  // Autosave
  useEffect(() => {
    if (autoSaveTimer.current) clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
        setAutoSaved(true);
        setTimeout(() => setAutoSaved(false), 2000);
      } catch (err) {
        console.error('Autosave failed', err);
      }
    }, 1500);
    return () => clearTimeout(autoSaveTimer.current);
  }, [resumeData]);

  // Live ATS scoring — debounced + single-flight; recomputes via the real backend.
  // Passing the target role gives a role-relevant score; scoreResume hard-timeouts
  // so a slow model never leaves the chip stuck on "…".
  useEffect(() => {
    if (scoreTimer.current) clearTimeout(scoreTimer.current);
    scoreTimer.current = setTimeout(async () => {
      // Skip when the resume CONTENT hasn't changed (e.g. section reorder, design tweaks)
      const text = serializeResume(resumeData);
      if (!text || text.length < 40 || text === lastScoredText.current) return;
      const myId = ++scoreReqId.current;
      setIsScoring(true);
      const result = await scoreResume(resumeData, resumeData.targetRole || '');
      if (myId === scoreReqId.current) {
        if (result) { setLiveScore(result); lastScoredText.current = text; }
        setIsScoring(false);
      }
    }, 4000);
    return () => clearTimeout(scoreTimer.current);
  }, [resumeData]);

  // Template persistence
  useEffect(() => {
    localStorage.setItem('rs_template', activeTemplate);
  }, [activeTemplate]);

  // Versions persistence
  useEffect(() => {
    try {
      localStorage.setItem(VERSIONS_KEY, JSON.stringify(versions));
    } catch {}
  }, [versions]);

  // Design persistence
  useEffect(() => {
    localStorage.setItem('neurahire_studio_design', JSON.stringify(design));
  }, [design]);

  // Global keyboard: ⌘K / Ctrl+K to open command palette
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
      if (e.key === 'Escape') {
        setShowCommandPalette(false);
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const updateResumeData = useCallback((newData) => {
    setResumeData(newData);
  }, []);

  const setContactField = useCallback((field, value) => {
    setResumeData(prev => ({ ...prev, contact: { ...prev.contact, [field]: value } }));
  }, []);

  const importData = useCallback((parsedJson) => {
    setResumeData(prev => {
      // ── Skills Normalization ──────────────────────────────────────────
      // Backend may return categorized objects OR a legacy flat string array.
      // The canvas always expects: [{id, category, items}]
      let normalizedSkills = prev.skills;
      if (Array.isArray(parsedJson.skills) && parsedJson.skills.length > 0) {
        if (typeof parsedJson.skills[0] === 'string') {
          // Legacy flat array → convert to single "Core Skills" category
          normalizedSkills = [{ id: genId(), category: 'Core Skills', items: parsedJson.skills.join(', ') }];
        } else {
          // Already categorized — just ensure each has a valid id
          normalizedSkills = parsedJson.skills.map(s => ({ ...s, id: s.id && s.id !== 'generated_unique_string' ? s.id : genId() }));
        }
      }

      // ── Experience Normalization ──────────────────────────────────────
      const normalizedExperience = Array.isArray(parsedJson.experience)
        ? parsedJson.experience.map(exp => ({
            ...exp,
            id: ensureId(exp),
            bullets: Array.isArray(exp.bullets) ? exp.bullets.filter(Boolean) : (exp.bullets ? [String(exp.bullets)] : ['']),
          }))
        : prev.experience;

      // ── Education Normalization ───────────────────────────────────────
      const normalizedEducation = Array.isArray(parsedJson.education)
        ? parsedJson.education.map(e => ({ ...e, id: ensureId(e) }))
        : prev.education;

      // ── Projects Normalization ────────────────────────────────────────
      // Backend may return tech/bullets OR legacy technologies/description fields
      const normalizedProjects = Array.isArray(parsedJson.projects) && parsedJson.projects.length > 0
        ? parsedJson.projects.map(p => ({
            id: ensureId(p),
            name: p.name || '',
            tech: p.tech || p.technologies || '',
            link: p.link || '',
            bullets: Array.isArray(p.bullets) ? p.bullets.filter(Boolean)
              : p.description ? [p.description]
              : [''],
          }))
        : prev.projects;

      // ── Certifications Normalization ──────────────────────────────────
      const normalizedCertifications = Array.isArray(parsedJson.certifications) && parsedJson.certifications.length > 0
        ? parsedJson.certifications.map(c => ({
            id: ensureId(c),
            name: c.name || '',
            issuer: c.issuer || c.organization || '',
            year: c.year || c.date || '',
          }))
        : prev.certifications;

      // ── Layout Normalization ──────────────────────────────────────────
      // Ensure projects and certifications appear in the layout if they were imported
      const baseLayout = ['summary', 'experience', 'skills', 'education', 'projects', 'certifications'];
      let newLayout = prev.layout ? [...prev.layout] : [...baseLayout];
      if (normalizedProjects.length > 0 && !newLayout.includes('projects')) {
        newLayout.push('projects');
      }
      if (normalizedCertifications.length > 0 && !newLayout.includes('certifications')) {
        newLayout.push('certifications');
      }

      return {
        ...prev,
        contact: { ...prev.contact, ...(parsedJson.contact || {}) },
        summary: typeof parsedJson.summary === 'string' ? parsedJson.summary : prev.summary,
        skills: normalizedSkills,
        experience: normalizedExperience,
        education: normalizedEducation,
        projects: normalizedProjects,
        certifications: normalizedCertifications,
        layout: newLayout,
      };
    });
  }, []);

  const updateSection = useCallback((sectionKey, value) => {
    setResumeData(prev => ({
      ...prev,
      [sectionKey]: typeof value === 'function' ? value(prev[sectionKey]) : value
    }));
  }, []);

  const resetWorkspace = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ONBOARDING_PHASE_KEY);
    setResumeData(BLANK_RESUME());
    setOnboardingPhase('entry');
    toast.success("Workspace reset to blank.");
  }, []);

  const initWorkspace = useCallback((form, fullResumeData = null) => {
    if (fullResumeData) {
      // Full resume data provided (from guided builder) — merge into BLANK_RESUME
      const base = BLANK_RESUME();
      setResumeData({
        ...base,
        ...fullResumeData,
        contact: { ...base.contact, ...(fullResumeData.contact || {}) },
        targetRole: fullResumeData.targetRole || form?.role || '',
        seniority: form?.seniority || 'Mid-Level',
        tone: form?.tone || 'professional',
      });
    } else {
      const initial = BLANK_RESUME();
      initial.contact.name = form.name || '';
      initial.contact.email = form.email || '';
      initial.contact.phone = form.phone || '';
      initial.contact.location = form.location || '';
      initial.contact.photo = form.photo || '';
      initial.targetRole = form.role || '';
      initial.seniority = form.seniority || 'Mid-Level';
      initial.tone = form.tone || 'professional';
      setResumeData(initial);
    }
    toast.success('Workspace initialized!');
  }, []);

  const updateDesign = useCallback((patch) => {
    setDesign(prev => ({ ...prev, ...patch }));
  }, []);

  const saveVersion = useCallback(() => {
    const label = resumeData.contact?.name
      ? `${resumeData.contact.name} — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
      : `Snapshot — ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const version = {
      id: genId(),
      label,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      data: { ...resumeData },
    };
    setVersions(prev => [...prev.slice(-9), version]); // keep last 10
    toast.success('Version saved.');
  }, [resumeData]);

  const restoreVersion = useCallback((version) => {
    setResumeData(version.data);
    toast.success(`Restored: ${version.label}`);
  }, []);

  const value = useMemo(() => ({
        resumeData,
        setResumeData,
        importData,
        updateResumeData,
        updateSection,
        activeSection,
        setActiveSection,
        activeTemplate,
        setActiveTemplate,
        isGenerating,
        setIsGenerating,
        autoSaved,
        liveScore,
        isScoring,
        resetWorkspace,
        initWorkspace,
        // Onboarding phase
        onboardingPhase,
        advancePhase,
        resetOnboarding,
        // V3 additions
        focusMode,
        setFocusMode,
        isRecruiterMode,
        setIsRecruiterMode,
        recruiterInsights,
        setRecruiterInsights,
        showCommandPalette,
        setShowCommandPalette,
        activeInlineSection,
        setActiveInlineSection,
        isTailoringPanelOpen,
        setIsTailoringPanelOpen,
        isContentPanelOpen,
        setIsContentPanelOpen,
        activeDocument,
        setActiveDocument,
        coverLetterData,
        setCoverLetterData,
        versions,
        saveVersion,
        restoreVersion,
        design,
        setDesign,
        updateDesign,
        isDesignPanelOpen,
        setIsDesignPanelOpen,
        isHeatmapActive,
        setIsHeatmapActive,
  }), [
    resumeData, importData, updateResumeData, updateSection, activeSection,
    activeTemplate, isGenerating, autoSaved, liveScore, isScoring,
    resetWorkspace, initWorkspace, onboardingPhase, advancePhase, resetOnboarding,
    focusMode, isRecruiterMode, recruiterInsights, showCommandPalette,
    activeInlineSection, isTailoringPanelOpen, isContentPanelOpen, activeDocument,
    coverLetterData, versions, saveVersion, restoreVersion, design, updateDesign,
    isDesignPanelOpen, isHeatmapActive,
  ]);

  return (
    <ResumeStudioContext.Provider value={value}>
      {children}
    </ResumeStudioContext.Provider>
  );
}

export function useResumeStudio() {
  const context = useContext(ResumeStudioContext);
  if (!context) {
    throw new Error('useResumeStudio must be used within a ResumeStudioProvider');
  }
  return context;
}
