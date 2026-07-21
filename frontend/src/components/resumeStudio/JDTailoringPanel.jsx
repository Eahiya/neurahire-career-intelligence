import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Target, Brain, CheckCircle2, AlertCircle, Plus, Wand2 } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { analyzeResumeText, serializeResume, enhanceAchievement, genId } from '../../utils/studioAPI';
import { toast } from 'react-hot-toast';

export default function JDTailoringPanel() {
  const { resumeData, updateResumeData } = useResumeStudio();
  
  const [step, setStep] = useState('input');
  const [jdText, setJdText] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isGeneratingBullet, setIsGeneratingBullet] = useState(false);

  const handleAnalyze = async () => {
    if (!jdText.trim()) {
      toast.error('Please paste a Job Description first.');
      return;
    }

    setStep('analyzing');

    try {
      // Serialize the structured resume into text the backend can score
      const rawResumeText = serializeResume(resumeData);

      // Hit the real FastAPI scoring endpoint (resume vs. this JD)
      const response = await analyzeResumeText(rawResumeText, jdText);
      const data = response && response.data;

      if (data) {
        // The backend extracts JD keywords and splits them by presence in the
        // resume. We take the full JD keyword set and let the live matcher
        // below re-evaluate it as the user edits their resume.
        const matched = data.matched_skills || [];
        const missing = data.missing_skills || data.missing_keywords || [];
        const detected = Array.from(new Set([...matched, ...missing].map(k => String(k).trim()).filter(Boolean)));

        setAnalysis({
          detectedKeywords: detected,
          atsScore: Math.round(data.ats_score ?? data.final_score ?? 0),
        });
        setStep('dashboard');
        toast.success('ATS analysis complete');
      } else {
        throw new Error('No data returned');
      }
    } catch (err) {
      toast.error('AI analysis failed. Please try again.');
      setStep('input');
    }
  };

  // ── LIVE KEYWORD MATCHING ENGINE ─────────────────────────────
  const { foundKeywords, missingKeywords, matchScore } = useMemo(() => {
    if (!analysis) return { foundKeywords: [], missingKeywords: [], matchScore: 0 };
    
    // Flatten resume data into a searchable blob
    const resumeTextBlob = JSON.stringify(resumeData).toLowerCase();
    
    const found = [];
    const missing = [];
    
    analysis.detectedKeywords.forEach(kw => {
      // Basic match (in reality, we'd use NLP stemming)
      if (resumeTextBlob.includes(kw.toLowerCase())) {
        found.push(kw);
      } else {
        missing.push(kw);
      }
    });

    const score = analysis.detectedKeywords.length > 0 
      ? Math.round((found.length / analysis.detectedKeywords.length) * 100) 
      : 100;

    return { foundKeywords: found, missingKeywords: missing, matchScore: score };
  }, [analysis, resumeData]);

  // ── AI BULLET GENERATOR (real backend) ───────────────────────
  const handleGenerateBullet = async (keyword) => {
    if (!resumeData.experience || resumeData.experience.length === 0) {
      toast.error('Please add an Experience entry first.');
      return;
    }
    setIsGeneratingBullet(keyword);
    const toastId = toast.loading(`AI designing a bullet for "${keyword}"...`);
    const role = resumeData.targetRole || resumeData.experience[0]?.title || 'Professional';

    // Seed a draft grounded in the keyword, then have the backend enhance it.
    const seed = `Delivered measurable impact using ${keyword}`;
    let bullet = '';
    try {
      const res = await enhanceAchievement(seed, role);
      bullet = (res && res.enhanced) ? res.enhanced.trim() : '';
    } catch (e) {
      bullet = '';
    }
    if (!bullet) {
      // Deterministic fallback if the AI call fails
      bullet = `Leveraged ${keyword} to deliver measurable results and advance ${role} objectives.`;
    }

    const newData = { ...resumeData, experience: resumeData.experience.map((e, i) =>
      i === 0 ? { ...e, bullets: [...(e.bullets || []), bullet] } : e
    ) };
    updateResumeData(newData);
    toast.success(`Added a "${keyword}" bullet to your Experience.`, { id: toastId });
    setIsGeneratingBullet(false);
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--v3-border)', background: 'var(--v3-bg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Target size={18} color="var(--v3-accent)" />
          <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--v3-text-hi)', margin: 0 }}>JD · ATS Matcher</h2>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        <AnimatePresence mode="wait">
          
          {step === 'input' && (
            <motion.div key="input" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--v3-text-main)', lineHeight: 1.5, marginBottom: '20px' }}>
                Paste your target Job Description. Our engine will actively monitor your resume as you type and identify missing keywords in real-time.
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
                Activate ATS Radar
              </button>
            </motion.div>
          )}

          {step === 'analyzing' && (
            <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px' }}>
              <div style={{ position: 'relative', width: '60px', height: '60px', marginBottom: '24px' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} style={{ position: 'absolute', inset: 0, border: '2px solid transparent', borderTopColor: 'var(--v3-accent)', borderRadius: '50%' }} />
                <motion.div animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 3, ease: "linear" }} style={{ position: 'absolute', inset: '8px', border: '2px solid transparent', borderBottomColor: 'var(--v3-ai-violet)', borderRadius: '50%' }} />
                <Target size={24} color="var(--v3-text-hi)" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
              </div>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--v3-text-hi)', marginBottom: '8px' }}>Scanning ATS Matrix</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--v3-text-muted)', textAlign: 'center' }}>Extracting hard skills and cross-referencing against your document...</p>
            </motion.div>
          )}

          {step === 'dashboard' && analysis && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              
              {/* Score Header */}
              <div style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: '12px', border: '1px solid var(--v3-border)'
              }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--v3-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Live Match Score</div>
                  <div style={{ fontSize: '2rem', fontWeight: 700, color: matchScore > 75 ? 'hsl(142, 70%, 55%)' : matchScore > 40 ? 'hsl(40, 90%, 60%)' : 'hsl(0, 80%, 65%)' }}>
                    {matchScore}%
                  </div>
                </div>
                {matchScore === 100 ? (
                  <CheckCircle2 size={40} color="hsl(142, 70%, 55%)" opacity={0.2} />
                ) : (
                  <AlertCircle size={40} color="hsl(40, 90%, 60%)" opacity={0.2} />
                )}
              </div>

              {/* Missing Keywords (Actionable) */}
              {missingKeywords.length > 0 && (
                <div>
                  <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(0, 80%, 70%)', fontWeight: 600, marginBottom: '12px', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <AlertCircle size={14} /> Missing Keywords
                  </h4>
                  <p style={{ fontSize: '0.75rem', color: 'var(--v3-text-muted)', marginBottom: '12px' }}>
                    Click a keyword to have AI auto-generate a bullet point for your experience section.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <AnimatePresence>
                      {missingKeywords.map(kw => (
                        <motion.button 
                          key={kw}
                          layout
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.8, opacity: 0 }}
                          onClick={() => handleGenerateBullet(kw)}
                          disabled={isGeneratingBullet}
                          style={{ 
                            padding: '6px 12px', 
                            background: 'hsla(0, 80%, 65%, 0.1)', 
                            border: '1px solid hsla(0, 80%, 65%, 0.3)', 
                            borderRadius: '16px', 
                            fontSize: '0.75rem', 
                            color: 'hsl(0, 80%, 75%)', 
                            textTransform: 'capitalize',
                            cursor: isGeneratingBullet ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'all 0.2s',
                            opacity: isGeneratingBullet && isGeneratingBullet !== kw ? 0.4 : 1
                          }}
                          onMouseEnter={e => !isGeneratingBullet && (e.currentTarget.style.background = 'hsla(0, 80%, 65%, 0.2)')}
                          onMouseLeave={e => !isGeneratingBullet && (e.currentTarget.style.background = 'hsla(0, 80%, 65%, 0.1)')}
                        >
                          {isGeneratingBullet === kw ? <Wand2 size={12} className="spin-anim" /> : <Plus size={12} />}
                          {kw}
                        </motion.button>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* Found Keywords */}
              <div>
                <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'hsl(142, 70%, 55%)', fontWeight: 600, marginBottom: '12px', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <CheckCircle2 size={14} /> Found in Resume
                </h4>
                {foundKeywords.length === 0 ? (
                  <p style={{ fontSize: '0.75rem', color: 'var(--v3-text-muted)' }}>None found yet. Add keywords to your resume.</p>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <AnimatePresence>
                      {foundKeywords.map(kw => (
                        <motion.span 
                          key={kw}
                          layout
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          style={{ 
                            padding: '6px 12px', 
                            background: 'hsla(142, 70%, 55%, 0.1)', 
                            border: '1px solid hsla(142, 70%, 55%, 0.3)', 
                            borderRadius: '16px', 
                            fontSize: '0.75rem', 
                            color: 'hsl(142, 70%, 65%)', 
                            textTransform: 'capitalize' 
                          }}
                        >
                          {kw}
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              <button 
                onClick={() => setStep('input')}
                style={{ width: '100%', padding: '12px', background: 'transparent', border: '1px solid var(--v3-border)', borderRadius: '8px', color: 'var(--v3-text-main)', cursor: 'pointer', fontSize: '0.85rem', transition: 'all 0.2s', marginTop: 'auto' }}
              >
                Scan New JD
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
