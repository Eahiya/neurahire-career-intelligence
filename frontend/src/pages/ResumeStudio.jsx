// =========================================
// ResumeStudio.jsx — V3 Page Root
// =========================================
import React from 'react';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { ResumeStudioProvider, useResumeStudio } from '../context/ResumeStudioContext';
import ImportWizard from '../components/resumeStudio/ImportWizard';
import StudioWorkspaceV3 from '../components/resumeStudio/StudioWorkspaceV3';
import '../styles/studio-v3.css';

function StudioOrchestrator() {
  const { resumeData } = useResumeStudio();
  const isSetup = !resumeData.targetRole;

  return (
    <div className="studio-v3-root">
      <AnimatePresence mode="wait">
        {isSetup ? (
          <motion.div
            key="setup"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            style={{ position: 'absolute', inset: 0, zIndex: 10 }}
          >
            <ImportWizard />
          </motion.div>
        ) : (
          <motion.div
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ width: '100%', height: '100%' }}
          >
            <StudioWorkspaceV3 />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ResumeStudio() {
  return (
    <ResumeStudioProvider>

      <StudioOrchestrator />
    </ResumeStudioProvider>
  );
}