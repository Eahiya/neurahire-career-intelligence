import React from 'react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import ResumeSectionRenderer from './ResumeSectionRenderer';
import { User, FileText, Briefcase, Star, BookOpen } from 'lucide-react';

const SECTIONS = [
  { id: 'contact', icon: User, label: 'Contact' },
  { id: 'summary', icon: FileText, label: 'Summary' },
  { id: 'experience', icon: Briefcase, label: 'Experience' },
  { id: 'skills', icon: Star, label: 'Skills' },
  { id: 'education', icon: BookOpen, label: 'Education' },
];

export default function ResumeEditorPanel() {
  const { activeSection, setActiveSection } = useResumeStudio();

  return (
    <div className="rs-editor-panel">
      <div className="rs-editor-nav">
        {SECTIONS.map(s => (
          <button 
            key={s.id} 
            className={`rs-editor-nav-btn ${activeSection === s.id ? 'active' : ''}`}
            onClick={() => setActiveSection(s.id)}
          >
            <s.icon size={15}/>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      <div className="rs-editor-content scrollable">
        <ResumeSectionRenderer />
      </div>
    </div>
  );
}
