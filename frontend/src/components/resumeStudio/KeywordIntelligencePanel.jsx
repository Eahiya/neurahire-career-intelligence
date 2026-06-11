import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, CheckCircle2, AlertCircle, ChevronRight, Zap } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';

// Simulated keyword extraction based on common roles
const getTargetKeywords = (role) => {
  const r = (role || '').toLowerCase();
  if (r.includes('frontend') || r.includes('react')) return ['React', 'JavaScript', 'TypeScript', 'CSS', 'UI/UX', 'Performance', 'Redux'];
  if (r.includes('backend') || r.includes('node')) return ['Node.js', 'API', 'Database', 'SQL', 'System Design', 'Microservices', 'AWS'];
  if (r.includes('data')) return ['Python', 'SQL', 'Machine Learning', 'Data Analysis', 'Statistics', 'Pandas', 'Visualization'];
  if (r.includes('product') || r.includes('pm')) return ['Roadmap', 'Strategy', 'Agile', 'Stakeholder Management', 'User Research', 'KPIs'];
  return ['Leadership', 'Communication', 'Problem Solving', 'Project Management', 'Strategy', 'Collaboration'];
};

export default function KeywordIntelligencePanel() {
  const { resumeData } = useResumeStudio();
  const [isOpen, setIsOpen] = useState(false);
  const [keywords, setKeywords] = useState([]);
  
  useEffect(() => {
    setKeywords(getTargetKeywords(resumeData.targetRole));
  }, [resumeData.targetRole]);

  // Very basic matching: check if keyword exists in skills or anywhere in a naive dump of the resume data
  const resumeText = JSON.stringify(resumeData).toLowerCase();
  
  const matched = keywords.filter(k => resumeText.includes(k.toLowerCase()));
  const missing = keywords.filter(k => !resumeText.includes(k.toLowerCase()));
  const score = Math.round((matched.length / Math.max(keywords.length, 1)) * 100);

  return (
    <>
      {/* Floating Toggle Button */}
      <motion.button
        className="v3-keyword-toggle"
        onClick={() => setIsOpen(true)}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: isOpen ? 0 : 1, x: isOpen ? 20 : 0, pointerEvents: isOpen ? 'none' : 'auto' }}
        transition={{ duration: 0.3 }}
      >
        <Target size={16} />
        <div className="v3-keyword-score">
          {score}% Match
        </div>
      </motion.button>

      {/* Slide-out Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="v3-keyword-panel"
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="v3-keyword-header">
              <div className="v3-keyword-title">
                <Target size={14} className="v3-keyword-icon" />
                Target Intelligence
              </div>
              <button className="v3-keyword-close" onClick={() => setIsOpen(false)}>
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="v3-keyword-content">
              <div className="v3-keyword-role">
                <span className="v3-keyword-label">Optimizing for</span>
                <div className="v3-keyword-value">{resumeData.targetRole || 'General Role'}</div>
              </div>

              <div className="v3-keyword-progress">
                <div className="v3-progress-bar">
                  <div className="v3-progress-fill" style={{ width: `${score}%` }} />
                </div>
                <div className="v3-progress-text">{score}% Keyword Alignment</div>
              </div>

              {missing.length > 0 && (
                <div className="v3-keyword-group">
                  <div className="v3-keyword-group-title missing">
                    <AlertCircle size={12} /> High-Impact Missing Keywords
                  </div>
                  <div className="v3-keyword-chips">
                    {missing.map(k => (
                      <div key={k} className="v3-k-chip missing">
                        <Zap size={10} /> {k}
                      </div>
                    ))}
                  </div>
                  <div className="v3-keyword-hint">
                    Add these to your skills or bullet points to pass ATS filters.
                  </div>
                </div>
              )}

              {matched.length > 0 && (
                <div className="v3-keyword-group">
                  <div className="v3-keyword-group-title matched">
                    <CheckCircle2 size={12} /> Matched Keywords
                  </div>
                  <div className="v3-keyword-chips">
                    {matched.map(k => (
                      <div key={k} className="v3-k-chip matched">
                        {k}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
