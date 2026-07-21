// =========================================
// ResumeStudio.jsx — V3 Page Root
// =========================================
import React from 'react';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence, motion } from 'framer-motion';
import { ResumeStudioProvider, useResumeStudio } from '../context/ResumeStudioContext';
import EntryScreen from '../components/resumeStudio/onboarding/EntryScreen';
import PersonalDetailsWizard from '../components/resumeStudio/onboarding/PersonalDetailsWizard';
import TemplateSelection from '../components/resumeStudio/onboarding/TemplateSelection';
import GuidedResumeBuilder from '../components/resumeStudio/onboarding/GuidedResumeBuilder';
import StudioWorkspaceV3 from '../components/resumeStudio/StudioWorkspaceV3';
import '../styles/studio-v3.css';

function StudioOrchestrator() {
  const { onboardingPhase } = useResumeStudio();

  const renderPhase = () => {
    switch (onboardingPhase) {
      case 'entry': return <EntryScreen />;
      case 'personal': return <PersonalDetailsWizard />;
      case 'template': return <TemplateSelection />;
      case 'guided': return <GuidedResumeBuilder />;
      case 'studio': return <StudioWorkspaceV3 />;
      default: return <EntryScreen />;
    }
  };

  return (
    <div className="studio-v3-root">
      <AnimatePresence mode="wait">
        <motion.div
          key={onboardingPhase}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.25 }}
          style={onboardingPhase === 'studio' ? { width: '100%', height: '100%' } : { position: 'absolute', inset: 0, zIndex: 10 }}
        >
          {renderPhase()}
        </motion.div>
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