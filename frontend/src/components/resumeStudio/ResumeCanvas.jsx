// =========================================
// ResumeCanvas.jsx — V3 Document-First Canvas
// Premium inline editing directly on the resume page
// =========================================

import React, { useRef, useEffect, useCallback } from 'react';
import {
  Plus, Trash2, Mail, Phone, MapPin, Globe, Linkedin, GripVertical
} from 'lucide-react';
import { Reorder } from 'framer-motion';
import BulletBlock from './BulletBlock';
import { genId } from '../../utils/studioAPI';

// ─── Auto-resize textarea ─────────────────────────────────
function AutoTextarea({ value, onChange, placeholder, className, minRows = 1, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = ref.current.scrollHeight + 'px';
    }
  }, [value]);
  return (
    <textarea
      ref={ref}
      className={className}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={minRows}
      {...rest}
    />
  );
}

// ─── Auto-resize input (grows with content) ───────────────
function AutoInput({ value, onChange, placeholder, className, ...rest }) {
  const spanRef = useRef(null);
  const inputRef = useRef(null);
  useEffect(() => {
    if (spanRef.current && inputRef.current) {
      inputRef.current.style.width = (spanRef.current.offsetWidth + 4) + 'px';
    }
  }, [value]);
  return (
    <span style={{ position: 'relative', display: 'inline-block', minWidth: 40 }}>
      <span
        ref={spanRef}
        style={{
          position: 'absolute', visibility: 'hidden', whiteSpace: 'pre',
          fontSize: 'inherit', fontWeight: 'inherit', fontFamily: 'inherit',
          letterSpacing: 'inherit',
        }}
      >
        {value || placeholder || ' '}
      </span>
      <input
        ref={inputRef}
        className={className}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        {...rest}
        style={{ width: '80px', ...(rest.style || {}) }}
      />
    </span>
  );
}

// ─── Contact Header ───────────────────────────────────────
function ContactSection({ contact, onChange }) {
  const set = (key, val) => onChange({ ...contact, [key]: val });

  return (
    <div className="v3-doc-header" id="section-contact">
      <input
        className="v3-doc-name-input"
        value={contact.name}
        onChange={e => set('name', e.target.value)}
        placeholder="Your Full Name"
        spellCheck={false}
      />
      <input
        className="v3-doc-tagline-input"
        value={contact.tagline || ''}
        onChange={e => set('tagline', e.target.value)}
        placeholder="e.g. Senior Software Engineer · San Francisco"
      />
      <div className="v3-doc-header-rule" />
      <div className="v3-doc-contact-bar">
        {[
          { key: 'email',    icon: Mail,     placeholder: 'email@example.com' },
          { key: 'phone',    icon: Phone,    placeholder: '+1 (555) 000-0000' },
          { key: 'location', icon: MapPin,   placeholder: 'City, Country' },
          { key: 'linkedin', icon: Linkedin, placeholder: 'linkedin.com/in/...' },
          { key: 'website',  icon: Globe,    placeholder: 'yourwebsite.com' },
        ].map(({ key, icon: Icon, placeholder }, idx) => (
          <React.Fragment key={key}>
            {idx > 0 && <span className="v3-doc-contact-sep">·</span>}
            <span className="v3-doc-contact-field">
              <Icon size={11} />
              <input
                className="v3-doc-contact-input"
                value={contact[key] || ''}
                onChange={e => set(key, e.target.value)}
                placeholder={placeholder}
                size={Math.max(contact[key]?.length || 0, placeholder.length) + 2}
              />
            </span>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

// ─── Summary Section ──────────────────────────────────────
function SummarySection({ summary, onChange }) {
  return (
    <div className="v3-doc-section v3-anim-fade-up" id="section-summary">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">Professional Summary</div>
      </div>
      <AutoTextarea
        className="v3-doc-summary-textarea"
        value={summary}
        onChange={e => onChange(e.target.value)}
        placeholder="A compelling summary that speaks directly to your target role and showcases your unique professional value..."
        minRows={2}
      />
    </div>
  );
}

// ─── Experience Section ───────────────────────────────────
function ExperienceSection({ experience, targetRole, tone, onChange }) {
  const addEntry = () => onChange([
    ...experience,
    { id: genId(), title: '', company: '', duration: '', location: '', bullets: [''] }
  ]);
  const removeEntry = id => onChange(experience.filter(e => e.id !== id));
  const updateEntry = (id, key, val) =>
    onChange(experience.map(e => e.id === id ? { ...e, [key]: val } : e));
  const updateBullets = (id, bullets) =>
    onChange(experience.map(e => e.id === id ? { ...e, bullets } : e));

  return (
    <div className="v3-doc-section v3-anim-fade-up" id="section-experience">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">Experience</div>
        <button className="v3-doc-add-btn" onClick={addEntry}>
          <Plus size={10} /> Add Role
        </button>
      </div>

      <Reorder.Group axis="y" values={experience} onReorder={onChange} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {experience.map(entry => (
          <Reorder.Item key={entry.id} value={entry} className="v3-doc-entry">
            {/* Drag Handle */}
            <div className="v3-drag-handle" title="Drag to reorder">
              <GripVertical size={14} />
            </div>

            {/* Remove button */}
            <button
              className="v3-doc-entry-remove"
              onClick={() => removeEntry(entry.id)}
              title="Remove"
            >
              <Trash2 size={11} />
            </button>

            {/* Entry meta row */}
            <div className="v3-doc-entry-meta">
              <div className="v3-doc-entry-left">
                <input
                  className="v3-doc-entry-title"
                  value={entry.title}
                  onChange={e => updateEntry(entry.id, 'title', e.target.value)}
                  placeholder="Job Title"
                />
                <input
                  className="v3-doc-entry-company"
                  value={entry.company}
                  onChange={e => updateEntry(entry.id, 'company', e.target.value)}
                  placeholder="Company Name · Location"
                />
              </div>
              <div className="v3-doc-entry-right">
                <input
                  className="v3-doc-entry-duration"
                  value={entry.duration}
                  onChange={e => updateEntry(entry.id, 'duration', e.target.value)}
                  placeholder="Jan 2022 — Present"
                />
                <input
                  className="v3-doc-entry-location"
                  value={entry.location}
                  onChange={e => updateEntry(entry.id, 'location', e.target.value)}
                  placeholder="Remote / City"
                />
              </div>
            </div>

            {/* Bullets */}
            <ul className="v3-doc-bullets">
              {entry.bullets.map((b, idx) => (
                <BulletBlock
                  key={`${entry.id}-${idx}`}
                  bullet={b}
                  index={idx}
                  role={targetRole}
                  tone={tone}
                  onUpdate={val => {
                    const next = [...entry.bullets];
                    next[idx] = val;
                    updateBullets(entry.id, next);
                  }}
                  onRemove={() => {
                    updateBullets(entry.id, entry.bullets.filter((_, i) => i !== idx));
                  }}
                />
              ))}
            </ul>
            <button
              className="v3-bullet-add-btn"
              onClick={() => updateBullets(entry.id, [...entry.bullets, ''])}
            >
              <Plus size={10} /> Add bullet
            </button>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}

// ─── Skills Section ───────────────────────────────────────
function SkillsSection({ skills, onChange }) {
  const addSkill  = () => onChange([...skills, '']);
  const update    = (i, val) => { const s = [...skills]; s[i] = val; onChange(s); };
  const remove    = i => onChange(skills.filter((_, idx) => idx !== i));

  return (
    <div className="v3-doc-section v3-anim-fade-up" id="section-skills">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">Skills</div>
        <button className="v3-doc-add-btn" onClick={addSkill}>
          <Plus size={10} /> Add
        </button>
      </div>
      <div className="v3-doc-skills-grid">
        {skills.map((skill, i) => (
          <span key={i} className="v3-skill-chip">
            <input
              className="v3-skill-chip-input"
              value={skill}
              onChange={e => update(i, e.target.value)}
              placeholder="Skill"
              size={Math.max(skill.length, 4) + 1}
            />
            <button className="v3-skill-chip-remove" onClick={() => remove(i)} tabIndex={-1}>
              <Trash2 size={9} />
            </button>
          </span>
        ))}
        <button className="v3-skill-add" onClick={addSkill}>
          <Plus size={10} /> Skill
        </button>
      </div>
    </div>
  );
}

// ─── Education Section ────────────────────────────────────
function EducationSection({ education, onChange }) {
  const addEntry    = () => onChange([...education, { id: genId(), institution: '', degree: '', year: '', gpa: '' }]);
  const removeEntry = id => onChange(education.filter(e => e.id !== id));
  const update      = (id, key, val) => onChange(education.map(e => e.id === id ? { ...e, [key]: val } : e));

  return (
    <div className="v3-doc-section v3-anim-fade-up" id="section-education">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">Education</div>
        <button className="v3-doc-add-btn" onClick={addEntry}>
          <Plus size={10} /> Add
        </button>
      </div>
      <Reorder.Group axis="y" values={education} onReorder={onChange} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {education.map(entry => (
          <Reorder.Item key={entry.id} value={entry} className="v3-doc-edu-entry" style={{ position: 'relative' }}>
            <div className="v3-drag-handle" title="Drag to reorder" style={{ top: 2 }}>
              <GripVertical size={14} />
            </div>
            <button className="v3-doc-entry-remove" onClick={() => removeEntry(entry.id)}>
              <Trash2 size={11} />
            </button>
            <div className="v3-doc-entry-meta">
              <div className="v3-doc-entry-left">
                <input
                  className="v3-doc-entry-title"
                  value={entry.degree}
                  onChange={e => update(entry.id, 'degree', e.target.value)}
                  placeholder="Degree / Certificate"
                />
                <input
                  className="v3-doc-entry-company"
                  value={entry.institution}
                  onChange={e => update(entry.id, 'institution', e.target.value)}
                  placeholder="Institution Name"
                />
              </div>
              <div className="v3-doc-entry-right">
                <input
                  className="v3-doc-entry-duration"
                  value={entry.year}
                  onChange={e => update(entry.id, 'year', e.target.value)}
                  placeholder="2020 — 2024"
                />
                <input
                  className="v3-doc-entry-location"
                  value={entry.gpa}
                  onChange={e => update(entry.id, 'gpa', e.target.value)}
                  placeholder="GPA (optional)"
                />
              </div>
            </div>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}

// ─── Projects Section ─────────────────────────────────────
function ProjectsSection({ projects, targetRole, tone, onChange }) {
  const add    = () => onChange([...projects, { id: genId(), name: '', tech: '', link: '', bullets: [''] }]);
  const remove = id => onChange(projects.filter(p => p.id !== id));
  const update = (id, key, val) => onChange(projects.map(p => p.id === id ? { ...p, [key]: val } : p));
  const updateBullets = (id, bullets) => onChange(projects.map(p => p.id === id ? { ...p, bullets } : p));

  return (
    <div className="v3-doc-section v3-anim-fade-up" id="section-projects">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">Projects</div>
        <button className="v3-doc-add-btn" onClick={add}>
          <Plus size={10} /> Add Project
        </button>
      </div>
      <Reorder.Group axis="y" values={projects} onReorder={onChange} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {projects.map(proj => (
          <Reorder.Item key={proj.id} value={proj} className="v3-doc-entry">
            <div className="v3-drag-handle" title="Drag to reorder">
              <GripVertical size={14} />
            </div>
            <button className="v3-doc-entry-remove" onClick={() => remove(proj.id)}>
              <Trash2 size={11} />
            </button>
            <div className="v3-doc-entry-meta">
              <div className="v3-doc-entry-left">
                <input
                  className="v3-doc-entry-title"
                  value={proj.name}
                  onChange={e => update(proj.id, 'name', e.target.value)}
                  placeholder="Project Name"
                />
                <input
                  className="v3-doc-entry-company"
                  value={proj.tech}
                  onChange={e => update(proj.id, 'tech', e.target.value)}
                  placeholder="Tech stack (React, Node.js...)"
                />
              </div>
              <div className="v3-doc-entry-right">
                <input
                  className="v3-doc-entry-location"
                  value={proj.link}
                  onChange={e => update(proj.id, 'link', e.target.value)}
                  placeholder="github.com/..."
                  style={{ textAlign: 'right' }}
                />
              </div>
            </div>
            <ul className="v3-doc-bullets">
              {proj.bullets.map((b, idx) => (
                <BulletBlock
                  key={`${proj.id}-${idx}`}
                  bullet={b}
                  index={idx}
                  role={targetRole}
                  tone={tone}
                  onUpdate={val => {
                    const next = [...proj.bullets];
                    next[idx] = val;
                    updateBullets(proj.id, next);
                  }}
                  onRemove={() => updateBullets(proj.id, proj.bullets.filter((_, i) => i !== idx))}
                />
              ))}
            </ul>
            <button className="v3-bullet-add-btn" onClick={() => updateBullets(proj.id, [...proj.bullets, ''])}>
              <Plus size={10} /> Add bullet
            </button>
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}

// ─── Certifications Section ───────────────────────────────
function CertificationsSection({ certifications, onChange }) {
  const add    = () => onChange([...certifications, { id: genId(), name: '', issuer: '', year: '' }]);
  const remove = id => onChange(certifications.filter(c => c.id !== id));
  const update = (id, key, val) => onChange(certifications.map(c => c.id === id ? { ...c, [key]: val } : c));

  return (
    <div className="v3-doc-section v3-anim-fade-up" id="section-certifications">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">Certifications</div>
        <button className="v3-doc-add-btn" onClick={add}>
          <Plus size={10} /> Add
        </button>
      </div>
      {certifications.map(cert => (
        <div className="v3-doc-edu-entry" key={cert.id}>
          <button className="v3-doc-entry-remove" onClick={() => remove(cert.id)}>
            <Trash2 size={11} />
          </button>
          <div className="v3-doc-entry-meta">
            <div className="v3-doc-entry-left">
              <input
                className="v3-doc-entry-title"
                value={cert.name}
                onChange={e => update(cert.id, 'name', e.target.value)}
                placeholder="Certification Name"
              />
              <input
                className="v3-doc-entry-company"
                value={cert.issuer}
                onChange={e => update(cert.id, 'issuer', e.target.value)}
                placeholder="Issuing Organization"
              />
            </div>
            <div className="v3-doc-entry-right">
              <input
                className="v3-doc-entry-duration"
                value={cert.year}
                onChange={e => update(cert.id, 'year', e.target.value)}
                placeholder="Year"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main Canvas ──────────────────────────────────────────
export default function ResumeCanvas({ resumeData, onUpdate, canvasRef, template = 'classic', design }) {
  const set = (key, val) => onUpdate({ ...resumeData, [key]: val });

  const canvasStyles = design ? {
    '--canvas-font-size': `${design.fontSize}px`,
    '--canvas-line-height': design.lineHeight,
    '--canvas-margins': `${design.margins}px`,
    '--canvas-accent': design.accentColor,
    '--canvas-font-family': design.fontFamily,
    fontSize: 'var(--canvas-font-size)',
    lineHeight: 'var(--canvas-line-height)',
    padding: 'var(--canvas-margins)',
    fontFamily: 'var(--canvas-font-family)'
  } : {};

  return (
    <div
      className="v3-document"
      ref={canvasRef}
      data-template={template}
      style={canvasStyles}
    >
      <ContactSection
        contact={resumeData.contact}
        onChange={val => set('contact', val)}
      />
      
      <Reorder.Group 
        axis="y" 
        values={resumeData.layout || []} 
        onReorder={val => set('layout', val)} 
        style={{ listStyle: 'none', margin: 0, padding: 0 }}
      >
        {(resumeData.layout || []).map(sectionId => {
          let Content = null;
          
          if (sectionId === 'summary') {
            Content = <SummarySection summary={resumeData.summary} onChange={val => set('summary', val)} />;
          } else if (sectionId === 'experience') {
            Content = <ExperienceSection experience={resumeData.experience} targetRole={resumeData.targetRole} tone={resumeData.tone} onChange={val => set('experience', val)} />;
          } else if (sectionId === 'skills') {
            Content = <SkillsSection skills={resumeData.skills} onChange={val => set('skills', val)} />;
          } else if (sectionId === 'education') {
            Content = <EducationSection education={resumeData.education} onChange={val => set('education', val)} />;
          } else if (sectionId === 'projects' && resumeData.projects?.length > 0) {
            Content = <ProjectsSection projects={resumeData.projects} targetRole={resumeData.targetRole} tone={resumeData.tone} onChange={val => set('projects', val)} />;
          } else if (sectionId === 'certifications' && resumeData.certifications?.length > 0) {
            Content = <CertificationsSection certifications={resumeData.certifications} onChange={val => set('certifications', val)} />;
          }

          if (!Content) return null;

          return (
            <Reorder.Item 
              key={sectionId} 
              value={sectionId} 
              style={{ position: 'relative' }}
              className="v3-reorderable-section"
            >
              <div 
                className="v3-section-drag-handle" 
                title="Drag to move section"
              >
                <GripVertical size={16} />
              </div>
              {Content}
            </Reorder.Item>
          );
        })}
      </Reorder.Group>

      {/* Add section buttons at bottom */}
      <div style={{
        display: 'flex', gap: 8, marginTop: 24, paddingTop: 16,
        borderTop: '1px dashed hsl(220,10%,88%)',
        flexWrap: 'wrap',
      }}>
        {!resumeData.projects?.length && !(resumeData.layout || []).includes('projects') && (
          <button
            className="v3-doc-add-btn"
            onClick={() => {
              set('projects', [{ id: genId(), name: '', tech: '', link: '', bullets: [''] }]);
              set('layout', [...(resumeData.layout || []), 'projects']);
            }}
          >
            <Plus size={10} /> Projects
          </button>
        )}
        {!resumeData.certifications?.length && !(resumeData.layout || []).includes('certifications') && (
          <button
            className="v3-doc-add-btn"
            onClick={() => {
              set('certifications', [{ id: genId(), name: '', issuer: '', year: '' }]);
              set('layout', [...(resumeData.layout || []), 'certifications']);
            }}
          >
            <Plus size={10} /> Certifications
          </button>
        )}
      </div>
    </div>
  );
}
