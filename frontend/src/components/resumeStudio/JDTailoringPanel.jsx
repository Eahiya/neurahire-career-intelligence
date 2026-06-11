import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Target, Brain, ArrowRight, Zap, CheckCircle2 } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { analyzeJobDescription, generateTailoringProposals } from '../../utils/JDSemanticEngine';
import JDTailoringReviewUI from './JDTailoringReviewUI';
import { toast } from 'react-hot-toast';

export default function JDTailoringPanel() {
  const { isTailoringPanelOpen, setIsTailoringPanelOpen, resumeData, updateResumeData, saveVersion } = useResumeStudio();
  
  // 'input' | 'analyzing' | 'review' | 'persistent'
  const [step, setStep] = useState('input');
  const [jdText, setJdText] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [proposals, setProposals] = useState(null);
  const [gapAnalysis, setGapAnalysis] = useState(null);


  const handleAnalyze = async () => {
    if (!jdText.trim()) {
      toast.error('Please paste a Job Description first.');
      return;
    }

    setStep('analyzing');
    
    try {
      const jdAnalysis = await analyzeJobDescription(jdText);
      setAnalysis(jdAnalysis);

      const { proposals: newProps, gapAnalysis: newGaps } = await generateTailoringProposals(jdAnalysis, resumeData);
      setProposals(newProps);
      setGapAnalysis(newGaps);

      setStep('review');
    } catch (err) {
      toast.error('Failed to analyze JD. Please try again.');
      setStep('input');
    }
  };

  const handleApplyPartial = (acceptedProposals) => {
    if (acceptedProposals.length > 0) {
      saveVersion(); // Snapshot before applying
      
      const newData = { ...resumeData };
      acceptedProposals.forEach(p => {
        if (p.applyTo === 'skills') {
          newData.skills = p.after;
        } else if (p.applyTo === 'summary') {
          newData.summary = p.after;
        }
      });

      updateResumeData(newData);
      toast.success(`Applied ${acceptedProposals.length} strategic enhancements.`);
    }

    setStep('persistent');
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'absolute',
        top: '60px',
        right: '24px',
        bottom: '24px',
        width: '400px',
        background: 'hsla(222, 14%, 11%, 0.95)',
        backdropFilter: 'blur(16px)',
        border: '1px solid var(--v3-border)',
        borderRadius: '16px',
        boxShadow: 'var(--v3-shadow-lg)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 40,
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--v3-border)', background: 'var(--v3-chrome)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Target size={18} color="var(--v3-accent)" />
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--v3-text-hi)', margin: 0 }}>Target Job Intelligence</h2>
        </div>
        <button onClick={() => setIsTailoringPanelOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--v3-text-muted)', cursor: 'pointer' }}>
          <X size={18} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        <AnimatePresence mode="wait">
          
          {step === 'input' && (
            <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--v3-text-main)', lineHeight: 1.5, marginBottom: '20px' }}>
                Paste a job description below. We'll analyze recruiter intent, extract core requirements, and generate granular tailored suggestions to drastically improve your alignment score.
              </p>
              
              <textarea
                value={jdText}
                onChange={e => setJdText(e.target.value)}
                placeholder="Paste Job Description here..."
                style={{
                  width: '100%',
                  height: '300px',
                  background: 'rgba(0,0,0,0.2)',
                  border: '1px solid var(--v3-border)',
                  borderRadius: '12px',
                  padding: '16px',
                  color: 'var(--v3-text-hi)',
                  fontSize: '0.85rem',
                  lineHeight: 1.6,
                  resize: 'none',
                  outline: 'none',
                  fontFamily: 'var(--v3-font-sans)',
                  marginBottom: '20px'
                }}
                onFocus={e => e.target.style.borderColor = 'var(--v3-accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--v3-border)'}
              />

              <button 
                onClick={handleAnalyze}
                disabled={!jdText.trim()}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: jdText.trim() ? 'var(--v3-primary)' : 'var(--v3-chrome)',
                  color: jdText.trim() ? '#fff' : 'var(--v3-text-muted)',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  cursor: jdText.trim() ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s'
                }}
              >
                <Brain size={18} />
                Analyze Target Role
              </button>
            </motion.div>
          )}

          {step === 'analyzing' && (
            <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px' }}>
              <div style={{ position: 'relative', width: '60px', height: '60px', marginBottom: '24px' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} style={{ position: 'absolute', inset: 0, border: '2px solid transparent', borderTopColor: 'var(--v3-accent)', borderRadius: '50%' }} />
                <motion.div animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }} style={{ position: 'absolute', inset: '8px', border: '2px solid transparent', borderBottomColor: 'var(--v3-ai-violet)', borderRadius: '50%' }} />
                <Brain size={24} color="var(--v3-text-hi)" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
              </div>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--v3-text-hi)', marginBottom: '8px' }}>Semantic Analysis Active</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--v3-text-muted)', textAlign: 'center' }}>Extracting recruiter priorities and comparing to your active workspace...</p>
            </motion.div>
          )}

          {step === 'review' && proposals && (
            <motion.div key="review" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <JDTailoringReviewUI 
                proposals={proposals} 
                gapAnalysis={gapAnalysis} 
                onApplyPartial={handleApplyPartial} 
                onCancel={() => setStep('input')}
              />
            </motion.div>
          )}

          {step === 'persistent' && analysis && (
            <motion.div key="persistent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: 'hsla(145, 60%, 58%, 0.1)', border: '1px solid hsla(145, 60%, 58%, 0.2)', padding: '16px', borderRadius: '12px' }}>
                <CheckCircle2 size={32} color="hsl(145, 60%, 58%)" />
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--v3-text-hi)' }}>High Alignment Verified</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--v3-text-muted)' }}>Resume is currently optimized for this JD.</div>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--v3-text-subtle)', fontWeight: 600, marginBottom: '12px', letterSpacing: '0.05em' }}>Target Highlights</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--v3-text-muted)' }}>Primary Focus</span>
                    <span style={{ color: 'var(--v3-text-hi)', fontWeight: 500, textTransform: 'capitalize' }}>{analysis.primaryFocus}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--v3-text-muted)' }}>Seniority</span>
                    <span style={{ color: 'var(--v3-text-hi)', fontWeight: 500 }}>{analysis.seniority}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--v3-text-subtle)', fontWeight: 600, marginBottom: '12px', letterSpacing: '0.05em' }}>Core JD Keywords</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {analysis.detectedKeywords.map(kw => (
                    <span key={kw} style={{ padding: '4px 8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--v3-border)', borderRadius: '16px', fontSize: '0.7rem', color: 'var(--v3-text-main)', textTransform: 'capitalize' }}>
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => setStep('input')}
                style={{ width: '100%', padding: '12px', background: 'transparent', border: '1px solid var(--v3-border)', borderRadius: '8px', color: 'var(--v3-text-main)', cursor: 'pointer', fontSize: '0.85rem', transition: 'all 0.2s', marginTop: 'auto' }}
              >
                Start Over / New JD
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </motion.div>
  );
}
