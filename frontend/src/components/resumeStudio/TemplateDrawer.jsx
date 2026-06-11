import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutTemplate, X, CheckCircle2 } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';

const TEMPLATES = [
  { id: 'classic',   label: 'Classic Elite', desc: 'The gold standard for Fortune 500 applications.' },
  { id: 'minimal',   label: 'Minimal ATS', desc: 'Hyper-optimized for parsing. Zero styling.' },
  { id: 'technical', label: 'Technical OS', desc: 'Syntax-highlighted aesthetics for engineers.' },
  { id: 'executive', label: 'Executive Board', desc: 'High-contrast typography for leadership roles.' },
  { id: 'startup',   label: 'Startup Stealth', desc: 'Modern, punchy layout for fast-moving teams.' },
];

export default function TemplateDrawer() {
  const { activeTemplate, setActiveTemplate } = useResumeStudio();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Drawer Toggle */}
      <motion.button
        className="v3-template-toggle"
        onClick={() => setIsOpen(true)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: isOpen ? 0 : 1, y: isOpen ? 20 : 0, pointerEvents: isOpen ? 'none' : 'auto' }}
        transition={{ duration: 0.3 }}
      >
        <LayoutTemplate size={16} />
        <span>Templates</span>
      </motion.button>

      {/* Slide-up Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="v3-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              className="v3-template-drawer"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <div className="v3-drawer-header">
                <div className="v3-drawer-title">
                  <LayoutTemplate size={18} className="v3-drawer-icon" />
                  Template Morphing
                </div>
                <button className="v3-drawer-close" onClick={() => setIsOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="v3-template-grid">
                {TEMPLATES.map((t) => {
                  const isActive = activeTemplate === t.id;
                  return (
                    <motion.button
                      key={t.id}
                      className={`v3-template-card ${isActive ? 'active' : ''}`}
                      onClick={() => setActiveTemplate(t.id)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      layout
                    >
                      <div className="v3-tc-preview" />
                      <div className="v3-tc-meta">
                        <div className="v3-tc-title">
                          {t.label}
                          {isActive && <CheckCircle2 size={14} className="v3-tc-check" />}
                        </div>
                        <div className="v3-tc-desc">{t.desc}</div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
