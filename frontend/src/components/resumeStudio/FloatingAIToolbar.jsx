// =========================================
// FloatingAIToolbar.jsx — Vertical Pill (replaces Sidebar)
// =========================================
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wand2, Target, Type, Sparkles, AlertCircle, History,
  Layers, Layout, Sliders, MessageSquare, Briefcase, Zap, FileText,
  User, BookOpen, Star, Code, Award, Cpu, Clock, RotateCcw, Eye
} from "lucide-react";
import { useResumeStudio } from '../../context/ResumeStudioContext';
import AutoWriteModal from './AutoWriteModal';

const SECTIONS = [
  { id: 'contact',        label: 'Contact',       icon: User },
  { id: 'summary',        label: 'Summary',        icon: Cpu },
  { id: 'experience',     label: 'Experience',     icon: Briefcase },
  { id: 'skills',         label: 'Skills',         icon: Star },
  { id: 'education',      label: 'Education',      icon: BookOpen },
  { id: 'projects',       label: 'Projects',       icon: Code },
  { id: 'certifications', label: 'Certs',          icon: Award },
];

const TEMPLATES = [
  { id: 'classic',   label: 'Classic',     desc: 'Clean & Professional' },
  { id: 'minimal',   label: 'Minimal ATS', desc: 'ATS optimized' },
  { id: 'technical', label: 'Technical',   desc: 'Engineering-focused' },
  { id: 'executive', label: 'Executive',   desc: 'Senior leadership' },
  { id: 'startup',   label: 'Startup',     desc: 'Dynamic & bold' },
];

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'executive',    label: 'Executive' },
  { id: 'technical',    label: 'Technical' },
  { id: 'startup',      label: 'Startup' },
  { id: 'leadership',   label: 'Leadership' },
  { id: 'product',      label: 'Product' },
];

export default function FloatingAIToolbar() {
  const {
    focusMode,
    activeTemplate,
    setActiveTemplate,
    resumeData,
    updateSection,
    versions,
    saveVersion,
    restoreVersion,
    design,
    setDesign,
    isTailoringPanelOpen,
    setIsTailoringPanelOpen,
    isContentPanelOpen,
    setIsContentPanelOpen,
    isRecruiterMode,
    setIsRecruiterMode
  } = useResumeStudio();

  const [activePanel, setActivePanel] = useState(null); // 'sections' | 'templates' | 'tone' | 'versions'
  const [isAutoWriteOpen, setIsAutoWriteOpen] = useState(false);

  const togglePanel = (id) => setActivePanel(p => p === id ? null : id);
  const closePanel  = () => setActivePanel(null);

  const scrollTo = (id) => {
    const el = document.getElementById(`section-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    closePanel();
  };

  const activeTone = resumeData.tone || 'professional';

  return (
    <>
      {/* Backdrop */}
      {activePanel && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 28 }}
          onClick={closePanel}
        />
      )}

      {/* Panel */}
      <AnimatePresence>
        {activePanel && (
          <motion.div
            className="v3-pill-panel"
            initial={{ opacity: 0, x: 10, scale: 0.975 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            style={{ zIndex: 29 }}
          >
            {/* Sections panel */}
            {activePanel === 'sections' && (
              <>
                <div className="v3-pill-panel-title">Jump to Section</div>
                <div className="v3-section-jumper">
                  {SECTIONS.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      className="v3-section-jump-btn"
                      onClick={() => scrollTo(id)}
                    >
                      <Icon size={13} style={{ color: 'var(--v3-text-muted)', flexShrink: 0 }} />
                      <span className="v3-section-jump-label">{label}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Templates panel */}
            {activePanel === 'templates' && (
              <>
                <div className="v3-pill-panel-title">Template</div>
                <div className="v3-template-grid">
                  {TEMPLATES.map(t => (
                    <button
                      key={t.id}
                      className={`v3-template-btn ${activeTemplate === t.id ? 'active' : ''}`}
                      onClick={() => { setActiveTemplate(t.id); closePanel(); }}
                    >
                      <span className="v3-template-name">{t.label}</span>
                      <span className="v3-template-desc">{t.desc}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Tone panel */}
            {activePanel === 'tone' && (
              <>
                <div className="v3-pill-panel-title">AI Writing Tone</div>
                <div className="v3-tone-grid">
                  {TONES.map(t => (
                    <button
                      key={t.id}
                      className={`v3-tone-chip ${activeTone === t.id ? 'active' : ''}`}
                      onClick={() => { updateSection('tone', t.id); closePanel(); }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Design panel */}
            {activePanel === 'design' && (
              <>
                <div className="v3-pill-panel-title">Typography & Design</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '0 4px', marginTop: '12px' }}>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--v3-text-muted)' }}>
                      <span>Font Size</span>
                      <span>{design.fontSize}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="11" max="18" step="1" 
                      value={design.fontSize} 
                      onChange={e => setDesign(prev => ({...prev, fontSize: parseInt(e.target.value)}))}
                      style={{ width: '100%', accentColor: 'var(--v3-primary)' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--v3-text-muted)' }}>
                      <span>Line Height</span>
                      <span>{design.lineHeight}</span>
                    </div>
                    <input 
                      type="range" 
                      min="1.2" max="2.0" step="0.1" 
                      value={design.lineHeight} 
                      onChange={e => setDesign(prev => ({...prev, lineHeight: parseFloat(e.target.value)}))}
                      style={{ width: '100%', accentColor: 'var(--v3-primary)' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--v3-text-muted)' }}>
                      <span>Margins</span>
                      <span>{design.margins}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="20" max="60" step="2" 
                      value={design.margins} 
                      onChange={e => setDesign(prev => ({...prev, margins: parseInt(e.target.value)}))}
                      style={{ width: '100%', accentColor: 'var(--v3-primary)' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--v3-text-muted)' }}>
                      <span>Accent Color</span>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#000000'].map(color => (
                        <button
                          key={color}
                          onClick={() => setDesign(prev => ({...prev, accentColor: color}))}
                          style={{
                            width: '20px', height: '20px', borderRadius: '50%', backgroundColor: color,
                            border: design.accentColor === color ? '2px solid white' : 'none',
                            outline: design.accentColor === color ? '2px solid var(--v3-primary)' : 'none',
                            cursor: 'pointer'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                </div>
              </>
            )}

            {/* Versions panel */}
            {activePanel === 'versions' && (
              <>
                <div className="v3-pill-panel-title">Version History</div>
                <button className="v3-version-save-btn" onClick={saveVersion}>
                  <Clock size={12} />
                  Save Snapshot
                </button>
                {versions.length === 0 && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--v3-text-muted)', padding: '8px 0' }}>
                    No saved snapshots yet.
                  </div>
                )}
                {[...versions].reverse().map(v => (
                  <div className="v3-version-item" key={v.id}>
                    <div>
                      <div className="v3-version-label">{v.label}</div>
                      <div className="v3-version-time">{v.time}</div>
                    </div>
                    <button
                      className="v3-version-restore"
                      onClick={() => { restoreVersion(v); closePanel(); }}
                    >
                      <RotateCcw size={10} />
                    </button>
                  </div>
                ))}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* The Pill */}
      <div className={`v3-float-pill ${focusMode ? 'focus-mode' : ''}`}>
        <button
          className={`v3-pill-btn ${activePanel === 'sections' ? 'active' : ''}`}
          onClick={() => togglePanel('sections')}
        >
          <Layers size={16} />
          <div className="v3-pill-btn-text">
            <span className="v3-pill-btn-title">Sections</span>
            <span className="v3-pill-btn-desc">Reorder resume sections</span>
          </div>
        </button>

        <button
          className={`v3-pill-btn ${activePanel === 'templates' ? 'active' : ''}`}
          onClick={() => togglePanel('templates')}
        >
          <Layout size={16} />
          <div className="v3-pill-btn-text">
            <span className="v3-pill-btn-title">Template</span>
            <span className="v3-pill-btn-desc">Change resume layout</span>
          </div>
        </button>

        <button
          className={`v3-pill-btn ${activePanel === 'design' ? 'active' : ''}`}
          onClick={() => togglePanel('design')}
        >
          <Sliders size={16} />
          <div className="v3-pill-btn-text">
            <span className="v3-pill-btn-title">Design</span>
            <span className="v3-pill-btn-desc">Typography & margins</span>
          </div>
        </button>

        <button
          className={`v3-pill-btn ${activePanel === 'tone' ? 'active' : ''}`}
          onClick={() => togglePanel('tone')}
        >
          <MessageSquare size={16} />
          <div className="v3-pill-btn-text">
            <span className="v3-pill-btn-title">AI Tone</span>
            <span className="v3-pill-btn-desc">Adjust wording style</span>
          </div>
        </button>

        <button
          className={`v3-pill-btn ${isContentPanelOpen ? 'active' : ''}`}
          onClick={() => { setIsContentPanelOpen(!isContentPanelOpen); if (!isContentPanelOpen) setIsTailoringPanelOpen(false); }}
          style={{ color: isContentPanelOpen ? 'var(--v3-primary)' : 'inherit' }}
        >
          <Sparkles size={16} />
          <div className="v3-pill-btn-text">
            <span className="v3-pill-btn-title">AI Content</span>
            <span className="v3-pill-btn-desc">Smart bullet rewriting</span>
          </div>
        </button>

        <button
          className={`v3-pill-btn ${isTailoringPanelOpen ? 'active' : ''}`}
          onClick={() => { setIsTailoringPanelOpen(!isTailoringPanelOpen); if (!isTailoringPanelOpen) setIsContentPanelOpen(false); }}
          style={{ color: isTailoringPanelOpen ? 'hsl(145, 60%, 58%)' : 'inherit' }}
        >
          <Target size={16} />
          <div className="v3-pill-btn-text">
            <span className="v3-pill-btn-title">Target JD</span>
            <span className="v3-pill-btn-desc">Match job description</span>
          </div>
        </button>

        <div className="v3-pill-divider" />

        <button
          className={`v3-pill-btn ${activePanel === 'versions' ? 'active' : ''}`}
          onClick={() => togglePanel('versions')}
        >
          <History size={16} />
          <div className="v3-pill-btn-text">
            <span className="v3-pill-btn-title">History</span>
            <span className="v3-pill-btn-desc">Restore past versions</span>
          </div>
        </button>

        <div className="v3-pill-divider" />

        <button
          className="v3-pill-btn auto-write"
          onClick={() => { setIsAutoWriteOpen(true); closePanel(); }}
          style={{ color: 'hsl(262, 70%, 65%)' }}
        >
          <Wand2 size={16} />
          <div className="v3-pill-btn-text">
            <span className="v3-pill-btn-title">Auto-Write AI</span>
            <span className="v3-pill-btn-desc">Draft entirely from scratch</span>
          </div>
        </button>
      </div>

      <AutoWriteModal 
        isOpen={isAutoWriteOpen} 
        onClose={() => setIsAutoWriteOpen(false)} 
      />
    </>
  );
}
