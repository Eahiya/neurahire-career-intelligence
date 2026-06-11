import React, { useMemo } from 'react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ResumeMetricsPanel() {
  const { resumeData } = useResumeStudio();

  // Pseudo-live calculations based on content heuristics
  const metrics = useMemo(() => {
    let score = 30;
    let confidence = 'Low';
    let issues = [];

    const summaryLen = (resumeData.summary || '').length;
    if (summaryLen > 100) score += 15;
    else if (summaryLen > 0) issues.push('Summary is too short. Add more impact.');

    const expCount = (resumeData.experience || []).filter(e => e.company).length;
    if (expCount >= 2) score += 20;
    else if (expCount === 1) score += 10;
    else issues.push('Missing experience history.');

    const skillCount = (resumeData.skills || []).filter(Boolean).length;
    if (skillCount > 10) score += 15;
    else if (skillCount > 0) score += 5;
    else issues.push('Add at least 5-10 core skills.');

    const bulletCount = (resumeData.experience || []).reduce((acc, curr) => acc + curr.bullets.filter(Boolean).length, 0);
    if (bulletCount > 6) score += 20;
    else if (bulletCount > 0) score += 10;
    else issues.push('Experience bullets are missing or sparse.');

    if (score > 85) confidence = 'High';
    else if (score > 60) confidence = 'Medium';

    return { score, confidence, issues };
  }, [resumeData]);

  return (
    <div className="rs-metrics-panel">
      <div style={{ color: '#737373', fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '8px' }}>
        Document Intelligence
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span style={{ fontSize: '13px', color: '#a3a3a3' }}>ATS Health Score</span>
          <span style={{ fontSize: '14px', fontWeight: 500, color: metrics.score > 75 ? '#a7f3d0' : '#fde68a' }}>{metrics.score}/100</span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: '#a3a3a3' }}>Scan Confidence</span>
          <span style={{ fontSize: '13px', color: '#d4d4d4' }}>{metrics.confidence} Match</span>
        </div>
      </div>

      <div style={{ marginTop: '40px' }}>
        <span style={{ fontSize: '11px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Suggestions</span>
        <ul style={{ listStyle: 'none', padding: 0, margin: '16px 0 0 0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {metrics.issues.length === 0 ? (
            <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ fontSize: '13px', color: '#525252', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <CheckCircle2 size={14} /> Resume is looking strong.
            </motion.li>
          ) : (
            metrics.issues.map((iss, i) => (
              <motion.li key={i} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} style={{ fontSize: '13px', color: '#a3a3a3', lineHeight: 1.5, display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#737373', marginTop: '7px', flexShrink: 0 }} />
                {iss}
              </motion.li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
