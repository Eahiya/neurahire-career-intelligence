import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Eye, ScanSearch, CheckCircle2, AlertCircle, LayoutList, Zap, BarChart2, Compass, Filter, Crosshair, Target, Loader2 } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { fetchRecruiterCritique } from '../../utils/studioAPI';

export default function RecruiterIntelligencePanel() {
  const { resumeData, isRecruiterMode, setIsRecruiterMode } = useResumeStudio();

  const [isLoading, setIsLoading] = useState(true);
  const [metrics, setMetrics] = useState({ score: 0, hierarchy: 0, brevity: 0 });
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    if (!isRecruiterMode || !resumeData) return;

    let isMounted = true;
    setIsLoading(true);

    const fetchData = async () => {
      const response = await fetchRecruiterCritique(resumeData);
      if (isMounted) {
        if (response) {
          setMetrics({
            score: response.overall_score || 0,
            hierarchy: response.hierarchy_score || 0,
            brevity: response.brevity_score || 0
          });
          setInsights(response.insights || []);
        } else {
          // Fallback if network error
          setMetrics({ score: 50, hierarchy: 50, brevity: 50 });
          setInsights([{ type: 'friction', title: 'Network Error', description: 'Could not fetch LLM insights.', action: 'Try again later' }]);
        }
        setIsLoading(false);
      }
    };

    fetchData();

    return () => { isMounted = false; };
  }, [isRecruiterMode, resumeData]);

  if (!isRecruiterMode) return null;

  const scoreColor = metrics.score >= 85 ? '#10b981' : metrics.score >= 70 ? '#f59e0b' : '#ef4444';

  return (
    <div className="v3-side-panel recruiter-panel" style={{ width: '380px', display: 'flex', flexDirection: 'column', height: '100%', background: 'rgba(11, 15, 25, 0.95)', backdropFilter: 'blur(30px)' }}>
      {/* Header */}
      <div className="v3-panel-header" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', padding: '24px', flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -50, right: -50, width: 150, height: 150, background: 'rgba(129, 140, 248, 0.1)', filter: 'blur(40px)', borderRadius: '50%' }} />
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
          <div style={{ padding: '10px', background: 'linear-gradient(135deg, rgba(129, 140, 248, 0.2), rgba(99, 102, 241, 0.05))', borderRadius: '12px', border: '1px solid rgba(129, 140, 248, 0.2)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
            <Eye size={20} color="#a5b4fc" />
          </div>
          <div>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0, color: '#f8fafc', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>
              Recruiter Mode
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
              <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0, fontWeight: 500, letterSpacing: '0.02em' }}>Live AI Simulation</p>
            </div>
          </div>
        </div>
        <button className="v3-panel-close" onClick={() => setIsRecruiterMode(false)} style={{ position: 'absolute', top: '24px', right: '24px', background: 'rgba(255,255,255,0.05)', padding: '8px', borderRadius: '50%', color: '#94a3b8', border: 'none', cursor: 'pointer' }}>
          <Shield size={16} />
        </button>
      </div>

      <div className="v3-panel-body" style={{ padding: '24px', overflowY: 'auto', flex: 1, position: 'relative' }}>
        
        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '16px', color: '#94a3b8' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}>
              <Loader2 size={36} color="#818cf8" />
            </motion.div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontWeight: 700, color: '#f8fafc', margin: '0 0 6px 0', fontSize: '1rem', letterSpacing: '0.02em' }}>NeuraHire AI Analyzing</p>
              <p style={{ fontSize: '0.85rem', margin: 0, color: '#94a3b8' }}>Simulating 6-second recruiter skim...</p>
            </div>
            
            <div style={{ width: '100%', marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ height: '90px', background: 'linear-gradient(90deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.02) 100%)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.02)' }} className="skeleton-pulse" />
              <div style={{ height: '140px', background: 'linear-gradient(90deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.02) 100%)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.02)' }} className="skeleton-pulse" />
            </div>
          </div>
        ) : (
          <>
            {/* Realism Score Dashboard */}
            <div style={{
              background: 'linear-gradient(165deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.8) 100%)',
              border: '1px solid rgba(255,255,255,0.05)',
              borderRadius: '20px',
              padding: '24px',
              marginBottom: '32px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Subtle background glow for dashboard */}
              <div style={{ position: 'absolute', top: -30, right: -30, width: 100, height: 100, background: `${scoreColor}20`, filter: 'blur(30px)', borderRadius: '50%' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', position: 'relative' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <ScanSearch size={16} color="#94a3b8" />
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Skim Efficiency</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                    <span style={{ fontSize: '3rem', fontWeight: 900, color: scoreColor, lineHeight: 1, textShadow: `0 0 20px ${scoreColor}40` }}>{metrics.score}%</span>
                  </div>
                </div>
                <div style={{ 
                  padding: '8px 16px', 
                  background: `linear-gradient(135deg, ${scoreColor}15, ${scoreColor}05)`, 
                  borderRadius: '30px', 
                  fontSize: '0.75rem', 
                  fontWeight: 700, 
                  color: scoreColor, 
                  border: `1px solid ${scoreColor}30`,
                  boxShadow: `0 4px 12px ${scoreColor}10`
                }}>
                  {metrics.score >= 85 ? 'Highly Scannable' : metrics.score >= 70 ? 'Moderate Friction' : 'High Friction'}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '8px', color: '#cbd5e1', fontWeight: 500 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><LayoutList size={14} color="#818cf8" /> Visual Hierarchy</span>
                    <span style={{ fontWeight: 700, color: '#f8fafc' }}>{metrics.hierarchy}/100</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(0,0,0,0.4)', borderRadius: '6px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${metrics.hierarchy}%` }} transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }} style={{ height: '100%', background: 'linear-gradient(90deg, #6366f1, #818cf8)', borderRadius: '6px', boxShadow: '0 0 10px rgba(99,102,241,0.5)' }} />
                  </div>
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '8px', color: '#cbd5e1', fontWeight: 500 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Filter size={14} color="#38bdf8" /> Information Brevity</span>
                    <span style={{ fontWeight: 700, color: '#f8fafc' }}>{metrics.brevity}/100</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(0,0,0,0.4)', borderRadius: '6px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.5)' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${metrics.brevity}%` }} transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }} style={{ height: '100%', background: 'linear-gradient(90deg, #0ea5e9, #38bdf8)', borderRadius: '6px', boxShadow: '0 0 10px rgba(14,165,233,0.5)' }} />
                  </div>
                </div>
              </div>
            </div>

            <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f8fafc', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <div style={{ padding: '6px', background: 'rgba(129, 140, 248, 0.1)', borderRadius: '8px', border: '1px solid rgba(129, 140, 248, 0.2)' }}>
                <Target size={16} color="#a5b4fc" /> 
              </div>
              Strategic Insights
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {insights.map((insight, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    padding: '24px',
                    borderRadius: '16px',
                    background: 'linear-gradient(165deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.8) 100%)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.05)'
                  }}
                  whileHover={{ y: -2, border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 15px 40px rgba(0,0,0,0.3)' }}
                >
                  {/* Colored gradient bar indicator */}
                  <div style={{
                    position: 'absolute', top: 0, left: 0, bottom: 0, width: '4px',
                    background: insight.type === 'positive' ? 'linear-gradient(180deg, #10b981, #059669)' : insight.type === 'friction' ? 'linear-gradient(180deg, #f59e0b, #d97706)' : 'linear-gradient(180deg, #818cf8, #6366f1)',
                    boxShadow: insight.type === 'positive' ? '0 0 10px rgba(16,185,129,0.5)' : insight.type === 'friction' ? '0 0 10px rgba(245,158,11,0.5)' : '0 0 10px rgba(129,140,248,0.5)'
                  }} />

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                    <div style={{
                      background: insight.type === 'positive' ? 'rgba(16,185,129,0.1)' : insight.type === 'friction' ? 'rgba(245,158,11,0.1)' : 'rgba(129,140,248,0.1)',
                      padding: '8px', borderRadius: '10px',
                      border: `1px solid ${insight.type === 'positive' ? 'rgba(16,185,129,0.2)' : insight.type === 'friction' ? 'rgba(245,158,11,0.2)' : 'rgba(129,140,248,0.2)'}`
                    }}>
                      {insight.type === 'positive' ? (
                        <CheckCircle2 size={18} color="#10b981" />
                      ) : insight.type === 'friction' ? (
                        <AlertCircle size={18} color="#f59e0b" />
                      ) : (
                        <Crosshair size={18} color="#818cf8" />
                      )}
                    </div>
                    <span style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc', letterSpacing: '0.02em' }}>
                      {insight.title}
                    </span>
                  </div>
                  
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.7, margin: '0 0 18px 0', letterSpacing: '0.01em' }}>
                    {insight.description || insight.desc}
                  </p>

                  {insight.action && (
                    <div style={{
                      padding: '14px 16px', background: 'rgba(0,0,0,0.3)', borderRadius: '10px',
                      border: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '12px', alignItems: 'flex-start',
                      boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.2)'
                    }}>
                      <Zap size={16} color="#fbbf24" style={{ flexShrink: 0, marginTop: '2px', filter: 'drop-shadow(0 0 4px rgba(251,191,36,0.4))' }} />
                      <span style={{ fontSize: '0.8rem', color: '#e2e8f0', fontWeight: 600, lineHeight: 1.6 }}>
                        {insight.action}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}

              {insights.length === 0 && (
                <div style={{ fontSize: '0.9rem', color: '#94a3b8', textAlign: 'center', padding: '40px 20px', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: '16px', background: 'rgba(255,255,255,0.02)' }}>
                  <Compass size={32} color="#475569" style={{ margin: '0 auto 16px' }} />
                  Layout appears perfectly balanced with no immediate friction points detected. You're ready to export!
                </div>
              )}
            </div>
          </>
        )}
        
        {/* Padding for bottom scroll */}
        <div style={{ height: '60px' }} />
      </div>
    </div>
  );
}
