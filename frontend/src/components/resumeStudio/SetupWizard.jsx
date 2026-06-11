// =========================================
// SetupWizard.jsx — V3 Immersive Onboarding
// =========================================
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight, CheckCircle2, FileText, Brain, Zap } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { toast } from 'react-hot-toast';

const SENIORITY_LEVELS = [
  { id: 'Student / Fresher', label: 'Student' },
  { id: 'Junior', label: 'Junior' },
  { id: 'Mid-Level', label: 'Mid' },
  { id: 'Senior', label: 'Senior' },
  { id: 'Principal / Staff', label: 'Principal' },
];

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'technical',    label: 'Technical' },
  { id: 'executive',    label: 'Executive' },
  { id: 'startup',      label: 'Startup' },
];

const FEATURES = [
  { icon: Brain,    text: 'AI Bullet Rewriter' },
  { icon: Zap,      text: 'Live ATS Scoring' },
  { icon: FileText, text: 'Recruiter Intelligence' },
  { icon: Sparkles, text: 'Streaming AI' },
];

export default function SetupWizard() {
  const { initWorkspace } = useResumeStudio();
  const [form, setForm] = useState({
    name: '',
    role: '',
    seniority: 'Mid-Level',
    tone: 'professional',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.role.trim()) {
      toast.error('Enter a target role to continue.');
      return;
    }
    initWorkspace(form);
  };

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  return (
    <div className="v3-setup-shell">
      <motion.div
        className="v3-setup-card"
        initial={{ opacity: 0, scale: 0.96, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Eyebrow */}
        <div className="v3-setup-eyebrow">
          <Sparkles size={10} />
          NeuraHire Resume Studio
        </div>

        {/* Headline */}
        <h1 className="v3-setup-headline">
          Craft your<br />perfect resume.
        </h1>
        <p className="v3-setup-subline">
          Tell us about the role you're targeting — your AI workspace will be ready in seconds.
        </p>

        {/* Form */}
        <form className="v3-setup-fields" onSubmit={handleSubmit}>
          <div className="v3-field-group">
            <label className="v3-field-label">Your Name</label>
            <input
              className="v3-field-input"
              type="text"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Full Name"
              autoComplete="name"
            />
          </div>

          <div className="v3-field-group">
            <label className="v3-field-label">Target Role <span style={{ color: 'hsl(231,55%,62%)' }}>*</span></label>
            <input
              className="v3-field-input"
              type="text"
              value={form.role}
              onChange={e => set('role', e.target.value)}
              placeholder="e.g. Senior Product Manager"
              required
              autoFocus
            />
          </div>

          <div className="v3-field-row">
            <div className="v3-field-group">
              <label className="v3-field-label">Experience Level</label>
              <div className="v3-segmented">
                {SENIORITY_LEVELS.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    className={`v3-segmented-btn ${form.seniority === s.id ? 'active' : ''}`}
                    onClick={() => set('seniority', s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="v3-field-group">
            <label className="v3-field-label">Writing Tone</label>
            <div className="v3-segmented">
              {TONES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  className={`v3-segmented-btn ${form.tone === t.id ? 'active' : ''}`}
                  onClick={() => set('tone', t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <button className="v3-setup-submit" type="submit">
            Begin crafting
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Features */}
        <div className="v3-setup-features">
          {FEATURES.map(({ icon: Icon, text }) => (
            <span key={text} className="v3-setup-pill">
              <Icon size={10} />
              {text}
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
