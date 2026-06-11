// =========================================
// StudioWorkspaceV3.jsx — Fullscreen Creative Shell
// =========================================
import React, { useRef } from 'react';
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
  } = useResumeStudio();

  const canvasRef = useRef(null);

  return (
    <div className={`v3-workspace ${focusMode ? 'focus-mode' : ''}`}>
      {/* Minimal top chrome */}
      <StudioTopbarV3 />

      {/* Canvas scroll area */}
      <div className="v3-canvas-area">
        <div className="v3-document-wrapper">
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
          </motion.div>
        </div>
      </div>

      {/* Persistent Side Panels */}
      <AnimatePresence>
        {isTailoringPanelOpen && (
          <motion.div
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 340, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{ zIndex: 100 }}
          >
            <JDTailoringPanel />
          </motion.div>
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {isContentPanelOpen && (
          <motion.div
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 340, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{ zIndex: 100 }}
          >
            <ContentIntelligencePanel />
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
