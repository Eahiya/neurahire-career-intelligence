import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { ContactEditor, SummaryEditor, ExperienceEditor, EducationEditor, SkillsEditor, ProjectsEditor, CertificationsEditor } from './ResumeSectionRenderer';
import { User, FileText, Briefcase, Star, BookOpen, ChevronDown, ChevronRight, Settings2, Rocket, Trophy } from 'lucide-react';

const SECTIONS = [
  { id: 'contact', icon: User, label: 'Personal details', Component: ContactEditor, desc: 'Keep your contact information current so hiring managers can reach you quickly.' },
  { id: 'summary', icon: FileText, label: 'Summary', Component: SummaryEditor, desc: 'Write a compelling snapshot of your experience and goals.' },
  { id: 'experience', icon: Briefcase, label: 'Experience', Component: ExperienceEditor, desc: 'Highlight your work history with achievements that show your impact.' },
  { id: 'education', icon: BookOpen, label: 'Education', Component: EducationEditor, desc: 'List your degrees and relevant coursework to showcase your academic background.' },
  { id: 'skills', icon: Star, label: 'Skills', Component: SkillsEditor, desc: 'Add technical and soft skills that match the job you\'re targeting.' },
  { id: 'projects', icon: Rocket, label: 'Projects', Component: ProjectsEditor, desc: 'Showcase key projects, open source contributions, or portfolio pieces.' },
  { id: 'certifications', icon: Trophy, label: 'Certifications', Component: CertificationsEditor, desc: 'List professional certifications, licenses, or awards.' },
];

export default function ResumeEditorPanel() {
  const { activeSection, setActiveSection, resumeData, liveScore, isScoring } = useResumeStudio();

  // Real, debounced ATS score from the backend (null until first computed)
  const score = liveScore ? Math.round(liveScore.ats_score ?? liveScore.final_score ?? 0) : null;
  const scoreColor = score == null ? '#94a3b8' : score >= 75 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#f43f5e';

  return (
    <div className="v3-accordion-editor">
      <div className="v3-editor-progress-container">
        <div className="v3-editor-progress-header">
          <span className="v3-progress-text">
            <strong style={{ color: scoreColor }}>{score == null ? (isScoring ? '…' : '—') : `${score}%`}</strong> Your resume score
          </span>
          <span className="v3-progress-action">{isScoring ? 'Scoring…' : 'ATS estimate'} <ChevronDown size={12}/></span>
        </div>
        <div className="v3-progress-track">
          <div className="v3-progress-fill" style={{ width: `${score ?? 0}%`, background: scoreColor }}></div>
        </div>
      </div>

      <div className="v3-accordion-list">
        {SECTIONS.map(section => {
          const isActive = activeSection === section.id;
          return (
            <div key={section.id} className={`v3-accordion-item ${isActive ? 'active' : ''}`}>
              <div 
                className="v3-accordion-header" 
                onClick={() => setActiveSection(isActive ? null : section.id)}
              >
                <div className="v3-accordion-header-left">
                  <section.icon size={18} className="v3-accordion-icon" />
                  <div className="v3-accordion-title-block">
                    <h4>{section.label}</h4>
                    {isActive && <p className="v3-accordion-desc">{section.desc}</p>}
                  </div>
                </div>
                <div className="v3-accordion-header-right">
                  <Settings2 size={16} className="v3-settings-icon"/>
                </div>
              </div>
              <AnimatePresence initial={false}>
                {isActive && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="v3-accordion-body-wrapper"
                    style={{ overflow: 'hidden' }}
                  >
                    <div className="v3-accordion-body">
                      <section.Component />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
