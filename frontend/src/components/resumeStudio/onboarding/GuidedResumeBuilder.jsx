import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { 
  ArrowRight, ArrowLeft, Wand2, Plus, Trash2, 
  Bold, Italic, Underline, Heading1, Heading2, List
} from 'lucide-react';
import { useResumeStudio } from '../../../context/ResumeStudioContext';
import { genId } from '../../../utils/studioAPI';

const STEPS = [
  { id: 'summary', title: 'Summary', subtitle: 'Write a compelling snapshot of your experience and goals.' },
  { id: 'profiles', title: 'Profiles', subtitle: 'Add links to your professional profiles.' },
  { id: 'experience', title: 'Experience', subtitle: 'List your relevant work history.' },
  { id: 'education', title: 'Education', subtitle: 'Include your academic background.' },
  { id: 'projects', title: 'Projects', subtitle: 'Highlight your best work.' },
  { id: 'skills', title: 'Skills', subtitle: 'List your core competencies.' },
  { id: 'certifications', title: 'Certifications', subtitle: 'Add any relevant certifications.' },
  { id: 'languages', title: 'Languages', subtitle: 'What languages do you speak?' },
  { id: 'awards', title: 'Awards', subtitle: 'Any notable achievements?' },
  { id: 'references', title: 'References', subtitle: 'Professional references.' },
];

export default function GuidedResumeBuilder() {
  const { advancePhase, resumeData, updateSection, initWorkspace } = useResumeStudio();
  const [currentStepIdx, setCurrentStepIdx] = useState(0);

  const step = STEPS[currentStepIdx];
  const isLast = currentStepIdx === STEPS.length - 1;

  const goNext = () => {
    if (isLast) {
      // The builder updates resumeData piecemeal. We'll finalize the phase transition.
      // Call initWorkspace with full resumeData to normalize everything and prep for studio.
      initWorkspace({}, resumeData);
      advancePhase('studio');
    } else {
      setCurrentStepIdx(i => i + 1);
    }
  };

  const goBack = () => {
    if (currentStepIdx === 0) {
      advancePhase('template');
    } else {
      setCurrentStepIdx(i => i - 1);
    }
  };

  const handleListAdd = (sectionKey, defaultItem) => {
    updateSection(sectionKey, prev => [...(prev || []), { id: genId(), ...defaultItem }]);
  };

  const handleListRemove = (sectionKey, id) => {
    updateSection(sectionKey, prev => prev.filter(item => item.id !== id));
  };

  const handleListChange = (sectionKey, id, field, value) => {
    updateSection(sectionKey, prev => 
      prev.map(item => item.id === id ? { ...item, [field]: value } : item)
    );
  };

  // --- Step Renderers ---

  const renderSummary = () => (
    <div className="ob-step-content">
      <div className="ob-rich-toolbar">
        <button type="button"><Bold size={14}/></button>
        <button type="button"><Italic size={14}/></button>
        <button type="button"><Underline size={14}/></button>
        <div className="ob-toolbar-divider" />
        <button type="button"><Heading1 size={14}/></button>
        <button type="button"><Heading2 size={14}/></button>
        <button type="button"><List size={14}/></button>
      </div>
      <textarea 
        className="ob-rich-textarea" 
        value={resumeData.summary || ''}
        onChange={e => updateSection('summary', e.target.value)}
        placeholder="e.g. Senior Software Engineer with 8+ years of experience..."
        rows={6}
      />
      <div className="ob-word-count">
        {resumeData.summary?.split(/\s+/).filter(w => w.length > 0).length || 0} words
      </div>
    </div>
  );

  const renderProfiles = () => (
    <div className="ob-step-content">
      <div className="v3-field-group">
        <label className="v3-field-label">LinkedIn</label>
        <input className="v3-field-input" value={resumeData.contact?.linkedin || ''} onChange={e => updateSection('contact', { ...resumeData.contact, linkedin: e.target.value })} placeholder="linkedin.com/in/username" />
      </div>
    </div>
  );

  const renderExperience = () => (
    <div className="ob-step-content">
      {(resumeData.experience || []).map(exp => (
        <div key={exp.id} className="ob-list-item">
          <div className="ob-list-item-header">
            <h4>{exp.title || 'New Position'}</h4>
            <button type="button" className="ob-remove-btn" onClick={() => handleListRemove('experience', exp.id)}><Trash2 size={16}/></button>
          </div>
          <div className="ob-list-grid">
            <input className="v3-field-input" value={exp.title} onChange={e => handleListChange('experience', exp.id, 'title', e.target.value)} placeholder="Job Title" />
            <input className="v3-field-input" value={exp.company} onChange={e => handleListChange('experience', exp.id, 'company', e.target.value)} placeholder="Company" />
            <input className="v3-field-input" value={exp.duration} onChange={e => handleListChange('experience', exp.id, 'duration', e.target.value)} placeholder="Dates (e.g. 2020 - Present)" />
            <input className="v3-field-input" value={exp.location} onChange={e => handleListChange('experience', exp.id, 'location', e.target.value)} placeholder="Location" />
            <textarea className="v3-field-input" style={{ gridColumn: '1 / -1' }} value={(exp.bullets || []).join('\n')} onChange={e => handleListChange('experience', exp.id, 'bullets', e.target.value.split('\n'))} placeholder="Achievements (one per line)" rows={3} />
          </div>
        </div>
      ))}
      <button type="button" className="ob-add-btn full-width" onClick={() => handleListAdd('experience', { title: '', company: '', duration: '', location: '', bullets: [''] })}>
        <Plus size={16} /> Add Position
      </button>
    </div>
  );

  const renderEducation = () => (
    <div className="ob-step-content">
      {(resumeData.education || []).map(edu => (
        <div key={edu.id} className="ob-list-item">
          <div className="ob-list-item-header">
            <h4>{edu.institution || 'New Education'}</h4>
            <button type="button" className="ob-remove-btn" onClick={() => handleListRemove('education', edu.id)}><Trash2 size={16}/></button>
          </div>
          <div className="ob-list-grid">
            <input className="v3-field-input" style={{ gridColumn: '1 / -1' }} value={edu.institution} onChange={e => handleListChange('education', edu.id, 'institution', e.target.value)} placeholder="Institution" />
            <input className="v3-field-input" value={edu.degree} onChange={e => handleListChange('education', edu.id, 'degree', e.target.value)} placeholder="Degree" />
            <input className="v3-field-input" value={edu.year} onChange={e => handleListChange('education', edu.id, 'year', e.target.value)} placeholder="Graduation Year" />
            <input className="v3-field-input" value={edu.gpa} onChange={e => handleListChange('education', edu.id, 'gpa', e.target.value)} placeholder="GPA (Optional)" />
          </div>
        </div>
      ))}
      <button type="button" className="ob-add-btn full-width" onClick={() => handleListAdd('education', { institution: '', degree: '', year: '', gpa: '' })}>
        <Plus size={16} /> Add Education
      </button>
    </div>
  );

  const renderGenericList = (sectionKey, defaultItem, fields) => (
    <div className="ob-step-content">
      {(resumeData[sectionKey] || []).map(item => (
        <div key={item.id} className="ob-list-item">
          <div className="ob-list-item-header">
            <h4>{item[fields[0].key] || `New ${sectionKey}`}</h4>
            <button type="button" className="ob-remove-btn" onClick={() => handleListRemove(sectionKey, item.id)}><Trash2 size={16}/></button>
          </div>
          <div className="ob-list-grid">
            {fields.map(f => (
              <input 
                key={f.key} 
                className="v3-field-input" 
                style={f.fullWidth ? { gridColumn: '1 / -1' } : {}}
                value={item[f.key] || ''} 
                onChange={e => handleListChange(sectionKey, item.id, f.key, e.target.value)} 
                placeholder={f.placeholder} 
              />
            ))}
          </div>
        </div>
      ))}
      <button type="button" className="ob-add-btn full-width" onClick={() => handleListAdd(sectionKey, defaultItem)}>
        <Plus size={16} /> Add Item
      </button>
    </div>
  );

  const renderContent = () => {
    switch (step.id) {
      case 'summary': return renderSummary();
      case 'profiles': return renderProfiles();
      case 'experience': return renderExperience();
      case 'education': return renderEducation();
      case 'projects': return renderGenericList('projects', { name: '', tech: '', link: '' }, [
        { key: 'name', placeholder: 'Project Name' },
        { key: 'tech', placeholder: 'Technologies Used' },
        { key: 'link', placeholder: 'Link', fullWidth: true }
      ]);
      case 'skills': {
        const coreSkillsCategory = (resumeData.skills || []).find(s => s.category === 'Core Skills');
        let currentSkills = [];
        if (coreSkillsCategory && typeof coreSkillsCategory.items === 'string') {
          currentSkills = coreSkillsCategory.items.split(',').map(s => s.trim()).filter(Boolean);
        } else if (coreSkillsCategory && Array.isArray(coreSkillsCategory.items)) {
          currentSkills = coreSkillsCategory.items;
        }

        const addSkill = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            const val = e.target.value.trim();
            if (val && !currentSkills.includes(val)) {
              updateSection('skills', [{ id: genId(), category: 'Core Skills', items: [...currentSkills, val] }]);
              e.target.value = '';
            }
          }
        };

        const removeSkill = (skillToRemove) => {
          updateSection('skills', [{ id: genId(), category: 'Core Skills', items: currentSkills.filter(s => s !== skillToRemove) }]);
        };

        return (
          <div className="ob-step-content">
            <div className="v3-field-group">
              <label className="v3-field-label">Core Skills</label>
              <div className="ob-skills-container">
                <AnimatePresence>
                  {currentSkills.map(s => (
                    <motion.div 
                      key={s} 
                      className="ob-skill-chip"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    >
                      {s}
                      <button type="button" onClick={() => removeSkill(s)}><Trash2 size={12} /></button>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <input 
                  className="ob-skill-input" 
                  placeholder="Type a skill and press Enter..." 
                  onKeyDown={addSkill} 
                />
              </div>
            </div>
          </div>
        );
      }
      case 'certifications': return renderGenericList('certifications', { name: '', issuer: '', year: '' }, [
        { key: 'name', placeholder: 'Certification Name', fullWidth: true },
        { key: 'issuer', placeholder: 'Issuer (e.g. AWS)' },
        { key: 'year', placeholder: 'Year' }
      ]);
      case 'languages': return renderGenericList('languages', { language: '', proficiency: '' }, [
        { key: 'language', placeholder: 'Language (e.g. Spanish)' },
        { key: 'proficiency', placeholder: 'Proficiency (e.g. Native)' }
      ]);
      case 'awards': return renderGenericList('awards', { title: '', year: '', issuer: '' }, [
        { key: 'title', placeholder: 'Award Title', fullWidth: true },
        { key: 'issuer', placeholder: 'Issuer' },
        { key: 'year', placeholder: 'Year' }
      ]);
      case 'references': return (
        <div className="ob-step-content">
          <p className="ob-card-subtitle" style={{marginBottom: '1rem'}}>Usually references are provided upon request.</p>
          <div className="v3-field-group">
            <label className="v3-field-label">References text</label>
            <input className="v3-field-input" value={(resumeData.references || []).length > 0 ? resumeData.references[0].text : ''} onChange={e => updateSection('references', [{ id: genId(), text: e.target.value }])} placeholder="Available upon request" />
          </div>
        </div>
      );
      default: return null;
    }
  };

  return (
    <div className="v3-setup-shell">
      <div className="ob-ambient-bg"></div>

      <div className="ob-guided-container">
        {/* Top Progress Dots */}
        <div className="ob-guided-progress">
          {STEPS.map((s, idx) => (
            <div 
              key={s.id} 
              className={`ob-progress-dot ${idx === currentStepIdx ? 'active' : ''} ${idx < currentStepIdx ? 'completed' : ''}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentStepIdx}
            className="ob-card ob-guided-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', stiffness: 120, damping: 20, duration: 0.25 }}
          >
            <div className="ob-guided-header" style={{ position: 'relative' }}>
              <h1 className="ob-card-title">{step.title}</h1>
              <p className="ob-card-subtitle">{step.subtitle}</p>
              
              {/* AI Floating Button */}
              {['summary', 'experience', 'projects'].includes(step.id) && (
                <motion.button 
                  className="ob-ai-floating-btn"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toast.success('AI generation will be available inside the Studio!', { icon: '✨' })}
                >
                  <Wand2 size={16} /> AI Assistant
                </motion.button>
              )}
            </div>

            <div className="ob-guided-body">
              {renderContent()}
            </div>

            <div className="ob-footer space-between">
              <motion.button 
                type="button" 
                className="ob-back-btn" 
                onClick={goBack}
                whileTap={{ scale: 0.95 }}
              >
                <ArrowLeft size={16} /> Back
              </motion.button>
              
              <div style={{ display: 'flex', gap: '12px', alignItems: 'baseline' }}>
                <motion.button 
                  type="button" 
                  className="ob-skip-btn" 
                  onClick={goNext}
                  whileTap={{ scale: 0.95 }}
                >
                  Skip for now
                </motion.button>
                <motion.button 
                  type="button" 
                  className="ob-next-btn" 
                  onClick={goNext}
                  whileTap={{ scale: 0.95 }}
                >
                  {isLast ? 'Open Studio' : 'Next Step'} <ArrowRight size={16} />
                </motion.button>
              </div>
            </div>

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
