// =========================================
// StudioWorkspaceV3.jsx — Fullscreen Creative Shell
// =========================================
import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import StudioTopbarV3 from './StudioTopbarV3';
import ResumeCanvas from './ResumeCanvas';
import FloatingAIToolbar from './FloatingAIToolbar';
import CommandPalette from './CommandPalette';
import AmbientAILayer from './AmbientAILayer';
import KeywordIntelligencePanel from './KeywordIntelligencePanel';
import JDTailoringPanel from './JDTailoringPanel';
import ContentIntelligencePanel from './ContentIntelligencePanel';
import CoverLetterCanvas from './CoverLetterCanvas';
import RecruiterIntelligencePanel from './RecruiterIntelligencePanel';
import ImportResumeOverlay from './ImportResumeOverlay';
import DesignSidebar from './DesignSidebar';
import RecruiterHeatmapOverlay from './RecruiterHeatmapOverlay';

export default function StudioWorkspaceV3() {
  const {
    resumeData,
    updateResumeData,
    activeTemplate,
    focusMode,
    design,
    activeDocument,
    isTailoringPanelOpen,
    isContentPanelOpen,
    isRecruiterMode,
    isDesignPanelOpen,
    isHeatmapActive,
  } = useResumeStudio();

  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [docScale, setDocScale] = useState(1);

  // ─── True WYSIWYG Scale Observer ───────────────────────
  // Automatically scales the fixed 850px document down to fit laptops/mobile
  // without EVER changing its internal text wrapping.
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const availableWidth = entry.contentRect.width;
        // 850 is document width, 80 is visual buffer padding
        const targetScale = (availableWidth - 80) / 850;
        setDocScale(targetScale > 1 ? 1 : targetScale);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`v3-workspace ${focusMode ? 'focus-mode' : ''}`}>
      {/* Minimal top chrome */}
      <StudioTopbarV3 canvasRef={canvasRef} />

      {/* Canvas scroll area */}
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
              <>
                <ResumeCanvas
                  resumeData={resumeData}
                  onUpdate={updateResumeData}
                  canvasRef={canvasRef}
                  template={activeTemplate}
                  design={design}
                />
                <RecruiterHeatmapOverlay active={isHeatmapActive} />
              </>
            ) : (
              <CoverLetterCanvas />
            )}
          </motion.div>
        </div>
      </div>
      
      {/* PDF Import Overlay */}
      <ImportResumeOverlay />

      {/* Design Sidebar — slides in from left */}
      <AnimatePresence>
        {isDesignPanelOpen && (
          <div style={{ position: 'absolute', left: 0, top: 50, bottom: 0, zIndex: 110 }}>
            <DesignSidebar />
          </div>
        )}
      </AnimatePresence>

      {/* Persistent Side Panels */}
      <AnimatePresence>
        {isTailoringPanelOpen && !isRecruiterMode && (
          <motion.div
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 340, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{ zIndex: 100, position: 'absolute', right: 0, top: 50, bottom: 0 }}
          >
            <JDTailoringPanel />
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {isContentPanelOpen && !isRecruiterMode && (
          <motion.div
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 340, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{ zIndex: 100, position: 'absolute', right: 0, top: 50, bottom: 0 }}
          >
            <ContentIntelligencePanel />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isRecruiterMode && (
          <motion.div
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{ zIndex: 100, position: 'absolute', right: 0, top: 50, bottom: 0 }}
          >
            <RecruiterIntelligencePanel />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating vertical pill (replaces sidebar) */}
      <FloatingAIToolbar />

      {/* Ambient AI score + focus toggle */}
      <AmbientAILayer />

      {/* Target Role Keyword Intelligence Panel */}
      <KeywordIntelligencePanel />

      {/* Command palette (⌘K) */}
      <CommandPalette />
    </div>
  );
}
