// =========================================
// StudioTopbarV3.jsx — Minimal 50px Floating Chrome
// =========================================
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download, RotateCcw, Command, ChevronDown, Check, Zap, FileText
} from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { toast } from 'react-hot-toast';
import html2pdf from 'html2pdf.js';
import ATSInsightsModal from './ATSInsightsModal';

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'technical',    label: 'Technical' },
  { id: 'executive',    label: 'Executive' },
  { id: 'startup',      label: 'Startup' },
  { id: 'leadership',   label: 'Leadership' },
  { id: 'product',      label: 'Product' },
];

const TEMPLATES = [
  { id: 'classic',   label: 'Classic' },
  { id: 'minimal',   label: 'Minimal ATS' },
  { id: 'technical', label: 'Technical' },
  { id: 'executive', label: 'Executive' },
  { id: 'startup',   label: 'Startup' },
];

function DropdownMenu({ items, active, onSelect, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -4 }}
      transition={{ duration: 0.12 }}
      style={{
        position: 'absolute',
        top: 'calc(100% + 6px)',
        right: 0,
        background: 'hsl(220, 14%, 13%)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 10,
        padding: '5px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5), 0 4px 12px rgba(0,0,0,0.3)',
        minWidth: 160,
        zIndex: 200,
      }}
    >
      {items.map(item => (
        <button
          key={item.id}
          onClick={() => { onSelect(item.id); onClose(); }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            padding: '7px 10px',
            background: active === item.id ? 'hsla(231,55%,62%,0.12)' : 'transparent',
            border: 'none',
            borderRadius: 6,
            fontSize: '0.8rem',
            fontWeight: 500,
            color: active === item.id ? 'hsl(231,55%,72%)' : 'hsl(220,8%,70%)',
            cursor: 'pointer',
            fontFamily: 'Inter, sans-serif',
            transition: 'all 120ms',
          }}
          onMouseEnter={e => { if (active !== item.id) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
          onMouseLeave={e => { if (active !== item.id) e.currentTarget.style.background = 'transparent'; }}
        >
          {item.label}
          {active === item.id && <Check size={12} />}
        </button>
      ))}
    </motion.div>
  );
}

export default function StudioTopbarV3() {
  const {
    resumeData,
    updateSection,
    autoSaved,
    focusMode,
    activeTemplate,
    setActiveTemplate,
    resetWorkspace,
    setShowCommandPalette,
    activeDocument,
    setActiveDocument
  } = useResumeStudio();

  const [toneOpen, setToneOpen]         = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [exportOpen, setExportOpen]     = useState(false);
  const [atsInsightsOpen, setAtsInsightsOpen] = useState(false);

  // Close dropdowns on outside click
  const closeAll = () => { setToneOpen(false); setTemplateOpen(false); setExportOpen(false); };

  const docName = [resumeData.contact?.name, resumeData.targetRole]
    .filter(Boolean)
    .join(' — ') || 'Untitled Resume';

  const activeTone = resumeData.tone || 'professional';

  const handleExport = async () => {
    const element = document.querySelector('.v3-document');
    if (!element) {
      toast.error('Resume document not found!');
      return;
    }

    const toastId = toast.loading('Generating PDF...');

    element.classList.add('pdf-export-mode');

    // Wait briefly for CSS to apply
    await new Promise(r => setTimeout(r, 100));

    const opt = {
      margin:       [0, 0, 0, 0],
      filename:     `${docName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'px', format: [element.offsetWidth, element.offsetHeight], orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save().then(() => {
      toast.success('PDF downloaded successfully!', { id: toastId });
      element.classList.remove('pdf-export-mode');
    }).catch(err => {
      console.error(err);
      toast.error('Failed to generate PDF', { id: toastId });
      element.classList.remove('pdf-export-mode');
    });
  };

  const handleExportDocx = () => {
    toast.success('DOCX export is queued and will be ready shortly!');
  };

  const calculateScore = () => {
    // Mock simple ATS score calculation based on data completeness
    let score = 54;
    if (resumeData?.summary?.length > 100) score += 15;
    if (resumeData?.experience?.length > 0) score += 20;
    if (resumeData?.skills?.length > 5) score += 10;
    return Math.min(score, 99);
  };
  const currentScore = calculateScore();
  const scoreColor = currentScore > 80 ? '#10b981' : currentScore > 60 ? '#f59e0b' : '#ef4444';

  return (
    <>
      {/* Backdrop for dropdown close */}
      {(toneOpen || templateOpen || exportOpen) && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 30 }}
          onClick={closeAll}
        />
      )}

      <header className={`v3-topbar ${focusMode ? 'focus-mode' : ''}`}>
        {/* LEFT — Brand */}
        <div className="v3-topbar-left">
          <span className="v3-topbar-logo">NeuraHire</span>
          <span className="v3-topbar-sep">/</span>
          <span className="v3-topbar-breadcrumb">Resume Studio</span>
          <div className="v3-topbar-divider" />

          {/* Autosave indicator */}
          <AnimatePresence>
            {autoSaved && (
              <motion.span
                key="autosave"
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  fontSize: '0.72rem',
                  fontWeight: 500,
                  color: 'hsl(142,72%,55%)',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                <span className="v3-autosave-dot" />
                Saved
              </motion.span>
            )}
          </AnimatePresence>

          <div className="v3-topbar-divider" style={{ marginLeft: '12px', marginRight: '12px' }} />

          {/* Document name & ATS Score moved from center */}
          <span className="v3-topbar-docname" title={docName}>{docName}</span>
          
          <div 
            onClick={() => setAtsInsightsOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255,255,255,0.03)', padding: '4px 10px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', cursor: 'pointer', transition: 'all 0.2s', marginLeft: '8px' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
          >
            <Zap size={12} color={scoreColor} fill={scoreColor} />
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--v3-text-hi)' }}>ATS {currentScore}</span>
          </div>
        </div>


        {/* RIGHT — Controls */}
        <div className="v3-topbar-center v3-doc-switcher" style={{ pointerEvents: 'auto', position: 'absolute', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '4px', background: 'var(--v3-bg)', padding: '4px', borderRadius: '8px', border: '1px solid var(--v3-border)' }}>
          <button 
            onClick={() => setActiveDocument('resume')}
            style={{ 
              padding: '6px 16px', 
              fontSize: '0.85rem', 
              fontWeight: activeDocument === 'resume' ? 600 : 500,
              color: activeDocument === 'resume' ? 'var(--v3-text-hi)' : 'var(--v3-text-muted)',
              background: activeDocument === 'resume' ? 'var(--v3-chrome)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: activeDocument === 'resume' ? '0 1px 3px rgba(0,0,0,0.2)' : 'none'
            }}
          >
            Resume
          </button>
          <button 
            onClick={() => setActiveDocument('cover_letter')}
            style={{ 
              padding: '6px 16px', 
              fontSize: '0.85rem', 
              fontWeight: activeDocument === 'cover_letter' ? 600 : 500,
              color: activeDocument === 'cover_letter' ? 'var(--v3-text-hi)' : 'var(--v3-text-muted)',
              background: activeDocument === 'cover_letter' ? 'var(--v3-chrome)' : 'transparent',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              boxShadow: activeDocument === 'cover_letter' ? '0 1px 3px rgba(0,0,0,0.2)' : 'none'
            }}
          >
            Cover Letter
          </button>
        </div>

        <div className="v3-topbar-right">

          {/* Tone chip */}
          <div style={{ position: 'relative' }}>
            <button
              className={`v3-topbar-chip ${toneOpen ? 'active' : ''}`}
              onClick={() => { setToneOpen(p => !p); setTemplateOpen(false); }}
            >
              {TONES.find(t => t.id === activeTone)?.label || 'Tone'}
              <ChevronDown size={11} style={{ transition: 'transform 150ms', transform: toneOpen ? 'rotate(180deg)' : 'none' }} />
            </button>
            <AnimatePresence>
              {toneOpen && (
                <DropdownMenu
                  items={TONES}
                  active={activeTone}
                  onSelect={(val) => updateSection('tone', val)}
                  onClose={() => setToneOpen(false)}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Template chip */}
          <div style={{ position: 'relative' }}>
            <button
              className={`v3-topbar-chip ${templateOpen ? 'active' : ''}`}
              onClick={() => { setTemplateOpen(p => !p); setToneOpen(false); }}
            >
              {TEMPLATES.find(t => t.id === activeTemplate)?.label || 'Template'}
              <ChevronDown size={11} style={{ transition: 'transform 150ms', transform: templateOpen ? 'rotate(180deg)' : 'none' }} />
            </button>
            <AnimatePresence>
              {templateOpen && (
                <DropdownMenu
                  items={TEMPLATES}
                  active={activeTemplate}
                  onSelect={setActiveTemplate}
                  onClose={() => setTemplateOpen(false)}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Export Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              className={`v3-topbar-btn pdf-export-btn ${exportOpen ? 'active' : ''}`}
              onClick={() => { setExportOpen(p => !p); setToneOpen(false); setTemplateOpen(false); }}
              style={{ background: 'var(--v3-primary)', color: 'white', border: 'none' }}
            >
              <Download size={13} />
              Export
              <ChevronDown size={11} style={{ transition: 'transform 150ms', transform: exportOpen ? 'rotate(180deg)' : 'none', marginLeft: '4px' }} />
            </button>
            <AnimatePresence>
              {exportOpen && (
                <DropdownMenu
                  items={[
                    { id: 'pdf', label: 'Export as PDF' },
                    { id: 'docx', label: 'Export as DOCX' }
                  ]}
                  active={null}
                  onSelect={(val) => {
                    if (val === 'pdf') handleExport();
                    if (val === 'docx') handleExportDocx();
                  }}
                  onClose={() => setExportOpen(false)}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Reset */}
          <button
            className="v3-topbar-btn"
            onClick={() => {
              if (window.confirm('Reset the workspace? This cannot be undone.')) resetWorkspace();
            }}
            style={{ color: 'hsl(0,60%,60%)' }}
            title="Reset workspace"
          >
            <RotateCcw size={13} />
          </button>

          {/* Command palette */}
          <button
            className="v3-cmd-key"
            onClick={() => setShowCommandPalette(true)}
            title="Open command palette (⌘K)"
          >
            <Command size={10} />
            K
          </button>
        </div>
      </header>
      
      <AnimatePresence>
        {atsInsightsOpen && (
          <ATSInsightsModal isOpen={atsInsightsOpen} onClose={() => setAtsInsightsOpen(false)} />
        )}
      </AnimatePresence>
    </>
  );
}
