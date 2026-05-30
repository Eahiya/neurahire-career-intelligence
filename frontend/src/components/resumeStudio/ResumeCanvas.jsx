// =========================================
// src/components/resumeStudio/ResumeCanvas.jsx
// Center Canvas — Live Resume Editor
// =========================================

import React, { useRef, useEffect } from 'react';
import {
  Plus, Trash2, GripVertical, User, Briefcase, BookOpen,
  Award, Code, Star, Mail, Phone, MapPin, Globe, Linkedin
} from 'lucide-react';
import BulletBlock from './BulletBlock';
import { genId } from '../../utils/studioAPI';

// ─── Auto-resize textarea helper ─────────────────────
function AutoTextarea({ value, onChange, placeholder, className, minRows = 1 }) {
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
    />
  );
}

// ─── Contact Section ─────────────────────────────────
function ContactSection({ contact, onChange }) {
  const set = (key, val) => onChange({ ...contact, [key]: val });
  return (
    <div className="canvas-section canvas-section--contact" id="section-contact">
      <div className="contact-name-row">
        <input
          className="rs-input rs-input--hero"
          value={contact.name}
          onChange={e => set('name', e.target.value)}
          placeholder="Your Full Name"
        />
      </div>
      <div className="contact-fields-grid">
        <div className="contact-field">
          <Mail size={13} />
          <input className="rs-input" value={contact.email} onChange={e => set('email', e.target.value)} placeholder="email@example.com" />
        </div>
        <div className="contact-field">
          <Phone size={13} />
          <input className="rs-input" value={contact.phone} onChange={e => set('phone', e.target.value)} placeholder="+1 (555) 000-0000" />
        </div>
        <div className="contact-field">
          <MapPin size={13} />
          <input className="rs-input" value={contact.location} onChange={e => set('location', e.target.value)} placeholder="City, Country" />
        </div>
        <div className="contact-field">
          <Linkedin size={13} />
          <input className="rs-input" value={contact.linkedin} onChange={e => set('linkedin', e.target.value)} placeholder="linkedin.com/in/..." />
        </div>
        <div className="contact-field">
          <Globe size={13} />
          <input className="rs-input" value={contact.website} onChange={e => set('website', e.target.value)} placeholder="yourwebsite.com" />
        </div>
      </div>
    </div>
  );
}

// ─── Summary Section ─────────────────────────────────
function SummarySection({ summary, onChange }) {
  return (
    <div className="canvas-section" id="section-summary">
      <div className="canvas-section-header">
        <div className="canvas-section-title">
          <User size={15} />
          <span>Professional Summary</span>
        </div>
      </div>
      <AutoTextarea
        className="rs-input"
        value={summary}
        onChange={e => onChange(e.target.value)}
        placeholder="Write a compelling professional summary that targets your role and showcases your unique value..."
        minRows={3}
      />
    </div>
  );
}

// ─── Skills Section ──────────────────────────────────
function SkillsSection({ skills, onChange }) {
  const addSkill = () => onChange([...skills, '']);
  const updateSkill = (i, val) => {
    const next = [...skills];
    next[i] = val;
    onChange(next);
  };
  const removeSkill = (i) => onChange(skills.filter((_, idx) => idx !== i));

  return (
    <div className="canvas-section" id="section-skills">
      <div className="canvas-section-header">
        <div className="canvas-section-title">
          <Star size={15} />
          <span>Skills</span>
        </div>
        <button className="rs-btn rs-btn--ghost" onClick={addSkill}>
          <Plus size={13} /> Add Skill
        </button>
      </div>
      <div className="skills-chips-editor">
        {skills.map((skill, i) => (
          <div className="skill-chip-edit" key={i}>
            <input
              value={skill}
              onChange={e => updateSkill(i, e.target.value)}
              placeholder="e.g., Python"
              className="skill-chip-input"
            />
            <button className="skill-chip-remove" onClick={() => removeSkill(i)}>
              <Trash2 size={11} />
            </button>
          </div>
        ))}
        <button className="skill-chip-add-btn" onClick={addSkill}>
          <Plus size={12} />
        </button>
      </div>
    </div>
  );
}

// ─── Experience Section ──────────────────────────────
function ExperienceSection({ experience, targetRole, tone, onChange }) {
  const addEntry = () => onChange([
    ...experience,
    { id: genId(), title: '', company: '', duration: '', location: '', bullets: [''] }
  ]);
  const removeEntry = (id) => onChange(experience.filter(e => e.id !== id));
  const updateEntry = (id, key, val) =>
    onChange(experience.map(e => e.id === id ? { ...e, [key]: val } : e));
  const updateBullet = (id, idx, val) =>
    onChange(experience.map(e =>
      e.id === id ? { ...e, bullets: e.bullets.map((b, i) => i === idx ? val : b) } : e
    ));
  const addBullet = (id) =>
    onChange(experience.map(e => e.id === id ? { ...e, bullets: [...e.bullets, ''] } : e));
  const removeBullet = (id, idx) =>
    onChange(experience.map(e =>
      e.id === id ? { ...e, bullets: e.bullets.filter((_, i) => i !== idx) } : e
    ));

  return (
    <div className="canvas-section" id="section-experience">
      <div className="canvas-section-header">
        <div className="canvas-section-title">
          <Briefcase size={15} />
          <span>Experience</span>
        </div>
        <button className="rs-btn rs-btn--ghost" onClick={addEntry}>
          <Plus size={13} /> Add Role
        </button>
      </div>
      <div className="experience-entries">
        {experience.map((entry) => (
          <div className="experience-entry" key={entry.id}>
            <div className="entry-meta-grid">
              <input
                className="rs-input entry-title-input"
                value={entry.title}
                onChange={e => updateEntry(entry.id, 'title', e.target.value)}
                placeholder="Job Title"
              />
              <input
                className="rs-input entry-company-input"
                value={entry.company}
                onChange={e => updateEntry(entry.id, 'company', e.target.value)}
                placeholder="Company Name"
              />
              <input
                className="rs-input entry-meta-input"
                value={entry.duration}
                onChange={e => updateEntry(entry.id, 'duration', e.target.value)}
                placeholder="Jan 2022 — Present"
              />
              <input
                className="rs-input entry-meta-input"
                value={entry.location}
                onChange={e => updateEntry(entry.id, 'location', e.target.value)}
                placeholder="City, Country / Remote"
              />
            </div>
            <div className="entry-bullets">
              {entry.bullets.map((b, idx) => (
                <BulletBlock
                  key={idx}
                  bullet={b}
                  index={idx}
                  role={targetRole}
                  tone={tone}
                  onUpdate={(val) => updateBullet(entry.id, idx, val)}
                  onRemove={() => removeBullet(entry.id, idx)}
                />
              ))}
              <button className="entry-add-bullet-btn" onClick={() => addBullet(entry.id)}>
                <Plus size={12} /> Add bullet
              </button>
            </div>
            <button className="entry-remove-btn" onClick={() => removeEntry(entry.id)}>
              <Trash2 size={13} /> Remove role
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Education Section ───────────────────────────────
function EducationSection({ education, onChange }) {
  const addEntry = () => onChange([
    ...education,
    { id: genId(), institution: '', degree: '', year: '', gpa: '' }
  ]);
  const removeEntry = (id) => onChange(education.filter(e => e.id !== id));
  const updateEntry = (id, key, val) =>
    onChange(education.map(e => e.id === id ? { ...e, [key]: val } : e));

  return (
    <div className="canvas-section" id="section-education">
      <div className="canvas-section-header">
        <div className="canvas-section-title">
          <BookOpen size={15} />
          <span>Education</span>
        </div>
        <button className="rs-btn rs-btn--ghost" onClick={addEntry}>
          <Plus size={13} /> Add
        </button>
      </div>
      <div className="education-entries">
        {education.map((entry) => (
          <div className="education-entry" key={entry.id}>
            <div className="entry-meta-grid">
              <input
                className="rs-input entry-title-input"
                value={entry.degree}
                onChange={e => updateEntry(entry.id, 'degree', e.target.value)}
                placeholder="Degree / Certificate"
              />
              <input
                className="rs-input entry-company-input"
                value={entry.institution}
                onChange={e => updateEntry(entry.id, 'institution', e.target.value)}
                placeholder="Institution Name"
              />
              <input
                className="rs-input entry-meta-input"
                value={entry.year}
                onChange={e => updateEntry(entry.id, 'year', e.target.value)}
                placeholder="2020 — 2024"
              />
              <input
                className="rs-input entry-meta-input"
                value={entry.gpa}
                onChange={e => updateEntry(entry.id, 'gpa', e.target.value)}
                placeholder="GPA: 3.8/4.0 (optional)"
              />
            </div>
            <button className="entry-remove-btn" onClick={() => removeEntry(entry.id)}>
              <Trash2 size={13} /> Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Projects Section ────────────────────────────────
function ProjectsSection({ projects, targetRole, tone, onChange }) {
  const addProject = () => onChange([
    ...projects,
    { id: genId(), name: '', description: '', tech: '', link: '', bullets: [''] }
  ]);
  const removeProject = (id) => onChange(projects.filter(p => p.id !== id));
  const updateProject = (id, key, val) =>
    onChange(projects.map(p => p.id === id ? { ...p, [key]: val } : p));
  const updateBullet = (id, idx, val) =>
    onChange(projects.map(p =>
      p.id === id ? { ...p, bullets: p.bullets.map((b, i) => i === idx ? val : b) } : p
    ));
  const addBullet = (id) =>
    onChange(projects.map(p => p.id === id ? { ...p, bullets: [...p.bullets, ''] } : p));
  const removeBullet = (id, idx) =>
    onChange(projects.map(p =>
      p.id === id ? { ...p, bullets: p.bullets.filter((_, i) => i !== idx) } : p
    ));

  return (
    <div className="canvas-section" id="section-projects">
      <div className="canvas-section-header">
        <div className="canvas-section-title">
          <Code size={15} />
          <span>Projects</span>
        </div>
        <button className="rs-btn rs-btn--ghost" onClick={addProject}>
          <Plus size={13} /> Add Project
        </button>
      </div>
      <div className="experience-entries">
        {projects.map((proj) => (
          <div className="experience-entry" key={proj.id}>
            <div className="entry-meta-grid">
              <input
                className="rs-input entry-title-input"
                value={proj.name}
                onChange={e => updateProject(proj.id, 'name', e.target.value)}
                placeholder="Project Name"
              />
              <input
                className="rs-input entry-company-input"
                value={proj.tech}
                onChange={e => updateProject(proj.id, 'tech', e.target.value)}
                placeholder="Tech Stack (React, Python, etc.)"
              />
              <input
                className="rs-input entry-meta-input"
                value={proj.link}
                onChange={e => updateProject(proj.id, 'link', e.target.value)}
                placeholder="github.com/... or live link"
              />
            </div>
            <div className="entry-bullets">
              {proj.bullets.map((b, idx) => (
                <BulletBlock
                  key={idx}
                  bullet={b}
                  index={idx}
                  role={targetRole}
                  tone={tone}
                  onUpdate={(val) => updateBullet(proj.id, idx, val)}
                  onRemove={() => removeBullet(proj.id, idx)}
                />
              ))}
              <button className="entry-add-bullet-btn" onClick={() => addBullet(proj.id)}>
                <Plus size={12} /> Add bullet
              </button>
            </div>
            <button className="entry-remove-btn" onClick={() => removeProject(proj.id)}>
              <Trash2 size={13} /> Remove project
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Certifications Section ──────────────────────────
function CertificationsSection({ certifications, onChange }) {
  const add = () => onChange([...certifications, { id: genId(), name: '', issuer: '', year: '' }]);
  const remove = (id) => onChange(certifications.filter(c => c.id !== id));
  const update = (id, key, val) =>
    onChange(certifications.map(c => c.id === id ? { ...c, [key]: val } : c));

  return (
    <div className="canvas-section" id="section-certifications">
      <div className="canvas-section-header">
        <div className="canvas-section-title">
          <Award size={15} />
          <span>Certifications</span>
        </div>
        <button className="rs-btn rs-btn--ghost" onClick={add}>
          <Plus size={13} /> Add
        </button>
      </div>
      <div className="education-entries">
        {certifications.map((cert) => (
          <div className="education-entry" key={cert.id}>
            <div className="entry-meta-grid">
              <input
                className="rs-input entry-title-input"
                value={cert.name}
                onChange={e => update(cert.id, 'name', e.target.value)}
                placeholder="Certification Name"
              />
              <input
                className="rs-input entry-company-input"
                value={cert.issuer}
                onChange={e => update(cert.id, 'issuer', e.target.value)}
                placeholder="Issuing Organization"
              />
              <input
                className="rs-input entry-meta-input"
                value={cert.year}
                onChange={e => update(cert.id, 'year', e.target.value)}
                placeholder="Year"
              />
            </div>
            <button className="entry-remove-btn" onClick={() => remove(cert.id)}>
              <Trash2 size={13} /> Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Canvas ─────────────────────────────────────
export default function ResumeCanvas({ resumeData, onUpdate, canvasRef, template = 'classic' }) {
  const set = (key, val) => onUpdate({ ...resumeData, [key]: val });

  return (
    <div className="resume-canvas" ref={canvasRef} data-template={template}>
      <ContactSection
        contact={resumeData.contact}
        onChange={(val) => set('contact', val)}
      />
      <SummarySection
        summary={resumeData.summary}
        onChange={(val) => set('summary', val)}
      />
      <ExperienceSection
        experience={resumeData.experience}
        targetRole={resumeData.targetRole}
        tone={resumeData.tone}
        onChange={(val) => set('experience', val)}
      />
      <SkillsSection
        skills={resumeData.skills}
        onChange={(val) => set('skills', val)}
      />
      <EducationSection
        education={resumeData.education}
        onChange={(val) => set('education', val)}
      />
      <ProjectsSection
        projects={resumeData.projects}
        targetRole={resumeData.targetRole}
        tone={resumeData.tone}
        onChange={(val) => set('projects', val)}
      />
      <CertificationsSection
        certifications={resumeData.certifications}
        onChange={(val) => set('certifications', val)}
      />
    </div>
  );
}
