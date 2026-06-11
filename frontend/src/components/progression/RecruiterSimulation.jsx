import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Code, Building, Briefcase, ChevronRight, AlertCircle, EyeOff, Target } from 'lucide-react';
import { fetchRecruiterSimulation } from '../../utils/apiClient';

const PERSONAS = [
  { id: 'startup', label: 'Series A/B Startup', icon: Rocket, color: '#f97316' },
  { id: 'faang', label: 'FAANG / Big Tech', icon: Code, color: '#3b82f6' },
  { id: 'enterprise', label: 'Fortune 500 Enterprise', icon: Building, color: '#10b981' }
];

import { Rocket } from 'lucide-react';

export default function RecruiterSimulation({ resumeText, targetRole }) {
  const [activePersona, setActivePersona] = useState('startup');
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runSimulation = async (personaId) => {
    setActivePersona(personaId);
    if (!resumeText) return;
    
    setLoading(true);
    setSimulation(null);
    setError(null);
    
    try {
      const res = await fetchRecruiterSimulation({
        resume_text: resumeText,
        target_role: targetRole || "Software Engineer",
        persona: personaId
      });
      if (res && res.result) {
        setSimulation(res.result);
      } else {
        setError("Simulation failed to parse response.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to run recruiter simulation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: "24px",
      padding: "2.5rem 2rem",
      marginBottom: "2.5rem"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Users size={20} style={{ color: "#a855f7" }} />
            <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Recruiter Simulation Engine</h2>
          </div>
          <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>
            Simulate how different hiring managers interpret your profile based on real-world parsing biases.
          </p>
        </div>
      </div>

      {/* Persona Selector */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        {PERSONAS.map(p => {
          const isActive = activePersona === p.id;
          return (
            <button
              key={p.id}
              onClick={() => runSimulation(p.id)}
              disabled={loading}
              style={{
                flex: '1 1 200px',
                background: isActive ? `rgba(${hexToRgb(p.color)}, 0.1)` : 'rgba(255,255,255,0.02)',
                border: `1px solid ${isActive ? p.color : 'rgba(255,255,255,0.05)'}`,
                padding: '1.25rem',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: loading ? 'wait' : 'pointer',
                transition: 'all 0.2s',
                opacity: loading && !isActive ? 0.5 : 1
              }}
            >
              <div style={{
                background: isActive ? p.color : 'rgba(255,255,255,0.05)',
                color: isActive ? '#fff' : '#a1a1aa',
                padding: '0.5rem',
                borderRadius: '10px'
              }}>
                <p.icon size={18} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ color: isActive ? '#fff' : '#a1a1aa', fontWeight: '600', fontSize: '0.95rem' }}>{p.label}</div>
                <div style={{ color: '#71717a', fontSize: '0.75rem', marginTop: '0.1rem' }}>Click to simulate</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Simulation Results */}
      {loading && (
        <div style={{ padding: '3rem', textAlign: 'center' }}>
          <div className="v3-toolbar-spinner" style={{ borderColor: 'rgba(255,255,255,0.1)', borderTopColor: '#a855f7', width: 24, height: 24, margin: '0 auto 1rem' }} />
          <div style={{ color: '#a1a1aa', fontSize: '0.9rem', fontWeight: '500' }}>Running multi-shot recruiter persona evaluation...</div>
        </div>
      )}

      {error && !loading && (
        <div style={{ color: '#f87171', background: 'rgba(239,68,68,0.1)', padding: '1rem', borderRadius: '12px', textAlign: 'center' }}>
          {error}
        </div>
      )}

      <AnimatePresence mode="wait">
        {simulation && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
          >
            {/* Brutal Summary */}
            <div style={{ background: 'rgba(255,255,255,0.02)', borderLeft: `3px solid ${PERSONAS.find(p=>p.id===activePersona)?.color}`, padding: '1.5rem', borderRadius: '0 16px 16px 0', marginBottom: '2rem' }}>
              <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: '#a1a1aa', fontWeight: '700', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>Recruiter's 6-Second Conclusion</div>
              <div style={{ fontSize: '1.2rem', color: '#fff', lineHeight: '1.5', fontFamily: "'Crimson Pro', serif", fontStyle: 'italic' }}>
                "{simulation.summary}"
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
              {/* Strongest Signals */}
              <div style={{ background: 'rgba(16,185,129,0.03)', border: '1px solid rgba(16,185,129,0.15)', padding: '1.5rem', borderRadius: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <Target size={18} color="#10b981" />
                  <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#34d399' }}>Strongest Hiring Signals</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#e2e8f0', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {simulation.strongest_signals?.map((sig, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{sig}</li>)}
                </ul>
              </div>

              {/* Rejection Risks */}
              <div style={{ background: 'rgba(244,63,94,0.03)', border: '1px solid rgba(244,63,94,0.15)', padding: '1.5rem', borderRadius: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <AlertCircle size={18} color="#f43f5e" />
                  <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#fb7185' }}>Immediate Rejection Risks</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#e2e8f0', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {simulation.rejection_risks?.map((risk, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{risk}</li>)}
                </ul>
              </div>

              {/* Attention Drop Zones */}
              <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: '1.5rem', borderRadius: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <EyeOff size={18} color="#94a3b8" />
                  <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#cbd5e1' }}>Attention Drop Zones</span>
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                  {simulation.attention_drop_zones?.map((zone, i) => <li key={i} style={{ marginBottom: '0.5rem' }}>{zone}</li>)}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Utility for hover colors
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : null;
}
