import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Sparkles, AlertTriangle } from 'lucide-react';

export default function JDTailoringReviewUI({ proposals, gapAnalysis, onApplyAll, onApplyPartial, onCancel }) {
  const [selectedProposals, setSelectedProposals] = useState(
    proposals.reduce((acc, p) => ({ ...acc, [p.id]: true }), {})
  );

  const toggleProposal = (id) => {
    setSelectedProposals(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleApply = () => {
    const accepted = proposals.filter(p => selectedProposals[p.id]);
    onApplyPartial(accepted);
  };

  return (
    <div className="v3-tailor-review" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {gapAnalysis && (
        <div style={{ background: 'hsla(30, 80%, 50%, 0.1)', border: '1px solid var(--v3-amber)', borderRadius: '12px', padding: '16px' }}>
          <h3 style={{ fontSize: '0.9rem', color: 'var(--v3-amber)', display: 'flex', alignItems: 'center', gap: '6px', margin: '0 0 12px 0' }}>
            <AlertTriangle size={16} /> {gapAnalysis.title}
          </h3>
          <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--v3-text-hi)', fontSize: '0.85rem', lineHeight: 1.5 }}>
            {gapAnalysis.warnings.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}

      <div>
        <h3 style={{ fontSize: '1rem', color: 'var(--v3-text-hi)', margin: '0 0 12px 0' }}>Suggested AI Improvements</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--v3-text-muted)', marginBottom: '16px' }}>
          Select the improvements you'd like to apply. Your authenticity remains intact.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {proposals.map(p => {
            const isSelected = selectedProposals[p.id];
            return (
              <motion.div 
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  border: `1px solid ${isSelected ? 'var(--v3-accent)' : 'var(--v3-border)'}`,
                  background: isSelected ? 'hsla(228, 54%, 63%, 0.05)' : 'var(--v3-chrome)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  transition: 'all 0.2s ease'
                }}
              >
                <div 
                  onClick={() => toggleProposal(p.id)}
                  style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', borderBottom: isSelected ? '1px solid hsla(228, 54%, 63%, 0.1)' : '1px solid var(--v3-border)' }}
                >
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--v3-text-hi)' }}>{p.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--v3-text-subtle)', marginTop: '4px' }}>{p.reason}</div>
                  </div>
                  <div style={{ 
                    width: '24px', height: '24px', borderRadius: '50%', 
                    background: isSelected ? 'var(--v3-accent)' : 'var(--v3-bg)', 
                    border: `1px solid ${isSelected ? 'var(--v3-accent)' : 'var(--v3-border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {isSelected && <Check size={14} color="#fff" />}
                  </div>
                </div>
                
                {isSelected && (
                  <div style={{ padding: '16px', display: 'flex', gap: '16px', background: 'rgba(0,0,0,0.2)' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--v3-amber)', marginBottom: '8px', fontWeight: 600 }}>Before</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--v3-text-muted)', lineHeight: 1.5, opacity: 0.6, textDecoration: 'line-through' }}>
                        {Array.isArray(p.before) ? p.before.join(', ') : p.before}
                      </div>
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--v3-accent)', marginBottom: '8px', fontWeight: 600 }}>After</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--v3-text-hi)', lineHeight: 1.5 }}>
                        {Array.isArray(p.after) ? p.after.join(', ') : p.after}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
        <button 
          onClick={onCancel}
          style={{ flex: 1, padding: '12px', background: 'var(--v3-chrome)', border: '1px solid var(--v3-border)', borderRadius: '8px', color: 'var(--v3-text-main)', cursor: 'pointer', fontWeight: 500 }}
        >
          Cancel
        </button>
        <button 
          onClick={handleApply}
          style={{ flex: 2, padding: '12px', background: 'var(--v3-primary)', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          <Sparkles size={16} />
          Apply Selected Changes
        </button>
      </div>

    </div>
  );
}
