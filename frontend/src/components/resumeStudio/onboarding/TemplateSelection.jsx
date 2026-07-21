import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useResumeStudio } from '../../../context/ResumeStudioContext';

const TEMPLATES = [
  { id: 'classic', name: 'Classic', desc: 'Professional, single-column ATS layout.', tags: ['All Templates', 'Single Column'] },
  { id: 'minimal', name: 'Minimal ATS', desc: 'Ultra-clean, pure content focus.', tags: ['All Templates', 'Single Column'] },
  { id: 'technical', name: 'Technical', desc: 'Two-column design for dev & engineering.', tags: ['All Templates', 'Two Column'] },
  { id: 'executive', name: 'Executive', desc: 'Elegant typography for leadership roles.', tags: ['All Templates', 'Single Column'] },
  { id: 'startup', name: 'Startup', desc: 'Creative, bold header with distinct sections.', tags: ['All Templates', 'Creative'] },
];

const CATEGORIES = ['All Templates', 'Single Column', 'Two Column', 'Creative', 'University'];

// SVG Mockup Generator based on template type
const TemplateMockup = ({ type }) => {
  if (type === 'technical') {
    // Two column
    return (
      <svg width="100%" height="100%" viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="280" fill="#ffffff" />
        <rect x="15" y="15" width="170" height="30" rx="2" fill="#E2E8F0" />
        <rect x="15" y="55" width="50" height="210" rx="2" fill="#F1F5F9" />
        <rect x="20" y="65" width="40" height="8" rx="2" fill="#CBD5E1" />
        <rect x="20" y="80" width="30" height="4" rx="2" fill="#CBD5E1" />
        <rect x="20" y="90" width="35" height="4" rx="2" fill="#CBD5E1" />
        
        <rect x="75" y="55" width="110" height="10" rx="2" fill="#94A3B8" />
        <rect x="75" y="75" width="110" height="40" rx="2" fill="#E2E8F0" />
        <rect x="75" y="125" width="110" height="40" rx="2" fill="#E2E8F0" />
      </svg>
    );
  }
  if (type === 'startup') {
    // Creative/Bold
    return (
      <svg width="100%" height="100%" viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="280" fill="#ffffff" />
        <rect x="0" y="0" width="200" height="60" fill="#1E293B" />
        <circle cx="35" cy="30" r="15" fill="#334155" />
        <rect x="60" y="20" width="80" height="8" rx="2" fill="#94A3B8" />
        <rect x="60" y="35" width="50" height="4" rx="2" fill="#64748B" />
        
        <rect x="20" y="80" width="60" height="10" rx="2" fill="#94A3B8" />
        <rect x="20" y="100" width="160" height="40" rx="2" fill="#F1F5F9" />
        <rect x="20" y="150" width="160" height="40" rx="2" fill="#F1F5F9" />
      </svg>
    );
  }
  // Single column (Classic, Minimal, Executive)
  return (
    <svg width="100%" height="100%" viewBox="0 0 200 280" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="280" fill="#ffffff" />
      <rect x="70" y="20" width="60" height="12" rx="2" fill="#1E293B" />
      <rect x="40" y="40" width="120" height="4" rx="2" fill="#94A3B8" />
      
      <rect x="20" y="60" width="160" height="2" fill="#E2E8F0" />
      
      <rect x="20" y="75" width="80" height="8" rx="2" fill="#334155" />
      <rect x="20" y="95" width="160" height="30" rx="2" fill="#F1F5F9" />
      <rect x="20" y="135" width="160" height="30" rx="2" fill="#F1F5F9" />
      <rect x="20" y="175" width="160" height="30" rx="2" fill="#F1F5F9" />
    </svg>
  );
};

export default function TemplateSelection() {
  const { advancePhase, activeTemplate, setActiveTemplate } = useResumeStudio();
  const [filter, setFilter] = useState('All Templates');

  const filteredTemplates = TEMPLATES.filter(t => t.tags.includes(filter));

  const handleContinue = () => {
    advancePhase('guided');
  };

  return (
    <div className="v3-setup-shell">
      <div className="ob-ambient-bg"></div>

      <motion.div
        className="ob-container-1400"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20, duration: 0.25 }}
      >
        <div className="ob-header-center">
          <div className="ob-step-indicator center">
            <div className="ob-step completed"></div>
            <div className="ob-step active"></div>
            <div className="ob-step"></div>
            <div className="ob-step"></div>
          </div>
          
          <h1 className="ob-card-title">Choose your template</h1>
          <p className="ob-card-subtitle">Select a professional design. You can switch templates anytime.</p>
        </div>

        <div className="ob-template-filters">
          {CATEGORIES.map(cat => (
            <button 
              key={cat} 
              className={`ob-filter-btn ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
              style={{ position: 'relative' }}
            >
              {cat}
              {filter === cat && (
                <motion.div 
                  className="ob-filter-underline"
                  layoutId="filter-underline"
                  transition={{ type: 'spring', stiffness: 150, damping: 20 }}
                />
              )}
            </button>
          ))}
        </div>

        <div className="ob-template-grid">
          <AnimatePresence mode="popLayout">
            {filteredTemplates.map(t => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25, type: 'spring', stiffness: 120 }}
                key={t.id}
                className={`ob-template-card ${activeTemplate === t.id ? 'active' : ''}`}
                onClick={() => setActiveTemplate(t.id)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="ob-template-preview">
                  <TemplateMockup type={t.id} />
                  <AnimatePresence>
                    {activeTemplate === t.id && (
                      <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        exit={{ opacity: 0 }} 
                        className="ob-template-overlay"
                      >
                        <CheckCircle2 size={48} className="ob-template-check" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="ob-template-info">
                  <h4>{t.name}</h4>
                  <p>{t.desc}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="ob-footer center-footer">
          <motion.button 
            type="button" 
            className="ob-back-btn" 
            onClick={() => advancePhase('personal')}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft size={16} /> Back
          </motion.button>
          <motion.button 
            type="button" 
            className="ob-next-btn" 
            onClick={handleContinue}
            whileTap={{ scale: 0.95 }}
          >
            Continue <ArrowRight size={16} />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
