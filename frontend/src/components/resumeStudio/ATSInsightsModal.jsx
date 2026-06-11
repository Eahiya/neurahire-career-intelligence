import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, AlertTriangle, Info, Zap } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';

export default function ATSInsightsModal({ isOpen, onClose }) {
  const { resumeData } = useResumeStudio();

  if (!isOpen) return null;

  const calculateScore = () => {
    let score = 54;
    const insights = [];

    // Summary checks
    if (!resumeData?.summary) {
      insights.push({ type: 'warning', msg: 'Missing Professional Summary' });
    } else if (resumeData.summary.length > 100) {
      score += 15;
      insights.push({ type: 'success', msg: 'Professional Summary length is optimal' });
    } else {
      insights.push({ type: 'info', msg: 'Expand Professional Summary for better impact' });
    }

    // Experience checks
    if (!resumeData?.experience?.length) {
      insights.push({ type: 'warning', msg: 'Missing Experience section' });
    } else {
      score += 20;
      insights.push({ type: 'success', msg: 'Experience section is present' });
      
      const totalBullets = resumeData.experience.reduce((acc, exp) => acc + (exp.bullets?.length || 0), 0);
      if (totalBullets < 3) {
        insights.push({ type: 'info', msg: 'Add more bullet points to your experience' });
      } else {
        insights.push({ type: 'success', msg: 'Good amount of experience details' });
      }
    }

    // Skills checks
    if (!resumeData?.skills?.length) {
      insights.push({ type: 'warning', msg: 'Missing Skills section' });
    } else if (resumeData.skills.length > 5) {
      score += 10;
      insights.push({ type: 'success', msg: 'Skills section is well populated' });
    } else {
      insights.push({ type: 'info', msg: 'Add more skills to improve keyword matching' });
    }

    return {
      score: Math.min(score, 99),
      insights
    };
  };

  const { score, insights } = calculateScore();
  const scoreColor = score > 80 ? '#10b981' : score > 60 ? '#f59e0b' : '#ef4444';

  return (
    <>
      <div 
        style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }} 
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 1001,
          background: 'var(--v3-chrome)',
          border: '1px solid var(--v3-border)',
          borderRadius: '16px',
          padding: '24px',
          width: '90%',
          maxWidth: '500px',
          boxShadow: 'var(--v3-shadow-lg)',
          color: 'var(--v3-text-hi)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Zap color={scoreColor} fill={scoreColor} />
            Live ATS Intelligence
          </h2>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--v3-text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '24px', padding: '16px', background: 'var(--v3-bg)', borderRadius: '12px', border: '1px solid var(--v3-border)' }}>
          <div style={{ fontSize: '3rem', fontWeight: 700, color: scoreColor }}>
            {score}
          </div>
          <div>
            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>Overall ATS Score</div>
            <div style={{ color: 'var(--v3-text-muted)', fontSize: '0.9rem' }}>
              {score > 80 ? 'Excellent! Your resume is highly optimized.' : score > 60 ? 'Good, but there is room for improvement.' : 'Needs significant work before applying.'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {insights.map((insight, idx) => (
            <div key={idx} style={{ 
              display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px', borderRadius: '8px',
              background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)'
            }}>
              {insight.type === 'success' && <CheckCircle2 size={18} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />}
              {insight.type === 'warning' && <AlertTriangle size={18} color="#ef4444" style={{ flexShrink: 0, marginTop: '2px' }} />}
              {insight.type === 'info' && <Info size={18} color="#3b82f6" style={{ flexShrink: 0, marginTop: '2px' }} />}
              
              <div style={{ fontSize: '0.9rem', color: 'var(--v3-text-main)', lineHeight: 1.5 }}>
                {insight.msg}
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </>
  );
}
