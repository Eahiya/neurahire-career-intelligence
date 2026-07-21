// =========================================
// StudioTopbarV3.jsx — Minimal 50px Floating Chrome
// =========================================
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download, RotateCcw, Command, ChevronDown, Check, Zap, FileText, Eye, Paintbrush, Link, Wand2, Target, Briefcase
} from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { toast } from 'react-hot-toast';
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
  { id: 'modern',    label: 'Modern' },
];

const escHtml = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Build a clean, Word-openable HTML document from the structured resume model.
function buildResumeDocHtml(data, design, title) {
  const accent = design?.accentColor || '#1f2937';
  const layout = Array.isArray(data.layout) && data.layout.length
    ? data.layout
    : ['summary', 'experience', 'skills', 'education', 'projects', 'certifications'];
  const c = data.contact || {};
  const contactLine = [c.email, c.phone, c.location, c.linkedin, c.website]
    .filter(Boolean).map(escHtml).join('&nbsp;&nbsp;•&nbsp;&nbsp;');

  const sectionTitle = (t) =>
    `<h2 style="font-size:12pt;color:${accent};border-bottom:1px solid #999;text-transform:uppercase;letter-spacing:1px;margin:16pt 0 6pt;">${escHtml(t)}</h2>`;

  const parts = [];
  parts.push(`<h1 style="font-size:20pt;margin:0 0 2pt;">${escHtml(c.name || 'Your Name')}</h1>`);
  if (c.title || c.tagline) parts.push(`<div style="font-size:12pt;color:${accent};margin-bottom:4pt;">${escHtml(c.title || c.tagline)}</div>`);
  if (contactLine) parts.push(`<div style="font-size:9.5pt;color:#444;margin-bottom:8pt;">${contactLine}</div>`);

  const bulletText = (b) => (typeof b === 'string' ? b : (b?.text || ''));
  const renderers = {
    summary: () => data.summary ? sectionTitle('Summary') + `<p style="font-size:10.5pt;line-height:1.5;margin:0;">${escHtml(data.summary)}</p>` : '',
    experience: () => {
      if (!data.experience?.length) return '';
      let h = sectionTitle('Experience');
      data.experience.forEach((e) => {
        h += `<div style="margin-bottom:8pt;"><div style="font-weight:bold;font-size:10.5pt;">${escHtml(e.title || '')}${e.company ? ` — ${escHtml(e.company)}` : ''}</div>`;
        if (e.duration) h += `<div style="font-size:9pt;color:#666;">${escHtml(e.duration)}</div>`;
        const bl = (e.bullets || []).map(bulletText).filter((t) => t && !t.startsWith('[HIDDEN]'));
        if (bl.length) { h += '<ul style="margin:2pt 0 0;padding-left:16pt;">'; bl.forEach((t) => { h += `<li style="font-size:10pt;line-height:1.4;">${escHtml(t)}</li>`; }); h += '</ul>'; }
        h += '</div>';
      });
      return h;
    },
    skills: () => {
      if (!data.skills?.length) return '';
      let h = sectionTitle('Skills');
      data.skills.forEach((s) => {
        if (typeof s === 'string') { h += `<div style="font-size:10pt;">${escHtml(s)}</div>`; return; }
        h += `<div style="font-size:10pt;margin-bottom:2pt;">${s.category ? `<b>${escHtml(s.category)}:</b> ` : ''}${escHtml(s.items || '')}</div>`;
      });
      return h;
    },
    education: () => {
      if (!data.education?.length) return '';
      let h = sectionTitle('Education');
      data.education.forEach((e) => { h += `<div style="margin-bottom:4pt;font-size:10.5pt;"><b>${escHtml(e.degree || '')}</b>${e.institution ? ` — ${escHtml(e.institution)}` : ''}${e.year ? ` <span style="color:#666;">(${escHtml(e.year)})</span>` : ''}</div>`; });
      return h;
    },
    projects: () => {
      if (!data.projects?.length) return '';
      let h = sectionTitle('Projects');
      data.projects.forEach((p) => {
        h += `<div style="margin-bottom:6pt;font-size:10.5pt;"><b>${escHtml(p.name || '')}</b>${p.tech ? ` — <span style="color:#666;">${escHtml(p.tech)}</span>` : ''}`;
        const bl = (p.bullets || []).filter(Boolean);
        if (bl.length) { h += '<ul style="margin:2pt 0 0;padding-left:16pt;">'; bl.forEach((b) => { h += `<li style="font-size:10pt;">${escHtml(b)}</li>`; }); h += '</ul>'; }
        h += '</div>';
      });
      return h;
    },
    certifications: () => {
      if (!data.certifications?.length) return '';
      let h = sectionTitle('Certifications');
      data.certifications.forEach((cc) => { h += `<div style="font-size:10pt;margin-bottom:2pt;">${escHtml(cc.name || '')}${cc.issuer ? ` — ${escHtml(cc.issuer)}` : ''}${cc.year ? ` (${escHtml(cc.year)})` : ''}</div>`; });
      return h;
    },
  };
  layout.forEach((key) => { if (renderers[key]) parts.push(renderers[key]()); });

  const fontFamily = design?.fontFamily || 'Calibri';
  return `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>${escHtml(title)}</title></head><body style="font-family:'${fontFamily}',Calibri,Arial,sans-serif;color:#111;">${parts.join('')}</body></html>`;
}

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

export default function StudioTopbarV3({ canvasRef, activeLeftTab, setActiveLeftTab }) {
  const {
    resumeData,
    updateSection,
    autoSaved,
    liveScore,
    isScoring,
    focusMode,
    activeTemplate,
    setActiveTemplate,
    resetWorkspace,
    setShowCommandPalette,
    activeDocument,
    setActiveDocument,
    isRecruiterMode,
    setIsRecruiterMode,
    importData,
    isDesignPanelOpen,
    setIsDesignPanelOpen,
    design,
    setDesign,
    isTailoringPanelOpen,
    setIsTailoringPanelOpen,
    isHeatmapActive,
    setIsHeatmapActive,
  } = useResumeStudio();

  const [toneOpen, setToneOpen]         = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const [exportOpen, setExportOpen]     = useState(false);
  const [atsInsightsOpen, setAtsInsightsOpen] = useState(false);
  const [isMagicFitting, setIsMagicFitting] = useState(false);

  // Close dropdowns on outside click
  const closeAll = () => { setToneOpen(false); setTemplateOpen(false); setExportOpen(false); };

  const docName = [resumeData.contact?.name, resumeData.targetRole]
    .filter(Boolean)
    .join(' — ') || 'Untitled Resume';

  const activeTone = resumeData.tone || 'professional';

  const handleMagicFit = async () => {
    if (!canvasRef?.current) return;
    
    // An A4 page is roughly 1122px high at 96dpi. We use 1120 for a slight safety margin.
    const MAX_PAGE_HEIGHT = 1120;
    
    if (canvasRef.current.offsetHeight <= MAX_PAGE_HEIGHT) {
      toast.success("Resume already fits on one page perfectly!", { icon: '✨' });
      return;
    }

    setIsMagicFitting(true);
    const tid = toast.loading("Magic Fit: Calculating optimal layout...");
    
    let currentDesign = { ...design };
    
    // Helper to step and wait for React/DOM flush
    const step = (newDesign) => {
      return new Promise(resolve => {
        setDesign(newDesign);
        // Wait for React to re-render and ResizeObserver to fire (using slightly longer timeout to be safe)
        setTimeout(() => {
          resolve(canvasRef.current.offsetHeight);
        }, 150);
      });
    };

    try {
      while (true) {
        // Decrease properties incrementally
        let modified = false;
        if (currentDesign.margins > 24) {
          currentDesign = { ...currentDesign, margins: currentDesign.margins - 4 };
          modified = true;
        } else if (currentDesign.lineHeight > 1.25) {
          currentDesign = { ...currentDesign, lineHeight: Math.max(1.25, currentDesign.lineHeight - 0.05) };
          modified = true;
        } else if (currentDesign.fontSize > 10.5) {
          currentDesign = { ...currentDesign, fontSize: Math.max(10.5, currentDesign.fontSize - 0.5) };
          modified = true;
        } 

        if (!modified) {
          toast.error("Content is too large to safely fit on one page.", { id: tid });
          break;
        }

        const currentHeight = await step(currentDesign);
        
        if (currentHeight <= MAX_PAGE_HEIGHT) {
          toast.success("Perfectly fitted to 1 page!", { id: tid, icon: '✨' });
          break;
        }
      }
    } catch (err) {
      toast.dismiss(tid);
    } finally {
      setIsMagicFitting(false);
    }
  };

  const handleExport = async () => {
    const toastId = toast.loading('Preparing high-fidelity vector PDF...');
    
    // Find the document
    const element = document.querySelector('.v3-document');
    if (!element) {
      toast.error('Resume document not found!');
      return;
    }

    // 1. Create a hidden iframe
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    // 2. Write basic HTML to iframe
    const iframeDoc = iframe.contentWindow.document;
    iframeDoc.open();
    iframeDoc.write(`<html class="light"><head><title>${docName.replace(/[^a-z0-9\s]/gi, '')}</title>`);
    
    // 3. Copy all style tags and links from parent document
    const styleTags = document.querySelectorAll('style, link[rel="stylesheet"]');
    styleTags.forEach(tag => {
      iframeDoc.write(tag.outerHTML);
    });

    // Add specific print override styles
    iframeDoc.write(`
      <style>
        @page { size: letter portrait; margin: 0; }
        html, body { 
          margin: 0; 
          padding: 0; 
          background: white !important; 
          color-scheme: light !important;
          -webkit-print-color-adjust: exact; 
          print-color-adjust: exact; 
        }
        .studio-v3-root {
          position: relative !important;
          overflow: visible !important;
          display: block !important;
          height: auto !important;
          background: white !important;
          top: 0 !important;
        }
        .v3-document { 
          box-shadow: none !important; 
          margin: 0 !important; 
          width: 850px !important;
          min-width: 850px !important;
          max-width: 850px !important;
          transform: none !important;
          padding: 60px 72px 90px !important;
          box-sizing: border-box !important;
          background-color: white !important; /* Force pristine white */
          color: black !important;            /* Force absolute black text */
        }
        /* Hide all UI buttons, hidden bullets, and screen-only page guides */
        .v3-doc-add-btn, .v3-drag-handle, .v3-doc-entry-remove, .v3-bullet-add-btn, .v3-contact-icon, .v3-bullet-hidden-block, .v3-page-break, .v3-page-count {
          display: none !important;
        }
        
        /* Flatten inputs */
        input, textarea { 
          border: none !important; 
          background: transparent !important; 
          resize: none !important; 
          outline: none !important; 
          color: black !important; 
          width: 100% !important;
          box-sizing: border-box !important;
          white-space: pre-wrap !important;
        }
        ::placeholder { color: transparent !important; }
        
        /* Flatten skills to pure text */
        .v3-skill-chip {
          background: transparent !important;
          border: none !important;
          padding: 0 !important;
          color: black !important;
        }
        .v3-skill-chip::after { content: " · "; color: black; }
        .v3-skill-chip:last-child::after { content: ""; }
        
        /* Flex Stability */
        .v3-doc-entry-meta, .v3-skill-group-row { flex-wrap: nowrap !important; }
        .v3-doc-entry-left, .v3-skill-items-textarea { flex: 1 1 100% !important; min-width: 0 !important; }
        .v3-doc-entry-right, .v3-skill-category-input { flex-shrink: 0 !important; }
        .v3-skill-category-input { width: 140px !important; }

        /* === RHYTHM & COMPOSITION HARDENING === */
        
        /* 1. Strip Interactive Buffers from Bullets */
        .v3-bullet-block {
          padding: 0 !important;
          margin: 0 !important;
          gap: 8px !important;
          background: transparent !important;
        }
        .v3-bullet-dot {
          margin-top: 7px !important;
        }
        
        /* 2. Standardize Vertical Density */
        .v3-doc-section {
          margin-bottom: 18px !important;
        }
        .v3-doc-section-title {
          padding-top: 0 !important;
          margin-top: 8px !important;
          margin-bottom: 0 !important;
          padding-bottom: 4px !important;
        }
        .v3-doc-entry {
          margin-bottom: 10px !important;
          padding-bottom: 10px !important;
        }
        .v3-doc-entry-meta {
          margin-bottom: 2px !important;
        }
        .v3-doc-bullets {
          margin-top: 4px !important;
          gap: 3px !important;
        }
        
        /* 3. Typography Rhythm */
        .v3-bullet-textarea,
        .v3-doc-summary-textarea,
        .v3-doc-entry-title,
        .v3-doc-entry-company,
        .v3-doc-entry-duration,
        .v3-doc-entry-location,
        .v3-skill-category-input,
        .v3-skill-items-textarea {
          line-height: 1.5 !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .v3-doc-summary-textarea {
          border-left: none !important;
        }

        /* 4. Header Alignment Engine */
        .v3-doc-header {
          margin-bottom: 20px !important;
          padding-bottom: 0 !important;
        }
        .v3-doc-contact-sep {
          margin: 0 6px !important;
        }
      </style>
    `);
    iframeDoc.write('</head><body>');
    
    // 4. Clone the resume element to avoid modifying the active DOM
    const clone = element.cloneNode(true);
    // Remove the recruiter mode class if active so inputs are visible
    clone.classList.remove('recruiter-mode-active');
    
    // IMPORTANT: Since inputs don't clone their values via cloneNode, we must sync them
    const originalTextareas = element.querySelectorAll('textarea');
    const clonedTextareas = clone.querySelectorAll('textarea');
    originalTextareas.forEach((t, i) => clonedTextareas[i].value = t.value);
    
    const originalInputs = element.querySelectorAll('input');
    const clonedInputs = clone.querySelectorAll('input');
    originalInputs.forEach((t, i) => clonedInputs[i].value = t.value);

    // Append to iframe wrapped in .studio-v3-root to reconnect CSS variables
    const wrapperDiv = iframeDoc.createElement('div');
    wrapperDiv.className = 'studio-v3-root';
    wrapperDiv.appendChild(clone);
    iframeDoc.body.appendChild(wrapperDiv);

    iframeDoc.write('</body></html>');
    iframeDoc.close();

    // 5. Wait for iframe to render, then print
    iframe.onload = () => {
      toast.dismiss(toastId);
      toast.success('Ready! Please select "Save as PDF"');
      setTimeout(() => {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
        // Clean up
        setTimeout(() => document.body.removeChild(iframe), 1000);
      }, 500);
    };
  };

  const handleExportDocx = () => {
    try {
      const html = buildResumeDocHtml(resumeData, design, docName);
      const blob = new Blob(['﻿', html], { type: 'application/msword' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${docName.replace(/[^a-z0-9\s-]/gi, '').trim() || 'resume'}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success('Word document downloaded (.doc)');
    } catch (e) {
      toast.error('Word export failed.');
    }
  };

  // Let the command palette (⌘K → Export PDF) trigger the real export
  useEffect(() => {
    const onExport = () => handleExport();
    window.addEventListener('nh:studio-export-pdf', onExport);
    return () => window.removeEventListener('nh:studio-export-pdf', onExport);
  }, []);

  // Real, debounced ATS score from context (null until first computed)
  const currentScore = liveScore ? Math.round(liveScore.ats_score ?? liveScore.final_score ?? 0) : null;
  const scoreColor = currentScore == null ? '#94a3b8' : currentScore > 80 ? '#10b981' : currentScore > 60 ? '#f59e0b' : '#ef4444';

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
          {/* Magic Fit Button */}
          {activeDocument === 'resume' && (
            <button 
              className="v3-topbar-btn v3-topbar-btn-primary" 
              onClick={handleMagicFit}
              disabled={isMagicFitting}
              style={{
                background: 'rgba(99, 102, 241, 0.15)',
                border: '1px solid rgba(99, 102, 241, 0.4)',
                color: '#e0e7ff',
                boxShadow: '0 0 15px rgba(99, 102, 241, 0.15)',
                opacity: isMagicFitting ? 0.7 : 1
              }}
              title="Mathematically adjust margins and font size to perfectly fit 1 page"
            >
              <Wand2 size={13} className={isMagicFitting ? 'spin-anim' : ''} />
              <span className="v3-hide-mobile">{isMagicFitting ? 'Fitting...' : 'Magic Fit'}</span>
            </button>
          )}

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
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--v3-text-hi)' }}>ATS {currentScore == null ? (isScoring ? '…' : '—') : currentScore}</span>
          </div>
        </div>


        {/* RIGHT — Controls */}
        <div className="v3-topbar-center v3-doc-switcher" style={{ pointerEvents: 'auto', display: 'flex', gap: '4px', background: 'var(--v3-bg)', padding: '4px', borderRadius: '8px', border: '1px solid var(--v3-border)', marginRight: 'auto', marginLeft: '16px' }}>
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

          {/* Target JD Panel Toggle */}
          <button
            className={`v3-topbar-btn ${activeLeftTab === 'ai' ? 'active' : ''}`}
            onClick={() => setActiveLeftTab('ai')}
            style={{
              color: activeLeftTab === 'ai' ? '#fff' : 'var(--v3-text-chrome)',
              background: activeLeftTab === 'ai' ? 'rgba(99,102,241,0.85)' : 'transparent',
              border: '1px solid rgba(99,102,241,0.2)',
              marginRight: '4px',
              padding: '0.4rem 0.6rem'
            }}
            title="AI Tools & Target JD"
          >
            <Target size={14} />
          </button>

          {/* Design Panel Toggle */}
          <button
            className={`v3-topbar-btn ${activeLeftTab === 'design' ? 'active' : ''}`}
            onClick={() => setActiveLeftTab('design')}
            style={{
              color: activeLeftTab === 'design' ? '#fff' : 'var(--v3-text-chrome)',
              background: activeLeftTab === 'design' ? 'rgba(99,102,241,0.85)' : 'transparent',
              border: '1px solid rgba(99,102,241,0.2)',
              marginRight: '4px',
              padding: '0.4rem 0.6rem'
            }}
            title="Design Settings"
          >
            <Paintbrush size={14} />
          </button>

          {/* Heatmap Toggle */}
          <button
            className={`v3-topbar-btn ${isHeatmapActive ? 'active' : ''}`}
            onClick={() => setIsHeatmapActive(!isHeatmapActive)}
            style={{ 
              color: isHeatmapActive ? '#fff' : '#f43f5e', 
              background: isHeatmapActive ? '#f43f5e' : 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.2)',
              marginRight: '4px',
              padding: '0.4rem 0.6rem'
            }}
            title="Recruiter Eye-Tracking Heatmap"
          >
            <Eye size={14} />
          </button>

          {/* Recruiter View Toggle */}
          <button
            className={`v3-topbar-btn ${isRecruiterMode ? 'active' : ''}`}
            onClick={() => setIsRecruiterMode(!isRecruiterMode)}
            style={{ 
              color: isRecruiterMode ? '#fff' : '#818cf8', 
              background: isRecruiterMode ? '#818cf8' : 'rgba(129, 140, 248, 0.1)',
              border: '1px solid rgba(129, 140, 248, 0.2)',
              marginLeft: '4px',
              marginRight: '8px',
              padding: '0.4rem 0.6rem'
            }}
            title="Recruiter Analysis Mode"
          >
            <Briefcase size={14} />
          </button>

          {/* Import Button */}
          <button
            className="v3-topbar-btn"
            onClick={() => {
              if (window.confirm('Importing a new PDF will overwrite your current workspace. Continue?')) {
                const fileInput = document.createElement('input');
                fileInput.type = 'file';
                fileInput.accept = 'application/pdf';
                fileInput.onchange = async (e) => {
                  const file = e.target.files[0];
                  if (!file) return;
                  const toastId = toast.loading("NeuraHire AI Extracting...");
                  try {
                    const { importResumeFromPDF } = await import('../../utils/studioAPI');
                    const parsedData = await importResumeFromPDF(file);
                    importData(parsedData); // Use from context
                    toast.success("Resume imported successfully!");
                  } catch (err) {
                    toast.error("Failed to import resume.");
                  } finally {
                    toast.dismiss(toastId);
                  }
                };
                fileInput.click();
              }
            }}
            style={{ 
              background: 'rgba(255, 255, 255, 0.05)', 
              color: 'var(--v3-text-hi)', 
              border: '1px solid rgba(255, 255, 255, 0.1)',
              marginRight: '8px'
            }}
            title="Import PDF Resume"
          >
            <FileText size={13} />
            Import
          </button>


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
                    { id: 'docx', label: 'Export as Word (.doc)' }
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
