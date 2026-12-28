// =========================================
// src/components/resumeStudio/StudioSidebar.jsx
// Left Sidebar — Sections, Templates, Versions, AI Tools
// =========================================

import { useState } from 'react';
import {
  User,
  Briefcase,
  BookOpen,
  Star,
  Code,
  Award,
  Layout,
  History,
  ChevronRight,
  Clock,
  RotateCcw,
  Sparkles,
  FileText,
  Layers,
  Loader2,
} from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { importResumeFromPDF } from '../../utils/studioAPI';

const SECTIONS = [
  { id: 'contact',        label: 'Contact',        icon: User },
  { id: 'summary',        label: 'Summary',         icon: FileText },
  { id: 'experience',     label: 'Experience',      icon: Briefcase },
  { id: 'skills',         label: 'Skills',          icon: Star },
  { id: 'education',      label: 'Education',       icon: BookOpen },
  { id: 'projects',       label: 'Projects',        icon: Code },
  { id: 'certifications', label: 'Certifications',  icon: Award },
];

const TEMPLATES = [
  { id: 'classic',   label: 'Classic',      desc: 'Clean & Professional' },
  { id: 'minimal',   label: 'Minimal ATS',  desc: 'Optimized for bots' },
  { id: 'technical', label: 'Technical',    desc: 'Engineering focused' },
  { id: 'startup',   label: 'Startup',      desc: 'Dynamic & bold' },
  { id: 'executive', label: 'Executive',    desc: 'Senior leadership' },
];

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'executive',    label: 'Executive' },
  { id: 'technical',    label: 'Technical' },
  { id: 'minimal',      label: 'Minimal' },
  { id: 'startup',      label: 'Startup' },
  { id: 'leadership',   label: 'Leadership' },
  { id: 'product',      label: 'Product' },
];

// ─── Section Navigator ────────────────────────────────
function SectionNav({ activeSection, onNavigate }) {
  const { importData } = useResumeStudio();
  const [isImporting, setIsImporting] = useState(false);

  const scrollToSection = (id) => {
    onNavigate(id);
    const el = document.getElementById(`section-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsImporting(true);
    try {
      const parsedData = await importResumeFromPDF(file);
      importData(parsedData);
    } catch (err) {
      console.error(err);
      alert("Failed to import resume. Ensure it is a valid PDF.");
    } finally {
      setIsImporting(false);
      e.target.value = ''; // Reset input
    }
  };

  return (
    <div className="sidebar-group">
      <div className="sidebar-group-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span><Layers size={12} style={{marginRight: '4px'}}/> Sections</span>
        <input 
          type="file" 
          id="sidebar-import-input" 
          accept="application/pdf" 
          style={{ display: 'none' }} 
          onChange={handleFileChange} 
        />
        <button 
          onClick={() => document.getElementById('sidebar-import-input').click()}
          style={{ background: 'transparent', border: 'none', color: '#818cf8', cursor: 'pointer', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
          disabled={isImporting}
        >
          {isImporting ? <Loader2 size={10} className="spinner" /> : <FileText size={10} />}
          {isImporting ? 'Parsing...' : 'Import'}
        </button>
      </div>
      <nav className="section-nav">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`section-nav-item ${activeSection === id ? 'section-nav-item--active' : ''}`}
            onClick={() => scrollToSection(id)}
          >
            <Icon size={14} className="section-nav-icon" />
            <span>{label}</span>
            <ChevronRight size={12} className="section-nav-arrow" />
          </button>
        ))}
      </nav>
    </div>
  );
}

// ─── Template Picker ──────────────────────────────────
function TemplatePicker({ activeTemplate, onSelect }) {
  return (
    <div className="sidebar-group">
      <div className="sidebar-group-label">
        <Layout size={12} /> Template
      </div>
      <div className="template-list">
        {TEMPLATES.map(t => (
          <button
            key={t.id}
            className={`template-item ${activeTemplate === t.id ? 'template-item--active' : ''}`}
            onClick={() => onSelect(t.id)}
          >
            <div className="template-thumb">
              <div className="template-thumb-bar" />
              <div className="template-thumb-bar template-thumb-bar--short" />
              <div className="template-thumb-bar" />
              <div className="template-thumb-bar template-thumb-bar--short" />
            </div>
            <div className="template-info">
              <span className="template-name">{t.label}</span>
              <span className="template-desc">{t.desc}</span>
            </div>
            {activeTemplate === t.id && (
              <div className="template-active-dot" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── AI Tone Switcher ─────────────────────────────────
function ToneSwitcher({ activeTone, onSelect }) {
  return (
    <div className="sidebar-group">
      <div className="sidebar-group-label">
        <Sparkles size={12} /> AI Tone
      </div>
      <div className="rs-segmented-control">
        {TONES.map(t => (
          <button
            key={t.id}
            className={`rs-segmented-chip ${activeTone === t.id ? 'rs-segmented-chip--active' : ''}`}
            onClick={() => onSelect(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Version History ──────────────────────────────────
function VersionHistoryPanel({ versions, onRestore, onSave }) {
  return (
    <div className="sidebar-group">
      <div className="sidebar-group-label">
        <History size={12} /> Version History
      </div>
      <button className="rs-btn rs-btn--secondary" onClick={onSave} style={{ width: '100%', marginBottom: '1rem' }}>
        <Clock size={13} /> Save Snapshot
      </button>
      <div className="version-list">
        {versions.length === 0 && (
          <div className="version-empty">No saved versions yet.</div>
        )}
        {[...versions].reverse().map((v) => (
          <div className="version-item" key={v.id}>
            <div className="version-item-info">
              <span className="version-item-label">{v.label}</span>
              <span className="version-item-time">{v.time}</span>
            </div>
            <button
              className="version-restore-btn"
              onClick={() => onRestore(v)}
              title="Restore this version"
            >
              <RotateCcw size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Sidebar ─────────────────────────────────────
export default function StudioSidebar({
  activeSection,
  activeTemplate,
  activeTone,
  versions,
  onNavigate,
  onTemplateSelect,
  onToneSelect,
  onVersionRestore,
  onVersionSave,
  activeTab,
  onTabChange,
}) {
  const tabs = [
    { id: 'sections',  label: 'Sections',  icon: Layers },
    { id: 'templates', label: 'Templates', icon: Layout },
    { id: 'versions',  label: 'Versions',  icon: History },
  ];

  return (
    <aside className="studio-sidebar">
      {/* Sidebar Tabs */}
      <div className="sidebar-tabs">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`sidebar-tab ${activeTab === id ? 'sidebar-tab--active' : ''}`}
            onClick={() => onTabChange(id)}
            title={label}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="sidebar-content">
        {activeTab === 'sections' && (
          <>
            <SectionNav activeSection={activeSection} onNavigate={onNavigate} />
            <ToneSwitcher activeTone={activeTone} onSelect={onToneSelect} />
          </>
        )}
        {activeTab === 'templates' && (
          <TemplatePicker activeTemplate={activeTemplate} onSelect={onTemplateSelect} />
        )}
        {activeTab === 'versions' && (
          <VersionHistoryPanel
            versions={versions}
            onRestore={onVersionRestore}
            onSave={onVersionSave}
          />
        )}
      </div>
    </aside>
  );
}
