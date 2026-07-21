// =========================================
// ResumeCanvas.jsx — V3 Document-First Canvas
// Premium inline editing directly on the resume page
// =========================================

import React, { useRef, useEffect, useCallback, useState } from 'react';
import {
  Plus, Trash2, Mail, Phone, MapPin, Globe, Linkedin, GripVertical, Camera, X, Paintbrush,
  User, Briefcase, LayoutGrid, GraduationCap, FolderGit, Award
} from 'lucide-react';
import { Reorder, useDragControls } from 'framer-motion';
import BulletBlock from './BulletBlock';
import { genId } from '../../utils/studioAPI';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import RecruiterPerspectiveLayer from './RecruiterPerspectiveLayer';
import PieChartSection from './PieChartSection';
import IconGridSection from './IconGridSection';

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

export function ContactSection({ contact, onChange, template }) {
  const set = (key, val) => onChange({ ...contact, [key]: val });
  const fileInputRef = useRef(null);

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => set('photo', reader.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="v3-doc-header" id="section-contact">
      {/* Profile Photo Block */}
      <div className="v3-doc-photo-wrapper">
        <input 
          type="file" 
          accept="image/*" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={handlePhotoUpload} 
        />
        {contact.photo ? (
          <div className="v3-doc-photo-container">
            <img src={contact.photo} alt="Profile" className="v3-doc-photo" />
            <button className="v3-doc-photo-remove" onClick={() => set('photo', '')} title="Remove Photo">
              <X size={12} />
            </button>
          </div>
        ) : (
          <button className="v3-doc-photo-upload" onClick={() => fileInputRef.current?.click()} title="Upload Photo">
            <Camera size={20} />
          </button>
        )}
      </div>

      <div className="v3-doc-header-content">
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
          { key: 'linkedin', icon: Linkedin, placeholder: 'linkedin.com/in/...' }
        ].map(({ key, icon: Icon, placeholder }, idx) => (
          <React.Fragment key={key}>
            {idx > 0 && <span className="v3-doc-contact-sep">|</span>}
            <span className="v3-doc-contact-field">
              {/* Icons removed in export mode via CSS to keep executive feel */}
              <Icon size={11} className="v3-contact-icon" />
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
    </div>
  );
}

// ─── Summary Section ──────────────────────────────────────
function SummarySection({ summary, onChange }) {
  return (
    <div className="v3-doc-section v3-anim-fade-up" id="section-summary">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">
          <User size={13} className="v3-section-icon" />
          <span>Professional Summary</span>
        </div>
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
        <div className="v3-doc-section-title">
          <Briefcase size={13} className="v3-section-icon" />
          <span>Experience</span>
        </div>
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
              {(entry.bullets || []).map((b, idx) => (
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

// ─── Skill Pill Editor (Enhancv-tier) ───────────────────────
function SkillPillEditor({ skillGroup, onUpdate }) {
  const [inputValue, setInputValue] = useState('');
  
  // Parse legacy string into array
  const items = (skillGroup.items || '').split(',').map(s => s.trim()).filter(Boolean);
  const levels = skillGroup.levels || {}; // { "React": 4 }

  const handleAdd = (val) => {
    const clean = val.trim();
    if (!clean || items.includes(clean)) return;
    const next = [...items, clean].join(', ');
    onUpdate('items', next);
    setInputValue('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAdd(inputValue);
    } else if (e.key === 'Backspace' && inputValue === '' && items.length > 0) {
      e.preventDefault();
      const next = items.slice(0, -1).join(', ');
      onUpdate('items', next);
    }
  };

  const handleRemove = (skill) => {
    const next = items.filter(s => s !== skill).join(', ');
    onUpdate('items', next);
    // Cleanup level
    if (levels[skill]) {
      const nextLevels = { ...levels };
      delete nextLevels[skill];
      onUpdate('levels', nextLevels);
    }
  };

  const setLevel = (skill, level) => {
    onUpdate('levels', { ...levels, [skill]: level });
  };

  return (
    <div className="v3-skill-pill-editor">
      {items.map((skill) => (
        <div className="v3-skill-pill" key={skill}>
          <span className="v3-skill-pill-name">{skill}</span>
          
          {/* Proficiency Dots */}
          <div className="v3-skill-dots">
            {[1, 2, 3, 4, 5].map(lvl => (
              <button
                key={lvl}
                className={`v3-skill-dot ${((levels[skill] || 3) >= lvl) ? 'active' : ''}`}
                onClick={() => setLevel(skill, lvl)}
                title={`Level ${lvl}`}
              />
            ))}
          </div>

          <button className="v3-skill-pill-remove" onClick={() => handleRemove(skill)}>
            <X size={10} />
          </button>
        </div>
      ))}
      <input
        className="v3-skill-pill-input"
        value={inputValue}
        onChange={e => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => handleAdd(inputValue)}
        placeholder={items.length === 0 ? "e.g. Python, React..." : "Add..."}
      />
    </div>
  );
}

// ─── Skills Section ───────────────────────────────────────
function SkillsSection({ skills, onChange }) {
  // Normalize legacy string array into categorized objects
  const normalizedSkills = Array.isArray(skills) 
    ? (typeof skills[0] === 'string' 
        ? [{ id: genId(), category: 'Core Skills', items: skills.join(', ') }] 
        : skills)
    : [];

  const addCategory = () => onChange([...normalizedSkills, { id: genId(), category: '', items: '' }]);
  const updateCategory = (id, key, val) => 
    onChange(normalizedSkills.map(s => s.id === id ? { ...s, [key]: val } : s));
  const removeCategory = id => onChange(normalizedSkills.filter(s => s.id !== id));

  return (
    <div className="v3-doc-section v3-anim-fade-up" id="section-skills">
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title">
          <LayoutGrid size={13} className="v3-section-icon" />
          <span>Skills</span>
        </div>
        <button className="v3-doc-add-btn" onClick={addCategory}>
          <Plus size={10} /> Add Category
        </button>
      </div>
      <Reorder.Group axis="y" values={normalizedSkills} onReorder={onChange} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {normalizedSkills.map((skillGroup) => (
          <Reorder.Item key={skillGroup.id || genId()} value={skillGroup} className="v3-doc-skill-group">
            <div className="v3-drag-handle" title="Drag to reorder" style={{ top: 2 }}>
              <GripVertical size={14} />
            </div>
            <button className="v3-doc-entry-remove" onClick={() => removeCategory(skillGroup.id)}>
              <Trash2 size={11} />
            </button>
            <div className="v3-skill-group-row">
              <input
                className="v3-skill-category-input"
                value={skillGroup.category}
                onChange={e => updateCategory(skillGroup.id, 'category', e.target.value)}
                placeholder="Languages:"
              />
              <SkillPillEditor
                skillGroup={skillGroup}
                onUpdate={(key, val) => updateCategory(skillGroup.id, key, val)}
              />
            </div>
          </Reorder.Item>
        ))}
      </Reorder.Group>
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
        <div className="v3-doc-section-title">
          <GraduationCap size={13} className="v3-section-icon" />
          <span>Education</span>
        </div>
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
        <div className="v3-doc-section-title">
          <FolderGit size={13} className="v3-section-icon" />
          <span>Projects</span>
        </div>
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
              {(proj.bullets || []).map((b, idx) => (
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
        <div className="v3-doc-section-title">
          <Award size={13} className="v3-section-icon" />
          <span>Certifications</span>
        </div>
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

// ─── Custom Section ──────────────────────────────────────────
function CustomSection({ sectionData, onUpdate, onRemove }) {
  const add = () => onUpdate({ ...sectionData, items: [...(sectionData.items || []), { id: genId(), title: '', subtitle: '', date: '', bullets: [''] }] });
  const updateItem = (id, key, val) => onUpdate({ ...sectionData, items: sectionData.items.map(i => i.id === id ? { ...i, [key]: val } : i) });
  const removeItem = id => onUpdate({ ...sectionData, items: sectionData.items.filter(i => i.id !== id) });

  return (
    <div className="v3-doc-section v3-anim-fade-up" id={`section-${sectionData.id}`}>
      <div className="v3-doc-section-header">
        <div className="v3-doc-section-title" style={{ display: 'flex', alignItems: 'center' }}>
          <LayoutGrid size={13} className="v3-section-icon" />
          <input 
            value={sectionData.title} 
            onChange={e => onUpdate({ ...sectionData, title: e.target.value })} 
            placeholder="Custom Section Name" 
            style={{ background: 'transparent', border: 'none', outline: 'none', color: 'inherit', font: 'inherit', letterSpacing: 'inherit', textTransform: 'inherit', flex: 1, padding: 0 }} 
          />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="v3-doc-add-btn" onClick={add}><Plus size={10} /> Add</button>
          <button className="v3-doc-add-btn" onClick={onRemove} style={{ color: 'hsl(0,80%,60%)' }}><Trash2 size={10} /></button>
        </div>
      </div>
      <Reorder.Group axis="y" values={sectionData.items || []} onReorder={items => onUpdate({ ...sectionData, items })} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {(sectionData.items || []).map(item => (
          <Reorder.Item key={item.id} value={item} className="v3-doc-entry">
            <div className="v3-drag-handle" title="Drag to reorder"><GripVertical size={14} /></div>
            <button className="v3-doc-entry-remove" onClick={() => removeItem(item.id)}><Trash2 size={11} /></button>
            <div className="v3-doc-entry-meta">
              <div className="v3-doc-entry-left">
                <input className="v3-doc-entry-title" value={item.title} onChange={e => updateItem(item.id, 'title', e.target.value)} placeholder="Item Title" />
                <input className="v3-doc-entry-company" value={item.subtitle} onChange={e => updateItem(item.id, 'subtitle', e.target.value)} placeholder="Subtitle / Description" />
              </div>
              <div className="v3-doc-entry-right">
                <input className="v3-doc-entry-duration" value={item.date} onChange={e => updateItem(item.id, 'date', e.target.value)} placeholder="Date / Detail" />
              </div>
            </div>
            <AutoTextarea className="v3-doc-summary-textarea" value={item.bullets?.[0] || ''} onChange={e => updateItem(item.id, 'bullets', [e.target.value])} placeholder="Additional details..." minRows={1} style={{ marginTop: 4 }} />
          </Reorder.Item>
        ))}
      </Reorder.Group>
    </div>
  );
}

// ─── Draggable Section Wrapper ────────────────────────────
function DraggableSection({ sectionId, inverted, onToggleInvert, children }) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      key={sectionId}
      value={sectionId}
      dragControls={controls}
      dragListener={false}
      style={{ position: 'relative', listStyle: 'none' }}
      className={`v3-reorderable-section ${inverted ? 'v3-section-inverted' : ''}`}
      whileDrag={{ scale: 1.01, boxShadow: '0 8px 32px rgba(0,0,0,0.18)', zIndex: 10 }}
    >
      <div style={{ position: 'absolute', top: 0, left: -40, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div
          className="v3-section-drag-handle"
          onPointerDown={e => { e.preventDefault(); controls.start(e); }}
          title="Drag to reorder section"
          style={{ position: 'static' }}
        >
          <GripVertical size={14} />
        </div>
        <button 
          className="v3-section-drag-handle" 
          onClick={onToggleInvert}
          title="Toggle Section Background"
          style={{ position: 'static', background: inverted ? 'var(--canvas-accent, #333)' : 'transparent', color: inverted ? '#fff' : 'inherit' }}
        >
          <Paintbrush size={12} />
        </button>
      </div>
      {children}
    </Reorder.Item>
  );
}

// ─── Main Canvas ──────────────────────────────────────────
export default function ResumeCanvas({ resumeData, onUpdate, canvasRef, template = 'classic', design }) {
  const { isRecruiterMode } = useResumeStudio();
  const set = (key, val) => onUpdate({ ...resumeData, [key]: val });
  const [canvasHeight, setCanvasHeight] = useState(0);

  // Track exact DOM height for page breaks
  useEffect(() => {
    if (!canvasRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setCanvasHeight(entry.contentRect.height);
      }
    });
    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, [canvasRef]);

  // Dynamically load Google Font if not Inter
  useEffect(() => {
    const font = design?.fontFamily;
    if (!font || font === 'Inter') return;
    const id = `gfont-${font.replace(/\s+/g, '-').toLowerCase()}`;
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(font)}:wght@300;400;500;600;700&display=swap`;
    document.head.appendChild(link);
  }, [design?.fontFamily]);

  const isDoubleCol = design?.columnLayout === 'double';

  const canvasStyles = design ? {
    '--canvas-font-size':   `${design.fontSize || 14}px`,
    '--canvas-line-height': design.lineHeight || 1.6,
    '--canvas-margins':     `${design.margins || 60}px`,
    '--canvas-accent':      design.accentColor || '#6366f1',
    '--canvas-font-family': design.fontFamily ? `'${design.fontFamily}', sans-serif` : 'Inter, sans-serif',
    fontSize:   'var(--canvas-font-size)',
    lineHeight: 'var(--canvas-line-height)',
    padding:    'var(--canvas-margins)',
    fontFamily: 'var(--canvas-font-family)',
  } : {};

  // Utility to handle reordering of main layout blocks
  const handleLayoutReorder = (newLayout) => {
    onUpdate({ ...resumeData, layout: newLayout });
  };

  // Safe fallback if layout is somehow missing
  const layout = resumeData.layout || ['summary', 'experience', 'skills', 'education', 'projects', 'certifications'];

  // Pagination — one Letter page ≈ 1122px of the 850px-wide document (matches the PDF export)
  const PAGE_HEIGHT = 1122;
  const totalPages = Math.max(1, Math.ceil((canvasHeight || 0) / PAGE_HEIGHT));

  return (
    <div
      className={`v3-document ${isRecruiterMode ? 'recruiter-mode-active' : ''} ${isDoubleCol ? 'v3-document--two-col' : ''}`}
      ref={canvasRef}
      data-template={template}
      style={canvasStyles}
    >
      {/* Contact block doesn't move */}
      <ContactSection
        contact={resumeData.contact}
        onChange={val => set('contact', val)}
        template={template}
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
          } else if (sectionId.startsWith('custom_')) {
            const customData = (resumeData.customSections || []).find(s => s.id === sectionId);
            if (customData) {
              const onUpdateSection = val => set('customSections', resumeData.customSections.map(s => s.id === sectionId ? val : s));
              const onRemoveSection = () => {
                set('customSections', resumeData.customSections.filter(s => s.id !== sectionId));
                set('layout', resumeData.layout.filter(id => id !== sectionId));
              };

              if (customData.type === 'pie_chart') {
                Content = <PieChartSection data={customData} onChange={onUpdateSection} onRemove={onRemoveSection} />;
              } else if (customData.type === 'icon_grid') {
                Content = <IconGridSection data={customData} onChange={onUpdateSection} onRemove={onRemoveSection} />;
              } else {
                Content = <CustomSection 
                  sectionData={customData} 
                  onUpdate={onUpdateSection}
                  onRemove={onRemoveSection}
                />;
              }
            }
          }

          if (!Content) return null;

          const isInverted = (resumeData.invertedSections || []).includes(sectionId);
          const toggleInvert = () => {
            const current = resumeData.invertedSections || [];
            if (current.includes(sectionId)) {
              set('invertedSections', current.filter(id => id !== sectionId));
            } else {
              set('invertedSections', [...current, sectionId]);
            }
          };

          return (
            <DraggableSection 
              key={sectionId} 
              sectionId={sectionId} 
              inverted={isInverted} 
              onToggleInvert={toggleInvert}
            >
              {Content}
            </DraggableSection>
          );
        })}
      </Reorder.Group>

      {/* Add section buttons at bottom */}
      <div style={{
        display: 'flex', gap: 8, marginTop: 24, paddingTop: 16,
        borderTop: '1px dashed hsl(220,10%,88%)',
        flexWrap: 'wrap',
      }}>
        {!resumeData.projects?.length && (
          <button
            className="v3-doc-add-btn"
            onClick={() => {
              const layout = resumeData.layout || [];
              onUpdate({
                ...resumeData,
                projects: [{ id: genId(), name: '', tech: '', link: '', bullets: [''] }],
                layout: layout.includes('projects') ? layout : [...layout, 'projects']
              });
              setTimeout(() => document.getElementById('section-projects')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
            }}
          >
            <Plus size={10} /> Projects
          </button>
        )}
        {!resumeData.certifications?.length && (
          <button
            className="v3-doc-add-btn"
            onClick={() => {
              const layout = resumeData.layout || [];
              onUpdate({
                ...resumeData,
                certifications: [{ id: genId(), name: '', issuer: '', year: '' }],
                layout: layout.includes('certifications') ? layout : [...layout, 'certifications']
              });
              setTimeout(() => document.getElementById('section-certifications')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
            }}
          >
            <Plus size={10} /> Certifications
          </button>
        )}
        <button
          className="v3-doc-add-btn"
          onClick={() => {
            const newId = `custom_${genId()}`;
            onUpdate({
              ...resumeData,
              customSections: [...(resumeData.customSections || []), { id: newId, type: 'default', title: 'Custom Section', items: [{ id: genId(), title: '', subtitle: '', date: '', bullets: [''] }] }],
              layout: [...(resumeData.layout || []), newId]
            });
          }}
        >
          <Plus size={10} /> Custom Section
        </button>
        <button
          className="v3-doc-add-btn"
          onClick={() => {
            const newId = `custom_${genId()}`;
            onUpdate({
              ...resumeData,
              customSections: [...(resumeData.customSections || []), { id: newId, type: 'pie_chart', title: 'A Day of My Life', items: [{ id: genId(), label: 'Coding', value: 40 }, { id: genId(), label: 'Coffee', value: 10 }] }],
              layout: [...(resumeData.layout || []), newId]
            });
          }}
        >
          <Plus size={10} /> Pie Chart
        </button>
        <button
          className="v3-doc-add-btn"
          onClick={() => {
            const newId = `custom_${genId()}`;
            onUpdate({
              ...resumeData,
              customSections: [...(resumeData.customSections || []), { id: newId, type: 'icon_grid', title: 'Passions', items: [{ id: genId(), label: 'Photography' }, { id: genId(), label: 'Travel' }] }],
              layout: [...(resumeData.layout || []), newId]
            });
          }}
        >
          <Plus size={10} /> Icon Grid
        </button>
      </div>

      {/* Page boundaries — numbered, aligned with the multi-page Letter PDF export */}
      {Array.from({ length: totalPages - 1 }).map((_, i) => (
        <div
          key={i}
          className="v3-page-break"
          style={{
            position: 'absolute',
            top: (i + 1) * PAGE_HEIGHT,
            left: 0,
            right: 0,
            height: 0,
            zIndex: 100,
            pointerEvents: 'none',
          }}
        >
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, borderTop: '1px dashed hsl(340, 70%, 62%)', opacity: 0.75 }} />
          <div style={{
            position: 'absolute',
            top: -9,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'hsl(340, 70%, 62%)',
            color: 'white',
            fontSize: '9px',
            fontWeight: 700,
            padding: '2px 9px',
            borderRadius: '10px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            whiteSpace: 'nowrap',
            boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
          }}>
            Page {i + 2}
          </div>
        </div>
      ))}

      {/* Page-count indicator (hidden in the PDF/DOCX export via .v3-doc-add-btn-like class) */}
      {totalPages > 1 && (
        <div className="v3-page-count" style={{
          position: 'absolute', bottom: 8, right: 12, fontSize: '10px', fontWeight: 600,
          color: 'hsl(340, 40%, 55%)', background: 'hsla(340,70%,62%,0.08)',
          border: '1px solid hsla(340,70%,62%,0.25)', borderRadius: '10px', padding: '2px 8px',
          pointerEvents: 'none',
        }}>
          {totalPages} pages
        </div>
      )}
    </div>
  );
}
