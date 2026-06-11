import React from 'react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { Plus, Trash2, GripVertical, User, Briefcase, BookOpen, Award, Code, Star, Mail, Phone, MapPin, Globe, Linkedin } from 'lucide-react';
import BulletBlock from './BulletBlock';
import { genId } from '../../utils/studioAPI';

function AutoTextarea({ value, onChange, placeholder, className, minRows = 1 }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = ref.current.scrollHeight + 'px';
    }
  }, [value]);
  return (
    <textarea ref={ref} className={className} value={value} onChange={onChange} placeholder={placeholder} rows={minRows} />
  );
}

// ─── Sections ─────────────────────────────────

function ContactEditor() {
  const { resumeData, updateSection } = useResumeStudio();
  const contact = resumeData.contact || {};
  const set = (key, val) => updateSection('contact', { ...contact, [key]: val });

  return (
    <div className="rs-editor-section fade-in">
      <h3><User size={16}/> Contact Information</h3>
      <input className="rs-input rs-input--hero" value={contact.name || ''} onChange={e => set('name', e.target.value)} placeholder="Your Full Name" />
      <div className="editor-grid">
        <input className="rs-input" value={contact.email || ''} onChange={e => set('email', e.target.value)} placeholder="Email" />
        <input className="rs-input" value={contact.phone || ''} onChange={e => set('phone', e.target.value)} placeholder="Phone" />
        <input className="rs-input" value={contact.location || ''} onChange={e => set('location', e.target.value)} placeholder="Location" />
        <input className="rs-input" value={contact.linkedin || ''} onChange={e => set('linkedin', e.target.value)} placeholder="LinkedIn URL" />
        <input className="rs-input" value={contact.website || ''} onChange={e => set('website', e.target.value)} placeholder="Portfolio URL" />
      </div>
    </div>
  );
}

function SummaryEditor() {
  const { resumeData, updateSection } = useResumeStudio();
  return (
    <div className="rs-editor-section fade-in">
      <h3><FileText size={16}/> Professional Summary</h3>
      <AutoTextarea
        className="rs-input"
        value={resumeData.summary || ''}
        onChange={e => updateSection('summary', e.target.value)}
        placeholder="Write a compelling professional summary..."
        minRows={4}
      />
    </div>
  );
}

function ExperienceEditor() {
  const { resumeData, updateSection } = useResumeStudio();
  const exp = resumeData.experience || [];

  const add = () => updateSection('experience', [...exp, { id: genId(), title: '', company: '', duration: '', location: '', bullets: [''] }]);
  const update = (id, key, val) => updateSection('experience', exp.map(e => e.id === id ? { ...e, [key]: val } : e));
  const remove = (id) => updateSection('experience', exp.filter(e => e.id !== id));
  
  const updateBullet = (id, idx, val) => updateSection('experience', exp.map(e => e.id === id ? { ...e, bullets: e.bullets.map((b, i) => i === idx ? val : b) } : e));
  const addBullet = (id) => updateSection('experience', exp.map(e => e.id === id ? { ...e, bullets: [...e.bullets, ''] } : e));
  const removeBullet = (id, idx) => updateSection('experience', exp.map(e => e.id === id ? { ...e, bullets: e.bullets.filter((_, i) => i !== idx) } : e));

  return (
    <div className="rs-editor-section fade-in">
      <div className="rs-editor-header">
        <h3><Briefcase size={16}/> Experience</h3>
        <button className="rs-btn rs-btn--ghost" onClick={add}><Plus size={14}/> Add Role</button>
      </div>
      {exp.map(entry => (
        <div key={entry.id} className="rs-entry-card">
          <div className="editor-grid">
            <input className="rs-input" value={entry.title || ''} onChange={e => update(entry.id, 'title', e.target.value)} placeholder="Job Title" />
            <input className="rs-input" value={entry.company || ''} onChange={e => update(entry.id, 'company', e.target.value)} placeholder="Company" />
            <input className="rs-input" value={entry.duration || ''} onChange={e => update(entry.id, 'duration', e.target.value)} placeholder="Duration" />
            <input className="rs-input" value={entry.location || ''} onChange={e => update(entry.id, 'location', e.target.value)} placeholder="Location" />
          </div>
          <div className="rs-bullet-list">
            {entry.bullets.map((b, i) => (
              <BulletBlock key={i} bullet={b} index={i} role={resumeData.targetRole} tone={resumeData.tone} onUpdate={(v) => updateBullet(entry.id, i, v)} onRemove={() => removeBullet(entry.id, i)} />
            ))}
            <button className="rs-add-bullet" onClick={() => addBullet(entry.id)}><Plus size={12}/> Add bullet</button>
          </div>
          <button className="rs-remove-btn" onClick={() => remove(entry.id)}><Trash2 size={13}/></button>
        </div>
      ))}
    </div>
  );
}

function EducationEditor() {
  const { resumeData, updateSection } = useResumeStudio();
  const edu = resumeData.education || [];

  const add = () => updateSection('education', [...edu, { id: genId(), institution: '', degree: '', year: '', gpa: '' }]);
  const update = (id, key, val) => updateSection('education', edu.map(e => e.id === id ? { ...e, [key]: val } : e));
  const remove = (id) => updateSection('education', edu.filter(e => e.id !== id));

  return (
    <div className="rs-editor-section fade-in">
      <div className="rs-editor-header">
        <h3><BookOpen size={16}/> Education</h3>
        <button className="rs-btn rs-btn--ghost" onClick={add}><Plus size={14}/> Add</button>
      </div>
      {edu.map(entry => (
        <div key={entry.id} className="rs-entry-card">
          <div className="editor-grid">
            <input className="rs-input" value={entry.degree || ''} onChange={e => update(entry.id, 'degree', e.target.value)} placeholder="Degree" />
            <input className="rs-input" value={entry.institution || ''} onChange={e => update(entry.id, 'institution', e.target.value)} placeholder="Institution" />
            <input className="rs-input" value={entry.year || ''} onChange={e => update(entry.id, 'year', e.target.value)} placeholder="Year" />
            <input className="rs-input" value={entry.gpa || ''} onChange={e => update(entry.id, 'gpa', e.target.value)} placeholder="GPA" />
          </div>
          <button className="rs-remove-btn" onClick={() => remove(entry.id)}><Trash2 size={13}/></button>
        </div>
      ))}
    </div>
  );
}

function SkillsEditor() {
  const { resumeData, updateSection } = useResumeStudio();
  const skills = resumeData.skills || [];
  
  const add = () => updateSection('skills', [...skills, '']);
  const update = (i, val) => { const next = [...skills]; next[i] = val; updateSection('skills', next); };
  const remove = (i) => updateSection('skills', skills.filter((_, idx) => idx !== i));

  return (
    <div className="rs-editor-section fade-in">
      <div className="rs-editor-header">
        <h3><Star size={16}/> Skills</h3>
        <button className="rs-btn rs-btn--ghost" onClick={add}><Plus size={14}/> Add</button>
      </div>
      <div className="skills-chips-editor">
        {skills.map((s, i) => (
          <div key={i} className="skill-chip-edit">
            <input className="skill-chip-input" value={s} onChange={e => update(i, e.target.value)} placeholder="e.g. React" />
            <button className="skill-chip-remove" onClick={() => remove(i)}><Trash2 size={12}/></button>
          </div>
        ))}
        <button className="skill-chip-add-btn" onClick={add}><Plus size={14}/></button>
      </div>
    </div>
  );
}

export default function ResumeSectionRenderer() {
  const { activeSection } = useResumeStudio();

  switch(activeSection) {
    case 'contact': return <ContactEditor />;
    case 'summary': return <SummaryEditor />;
    case 'experience': return <ExperienceEditor />;
    case 'education': return <EducationEditor />;
    case 'skills': return <SkillsEditor />;
    default: return <ContactEditor />;
  }
}
