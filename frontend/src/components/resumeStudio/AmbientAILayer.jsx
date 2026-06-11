// =========================================
// AmbientAILayer.jsx — V3.1 Invisible Intelligence
// Calmer · More editorial · Less visible
// =========================================
import React, { useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';

// Calm, editorial recruiter observations — no aggressive alerts
const OBSERVATIONS = {
  noSummary:      'A professional summary helps recruiters understand your value proposition at a glance.',
  shortSummary:   'Recruiters may expect a more developed summary — two to three sentences is the standard.',
  noExperience:   'Adding work experience substantially strengthens your candidacy.',
  fewBullets:     'More detail in your experience bullets helps recruiters assess your scope of impact.',
  noSkills:       'A skills section improves keyword matching in applicant tracking systems.',
  fewSkills:      'Most strong candidates list 6–10 core competencies relevant to their target role.',
  noEducation:    'Adding your educational background completes your professional story.',
  incomplete:     'Your resume is taking shape — fill in the remaining sections to strengthen your profile.',
};

function computeScore(resumeData) {
  let score = 30;
  const hints = [];

  const summary = (resumeData.summary || '').trim();
  if (!summary) { hints.push(OBSERVATIONS.noSummary); }
  else if (summary.length < 80) { hints.push(OBSERVATIONS.shortSummary); score += 6; }
  else { score += 20; }

  const exp = (resumeData.experience || []).filter(e => e.company);
  if (!exp.length) hints.push(OBSERVATIONS.noExperience);
  else score += Math.min(exp.length * 10, 20);

  const totalBullets = (resumeData.experience || []).reduce(
    (sum, e) => sum + (e.bullets || []).filter(b => b && b.trim()).length, 0
  );
  if (exp.length && totalBullets < 3) hints.push(OBSERVATIONS.fewBullets);
  else if (totalBullets >= 3) score += 12;

  const skills = (resumeData.skills || []).filter(Boolean);
  if (!skills.length) hints.push(OBSERVATIONS.noSkills);
  else if (skills.length < 5) { hints.push(OBSERVATIONS.fewSkills); score += 4; }
  else score += 10;

  const edu = (resumeData.education || []).filter(e => e.institution);
  if (!edu.length) hints.push(OBSERVATIONS.noEducation);
  else score += 8;

  score = Math.min(Math.round(score), 98);

  let level = 'low';
  if (score >= 78) level = 'high';
  else if (score >= 52) level = 'medium';

  const levelLabel = { high: 'ATS Ready', medium: 'Developing', low: 'Needs Work' }[level];

  return { score, level, levelLabel, hints };
}

export default function AmbientAILayer() {
  const { resumeData, focusMode, setFocusMode } = useResumeStudio();
  const [hintIdx, setHintIdx]         = useState(0);
  const [hintVisible, setHintVisible] = useState(false);
  const [hintTimer, setHintTimer]     = useState(null);

  const { score, level, levelLabel, hints } = useMemo(
    () => computeScore(resumeData),
    [resumeData]
  );

  const showHint = useCallback(() => {
    if (hints.length) setHintVisible(true);
  }, [hints.length]);

  const hideHint = useCallback(() => {
    const t = setTimeout(() => setHintVisible(false), 300);
    setHintTimer(t);
  }, []);

  const cycleHint = () => {
    if (hintTimer) clearTimeout(hintTimer);
    if (hints.length) {
      setHintIdx(i => (i + 1) % hints.length);
      setHintVisible(true);
    }
  };

  const activeHint = hints[hintIdx] || null;

  return (
    <>
      {/* Score pill */}
      <motion.div
        className="v3-ambient-score"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: focusMode ? 0.04 : 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.35, ease: [0.22,1,0.36,1] }}
        onMouseEnter={showHint}
        onMouseLeave={hideHint}
        onClick={cycleHint}
        title={hints.length ? 'Click for recruiter observations' : 'Your resume is strong'}
        style={{ cursor: hints.length ? 'pointer' : 'default' }}
      >
        <span className={`v3-ambient-score-dot ${level}`} />
        <span style={{
          fontWeight: 600,
          color: level === 'high'   ? 'hsl(145,60%,58%)'
               : level === 'medium' ? 'hsl(40,75%,62%)'
               : 'hsl(220,6%,55%)',
          letterSpacing: '-0.01em',
        }}>
          {score}
        </span>
        <span style={{ color: 'var(--v3-text-subtle)', margin: '0 1px' }}>·</span>
        <span style={{ color: 'var(--v3-text-muted)', fontWeight: 400 }}>{levelLabel}</span>
        {hints.length > 0 && (
          <span style={{
            fontSize: '0.6rem',
            color: 'var(--v3-text-subtle)',
            background: 'var(--v3-chrome)',
            border: '1px solid var(--v3-border)',
            borderRadius: '20px',
            padding: '1px 6px',
            marginLeft: 3,
            fontWeight: 500,
          }}>
            {hints.length}
          </span>
        )}
      </motion.div>

      {/* Recruiter observation — elegant floating hint */}
      <AnimatePresence>
        {hintVisible && activeHint && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 3 }}
            transition={{ duration: 0.18, ease: [0.22,1,0.36,1] }}
            onMouseEnter={() => { if (hintTimer) clearTimeout(hintTimer); }}
            onMouseLeave={hideHint}
            style={{
              position: 'fixed',
              bottom: 58,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 26,
              background: 'hsla(222,14%,11%,0.97)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderLeft: '2px solid hsl(40,78%,60%)',
              borderRadius: 10,
              padding: '9px 14px',
              maxWidth: 340,
              width: 'max-content',
              fontSize: '0.775rem',
              lineHeight: 1.58,
              color: 'hsl(220,8%,66%)',
              fontStyle: 'italic',
              fontFamily: "'Crimson Pro', Georgia, serif",
              letterSpacing: '0.005em',
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
              backdropFilter: 'blur(12px)',
              userSelect: 'none',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 8,
            }}
          >
            <span style={{
              fontStyle: 'normal',
              fontSize: '0.58rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'hsl(40,78%,60%)',
              whiteSpace: 'nowrap',
              fontFamily: "'Inter', sans-serif",
              paddingTop: 2,
              flexShrink: 0,
            }}>
              Recruiter
            </span>
            <span>{activeHint}</span>
            {hints.length > 1 && (
              <span style={{
                marginLeft: 4,
                fontSize: '0.6rem',
                color: 'var(--v3-text-subtle)',
                fontStyle: 'normal',
                fontFamily: "'Inter', sans-serif",
                flexShrink: 0,
                paddingTop: 2,
              }}>
                {hintIdx + 1}/{hints.length}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Focus toggle */}
      <motion.button
        className="v3-focus-toggle"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.65, duration: 0.3 }}
        onClick={() => setFocusMode(f => !f)}
        title={focusMode ? 'Exit focus mode (Esc)' : 'Enter focus mode'}
      >
        {focusMode ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
      </motion.button>
    </>
  );
}
