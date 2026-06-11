import React from 'react';
import { motion } from 'framer-motion';
import { History, FileText, ChevronRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function ResumeTimeline({ timelineData }) {
  if (!timelineData || timelineData.length === 0) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#71717a', background: 'rgba(255,255,255,0.01)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.03)' }}>
        <FileText size={32} style={{ color: '#71717a', margin: '0 auto 1rem', display: 'block' }} />
        No resume history recorded. Upload your first resume to start tracking evolution.
      </div>
    );
  }

  return (
    <div style={{
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '24px',
      padding: '2.5rem 2rem',
      marginBottom: '2.5rem'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
        <History size={20} style={{ color: '#6366f1' }} />
        <h2 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: '700', margin: 0, letterSpacing: '-0.01em' }}>Resume Evolution</h2>
      </div>

      <div style={{ position: 'relative', paddingLeft: '1.5rem' }}>
        {/* Vertical Line */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '26px', width: '2px', background: 'rgba(255,255,255,0.1)' }} />

        {timelineData.map((version, index) => {
          const prevVersion = timelineData[index + 1];
          const scoreDelta = prevVersion ? version.ai_score - prevVersion.ai_score : 0;
          
          let DeltaIcon = Minus;
          let deltaColor = '#71717a';
          if (scoreDelta > 0) {
            DeltaIcon = TrendingUp;
            deltaColor = '#10b981';
          } else if (scoreDelta < 0) {
            DeltaIcon = TrendingDown;
            deltaColor = '#ef4444';
          }

          return (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              key={version.id} 
              style={{ position: 'relative', marginBottom: index === timelineData.length - 1 ? 0 : '2rem' }}
            >
              {/* Timeline Dot */}
              <div style={{ 
                position: 'absolute', 
                left: '-16px', 
                top: '0', 
                width: '12px', 
                height: '12px', 
                borderRadius: '50%', 
                background: index === 0 ? '#6366f1' : '#3f3f46',
                border: '3px solid #0a0a0f',
                zIndex: 1,
                boxShadow: index === 0 ? '0 0 12px rgba(99,102,241,0.5)' : 'none'
              }} />

              <div style={{ 
                background: 'rgba(255,255,255,0.03)', 
                border: index === 0 ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(255,255,255,0.05)', 
                borderRadius: '16px', 
                padding: '1.25rem',
                marginLeft: '1.5rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span style={{ color: '#fff', fontWeight: '700', fontSize: '1.1rem' }}>{version.name}</span>
                      {index === 0 && <span style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: '700', textTransform: 'uppercase' }}>Latest</span>}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#71717a' }}>{new Date(version.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                  </div>

                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>AI Score</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: '#fff' }}>{version.ai_score}%</div>
                    </div>
                    
                    {prevVersion && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: deltaColor, background: `rgba(${hexToRgb(deltaColor)}, 0.1)`, padding: '0.35rem 0.6rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '700' }}>
                        <DeltaIcon size={16} />
                        {Math.abs(scoreDelta).toFixed(1)}%
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : null;
}
