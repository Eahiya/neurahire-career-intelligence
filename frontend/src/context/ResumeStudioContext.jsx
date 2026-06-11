import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { genId } from '../utils/studioAPI';

export const ResumeStudioContext = createContext();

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
  layout: ['summary', 'experience', 'skills', 'education', 'projects', 'certifications'],
});

const STORAGE_KEY = 'neurahire_studio_v2_data';
const VERSIONS_KEY = 'neurahire_studio_versions';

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

  // V3 — new workspace state
  const [focusMode, setFocusMode] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [activeInlineSection, setActiveInlineSection] = useState(null);
  const [isTailoringPanelOpen, setIsTailoringPanelOpen] = useState(false);
  const [isContentPanelOpen, setIsContentPanelOpen] = useState(false);
  const [activeDocument, setActiveDocument] = useState('resume');
  const [coverLetterData, setCoverLetterData] = useState({ content: '', generated: false });
  const [design, setDesign] = useState(() => {
    try {
      const raw = localStorage.getItem('neurahire_studio_design');
      return raw ? JSON.parse(raw) : { fontSize: 14, lineHeight: 1.6, margins: 40, accentColor: '#3b82f6', fontFamily: 'Inter' };
    } catch {
      return { fontSize: 14, lineHeight: 1.6, margins: 40, accentColor: '#3b82f6', fontFamily: 'Inter' };
    }
  });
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

  const updateSection = useCallback((sectionKey, value) => {
    setResumeData(prev => ({
      ...prev,
      [sectionKey]: typeof value === 'function' ? value(prev[sectionKey]) : value
    }));
  }, []);

  const resetWorkspace = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setResumeData(BLANK_RESUME());
    toast.success("Workspace reset to blank.");
  }, []);

  const initWorkspace = useCallback((form) => {
    const initial = BLANK_RESUME();
    initial.contact.name = form.name;
    initial.targetRole = form.role;
    initial.seniority = form.seniority;
    initial.tone = form.tone;
    setResumeData(initial);
    toast.success('Workspace initialized!');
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

  return (
    <ResumeStudioContext.Provider
      value={{
        resumeData,
        updateResumeData,
        updateSection,
        activeSection,
        setActiveSection,
        activeTemplate,
        setActiveTemplate,
        isGenerating,
        setIsGenerating,
        autoSaved,
        resetWorkspace,
        initWorkspace,
        // V3 additions
        focusMode,
        setFocusMode,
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
      }}
    >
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
