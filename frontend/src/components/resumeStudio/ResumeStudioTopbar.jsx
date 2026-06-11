import React from 'react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { Brain, CheckCircle2, RotateCcw } from 'lucide-react';

export default function ResumeStudioTopbar() {
  const { resumeData, autoSaved, resetWorkspace } = useResumeStudio();

  return (
    <header className="studio-topbar">
      <div className="topbar-left">
        <div className="topbar-brand">
          <Brain size={16} className="topbar-brand-icon" />
          <span className="topbar-brand-name">ResumeStudio V2</span>
        </div>
        <div className="topbar-divider" />
        <div className="topbar-meta">
          <span className="topbar-role">
            {resumeData.contact?.name || 'Untitled'} — {resumeData.targetRole || 'No role set'}
          </span>
          {autoSaved && (
            <span className="topbar-autosaved fade-in">
              <CheckCircle2 size={11} /> Saved
            </span>
          )}
        </div>
      </div>
      <div className="topbar-actions">
        <button className="rs-btn rs-btn--ghost text-red-400 hover:bg-red-500/10" onClick={resetWorkspace}>
          <RotateCcw size={14} /> Reset
        </button>
      </div>
    </header>
  );
}
