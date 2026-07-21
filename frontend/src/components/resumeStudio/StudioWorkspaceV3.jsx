// =========================================
// StudioWorkspaceV3.jsx — Split Screen Layout
// =========================================
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import StudioTopbarV3 from './StudioTopbarV3';
import ResumeCanvas from './ResumeCanvas';
import CoverLetterCanvas from './CoverLetterCanvas';
import ResumeEditorPanel from './ResumeEditorPanel';
import DesignSidebar from './DesignSidebar';
import JDTailoringPanel from './JDTailoringPanel';
import AmbientAILayer from './AmbientAILayer';
import RecruiterHeatmapOverlay from './RecruiterHeatmapOverlay';
import ImportResumeOverlay from './ImportResumeOverlay';
import CommandPalette from './CommandPalette';

export default function StudioWorkspaceV3() {
  const {
    resumeData,
    updateResumeData,
    activeTemplate,
    focusMode,
    design,
    activeDocument,
    isHeatmapActive,
  } = useResumeStudio();

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [docScale, setDocScale] = useState(1);
  const [activeLeftTab, setActiveLeftTab] = useState('edit'); // 'edit', 'design', 'ai'

  // ─── True WYSIWYG Scale Observer ───────────────────────
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const availableWidth = entry.contentRect.width;
        // 850 is document width, 60 is visual buffer padding
        const targetScale = (availableWidth - 60) / 850;
        setDocScale(targetScale > 1 ? 1 : targetScale);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`v3-workspace-split ${focusMode ? 'focus-mode' : ''}`}>
      
      {/* LEFT PANE */}
      <div className="v3-split-left">
        <div className="v3-left-topbar">
          <div className="v3-topbar-brand">
            <div className="v3-topbar-logo-r">R</div>
            <div className="v3-doc-info">
              <span className="v3-doc-icon">📄</span>
              <span className="v3-doc-name">{resumeData.contact?.name || 'Untitled'}</span>
              <span className="v3-doc-edit-icon">✏️</span>
            </div>
          </div>
          
          <div className="v3-left-tabs">
            <button 
              className={`v3-tab-btn ${activeLeftTab === 'edit' ? 'active' : ''}`}
              onClick={() => setActiveLeftTab('edit')}
            >
              T Edit
            </button>
            <button 
              className={`v3-tab-btn ${activeLeftTab === 'design' ? 'active' : ''}`}
              onClick={() => setActiveLeftTab('design')}
            >
              🎨 Design
            </button>
            <button 
              className={`v3-tab-btn ai-tab ${activeLeftTab === 'ai' ? 'active' : ''}`}
              onClick={() => setActiveLeftTab('ai')}
            >
              ✨ AI <span className="new-badge">NEW</span>
            </button>
          </div>
        </div>

        <div className="v3-left-content scrollable">
          {activeLeftTab === 'edit' && <ResumeEditorPanel />}
          {activeLeftTab === 'design' && <DesignSidebar inline />}
          {activeLeftTab === 'ai' && (
            <div className="v3-ai-panels-container" style={{ height: '100%' }}>
               <JDTailoringPanel />
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANE */}
      <div className="v3-split-right">
        {/* We use the modified StudioTopbarV3 for the right pane tools (Template, Fit, Zoom, etc.) */}
        <StudioTopbarV3 
          canvasRef={canvasRef} 
          activeLeftTab={activeLeftTab} 
          setActiveLeftTab={setActiveLeftTab} 
        />

        <div className="v3-canvas-area" ref={containerRef}>
          <div 
            className="v3-document-wrapper"
            style={{ transform: `scale(${docScale})` }}
          >
            <motion.div
              key={activeDocument}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeDocument === 'resume' ? (
                <ResumeCanvas
                  resumeData={resumeData}
                  onUpdate={updateResumeData}
                  canvasRef={canvasRef}
                  template={activeTemplate}
                  design={design}
                />
              ) : (
                <CoverLetterCanvas />
              )}
              <RecruiterHeatmapOverlay active={isHeatmapActive} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Overlays */}
      <ImportResumeOverlay />
      <AmbientAILayer />
      <CommandPalette />
    </div>
  );
}
