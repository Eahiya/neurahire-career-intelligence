import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { generateResumeStream } from '../../utils/studioAPI';

export default function AutoWriteModal({ isOpen, onClose }) {
  const { resumeData, updateResumeData, saveVersion } = useResumeStudio();
  
  const [targetRole, setTargetRole] = useState(resumeData.targetRole || '');
  const [skillsStr, setSkillsStr] = useState((resumeData.skills || []).join(', '));
  const [expHints, setExpHints] = useState('');
  const [summaryHints, setSummaryHints] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingText, setStreamingText] = useState('');

  // Handle SSR or before mount
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleGenerate = async () => {
    if (!targetRole.trim()) return;
    
    // Save a snapshot of the current resume before overwriting
    saveVersion();

    setIsGenerating(true);
    setStreamingText('');

    const payload = {
      name: resumeData.contact?.name || '',
      role: targetRole,
      tone: resumeData.tone || 'professional',
      summaryHints: summaryHints,
      mySkills: skillsStr,
      experienceHints: expHints,
    };

    try {
      await generateResumeStream(
        payload,
        (chunk) => {
          setStreamingText(prev => prev + chunk);
        },
        (finalResult) => {
          if (finalResult) {
            // Merge the AI result with existing contact info and structure
            const newData = { ...resumeData };
            
            // Overwrite target role
            newData.targetRole = targetRole;

            // Overwrite summary
            if (finalResult.summary) {
              newData.summary = finalResult.summary;
            }

            // Overwrite skills
            if (finalResult.skills && Array.isArray(finalResult.skills)) {
              newData.skills = finalResult.skills;
            }

            // Overwrite experience bullets
            if (finalResult.expBullets && Array.isArray(finalResult.expBullets)) {
              if (newData.experience && newData.experience.length > 0) {
                newData.experience[0].bullets = finalResult.expBullets;
              }
            }

            updateResumeData(newData);
          }
          setIsGenerating(false);
          onClose();
        }
      );
    } catch (err) {
      console.error('Auto-write error:', err);
      setIsGenerating(false);
      alert('Failed to generate resume. Please try again.');
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(8, 9, 10, 0.75)',
              backdropFilter: 'blur(4px)',
              zIndex: 9998,
            }}
            onClick={() => !isGenerating && onClose()}
          />

          {/* Modal Container to handle centering without transform conflicts */}
          <div style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            pointerEvents: 'none', // Let clicks pass through to backdrop
          }}>
            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              style={{
                pointerEvents: 'auto', // Re-enable clicks for modal content
                position: 'relative',
                width: '100%',
                maxWidth: 480,
              background: 'hsla(222, 16%, 12%, 0.98)',
              border: '1px solid var(--v3-border)',
              borderRadius: 16,
              boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
              zIndex: 9999,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              fontFamily: "'Inter', sans-serif",
            }}
          >
            {/* Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              borderBottom: '1px solid var(--v3-border)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={16} color="hsl(262, 70%, 65%)" />
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: 'var(--v3-text-hi)' }}>
                  Auto-Write Resume
                </h3>
              </div>
              {!isGenerating && (
                <button
                  onClick={onClose}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--v3-text-muted)',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {/* Body */}
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {isGenerating ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 40, gap: 16, textAlign: 'center' }}>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  >
                    <Loader2 size={32} color="hsl(262, 70%, 65%)" />
                  </motion.div>
                  <div>
                    <h4 style={{ margin: '0 0 4px', fontSize: '1rem', color: 'var(--v3-text-hi)' }}>Writing your resume...</h4>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--v3-text-subtle)' }}>This usually takes 10-15 seconds</p>
                  </div>
                  {/* Streaming preview snippet */}
                  {streamingText && (
                    <div style={{
                      marginTop: 16,
                      padding: 12,
                      background: 'var(--v3-chrome)',
                      borderRadius: 8,
                      fontSize: '0.75rem',
                      color: 'var(--v3-text-muted)',
                      maxHeight: 100,
                      overflow: 'hidden',
                      textAlign: 'left',
                      fontFamily: 'monospace',
                      width: '100%',
                      opacity: 0.7
                    }}>
                      {streamingText.slice(-150)}...
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--v3-text-muted)', lineHeight: 1.5 }}>
                    Our AI will rewrite your Summary, Skills, and Experience bullets to perfectly match your target role. 
                    <strong style={{ color: 'var(--v3-accent)' }}> A backup version will be saved automatically.</strong>
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--v3-text-hi)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Target Role *</label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={e => setTargetRole(e.target.value)}
                      placeholder="e.g. Senior Frontend Engineer"
                      style={{
                        background: 'var(--v3-chrome)',
                        border: '1px solid var(--v3-border)',
                        color: 'var(--v3-text-hi)',
                        padding: '10px 12px',
                        borderRadius: 8,
                        fontSize: '0.875rem',
                        outline: 'none',
                        fontFamily: "'Inter', sans-serif",
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--v3-text-hi)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Core Skills</label>
                    <input
                      type="text"
                      value={skillsStr}
                      onChange={e => setSkillsStr(e.target.value)}
                      placeholder="React, TypeScript, Next.js..."
                      style={{
                        background: 'var(--v3-chrome)',
                        border: '1px solid var(--v3-border)',
                        color: 'var(--v3-text-hi)',
                        padding: '10px 12px',
                        borderRadius: 8,
                        fontSize: '0.875rem',
                        outline: 'none',
                        fontFamily: "'Inter', sans-serif",
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--v3-text-hi)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Experience Highlights</label>
                    <textarea
                      value={expHints}
                      onChange={e => setExpHints(e.target.value)}
                      placeholder="e.g. Built a dashboard that increased retention by 15%, led a team of 4..."
                      rows={3}
                      style={{
                        background: 'var(--v3-chrome)',
                        border: '1px solid var(--v3-border)',
                        color: 'var(--v3-text-hi)',
                        padding: '10px 12px',
                        borderRadius: 8,
                        fontSize: '0.875rem',
                        outline: 'none',
                        fontFamily: "'Inter', sans-serif",
                        resize: 'none'
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--v3-text-hi)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Tone</label>
                    <div style={{
                        background: 'var(--v3-chrome)',
                        border: '1px solid var(--v3-border)',
                        color: 'var(--v3-text-subtle)',
                        padding: '10px 12px',
                        borderRadius: 8,
                        fontSize: '0.875rem',
                      }}>
                      Currently set to: <strong style={{ color: 'var(--v3-text-hi)', textTransform: 'capitalize' }}>{resumeData.tone || 'Professional'}</strong>
                      <br/>
                      <span style={{ fontSize: '0.7rem' }}>Change tone from the Floating Toolbar.</span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            {!isGenerating && (
              <div style={{
                padding: '16px 20px',
                borderTop: '1px solid var(--v3-border)',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 12,
                background: 'rgba(0,0,0,0.2)'
              }}>
                <button
                  onClick={onClose}
                  style={{
                    background: 'transparent',
                    border: '1px solid var(--v3-border)',
                    color: 'var(--v3-text-hi)',
                    padding: '8px 16px',
                    borderRadius: 6,
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!targetRole.trim()}
                  style={{
                    background: 'hsl(262, 70%, 60%)',
                    border: 'none',
                    color: '#fff',
                    padding: '8px 16px',
                    borderRadius: 6,
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    cursor: targetRole.trim() ? 'pointer' : 'not-allowed',
                    opacity: targetRole.trim() ? 1 : 0.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  <Sparkles size={14} />
                  Auto-Write Draft
                </button>
              </div>
            )}
          </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
