import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { Search, Loader2, Plus, Sparkles, BookOpen, FileText, Zap, Check } from 'lucide-react';
import { fetchRoleBullets, fetchRoleSummaries, analyzeVerbs } from '../../utils/ContentLibraryAIEngine';
import { toast } from 'react-hot-toast';

export default function ContentIntelligencePanel() {
  const { resumeData, updateResumeData, isContentPanelOpen, setIsContentPanelOpen } = useResumeStudio();
  
  const [activeTab, setActiveTab] = useState('bullets'); // bullets, summaries, verbs
  const [roleSearch, setRoleSearch] = useState(resumeData.targetRole || '');
  
  const [isLoading, setIsLoading] = useState(false);
  const [bullets, setBullets] = useState([]);
  const [summaries, setSummaries] = useState([]);
  
  const [isAnalyzingVerbs, setIsAnalyzingVerbs] = useState(false);
  const [verbFindings, setVerbFindings] = useState([]);

  // Load content when tab or search changes
  useEffect(() => {
    if (!isContentPanelOpen) return;
    
    const loadContent = async () => {
      setIsLoading(true);
      if (activeTab === 'bullets') {
        const res = await fetchRoleBullets(roleSearch, resumeData.seniority);
        setBullets(res);
      } else if (activeTab === 'summaries') {
        const res = await fetchRoleSummaries(roleSearch, resumeData.seniority);
        setSummaries(res);
      }
      setIsLoading(false);
    };

    const delay = setTimeout(() => {
      if (activeTab !== 'verbs') loadContent();
    }, 500); // debounce

    return () => clearTimeout(delay);
  }, [roleSearch, activeTab, resumeData.seniority, isContentPanelOpen]);

  const handleAnalyzeVerbs = async () => {
    setIsAnalyzingVerbs(true);
    const findings = await analyzeVerbs(resumeData);
    setVerbFindings(findings);
    setIsAnalyzingVerbs(false);
  };

  const handleAppendBullet = (text) => {
    // Append to the first experience entry if it exists, otherwise do nothing
    if (!resumeData.experience || resumeData.experience.length === 0) {
      toast.error("Add an Experience section first to append bullets.");
      return;
    }
    const nextExp = [...resumeData.experience];
    const targetBullets = nextExp[0].bullets;
    // if only one empty bullet, replace it. Otherwise append.
    if (targetBullets.length === 1 && targetBullets[0].trim() === '') {
      targetBullets[0] = text;
    } else {
      targetBullets.push(text);
    }
    updateResumeData({ ...resumeData, experience: nextExp });
    toast.success("Bullet appended to your latest role");
  };

  const handleAppendSummary = (text) => {
    updateResumeData({ ...resumeData, summary: text });
    toast.success("Summary updated");
  };

  const handleReplaceVerb = (finding, replacement) => {
    const nextExp = [...resumeData.experience];
    const text = nextExp[finding.expIndex].bullets[finding.bulletIndex];
    // Simple replacement (case insensitive replace)
    const regex = new RegExp(finding.weakWord, 'i');
    nextExp[finding.expIndex].bullets[finding.bulletIndex] = text.replace(regex, replacement);
    updateResumeData({ ...resumeData, experience: nextExp });
    
    // Remove finding from list
    setVerbFindings(verbFindings.filter(f => f !== finding));
    toast.success(`Upgraded to "${replacement}"`);
  };


  return (
    <div className="v3-side-panel" style={{ width: 'var(--rs-ai-panel-w)', borderLeft: '1px solid var(--rs-border)', background: 'var(--rs-surface)', display: 'flex', flexDirection: 'column' }}>
      
      {/* Header */}
      <div style={{ padding: '20px', borderBottom: '1px solid var(--rs-border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--rs-text)', display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
            <Sparkles size={16} color="var(--rs-accent)" /> Content Intelligence
          </h2>
          <button 
            onClick={() => setIsContentPanelOpen(false)}
            style={{ background: 'none', border: 'none', color: 'var(--rs-text-3)', cursor: 'pointer', padding: '4px' }}
          >
            ✕
          </button>
        </div>
        
        {/* Search */}
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--rs-text-3)' }} />
          <input 
            type="text" 
            value={roleSearch}
            onChange={(e) => setRoleSearch(e.target.value)}
            placeholder="Search role (e.g. Frontend Engineer)"
            style={{ 
              width: '100%', padding: '10px 12px 10px 34px', background: 'var(--rs-surface-2)', border: '1px solid var(--rs-border)', borderRadius: '8px', color: 'var(--rs-text)', fontSize: '0.85rem', outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', padding: '0 12px', borderBottom: '1px solid var(--rs-border)' }}>
        <button 
          onClick={() => setActiveTab('bullets')}
          style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: activeTab === 'bullets' ? '2px solid var(--rs-accent)' : '2px solid transparent', color: activeTab === 'bullets' ? 'var(--rs-text)' : 'var(--rs-text-3)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <FileText size={14} /> Bullets
        </button>
        <button 
          onClick={() => setActiveTab('summaries')}
          style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: activeTab === 'summaries' ? '2px solid var(--rs-accent)' : '2px solid transparent', color: activeTab === 'summaries' ? 'var(--rs-text)' : 'var(--rs-text-3)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <BookOpen size={14} /> Summaries
        </button>
        <button 
          onClick={() => setActiveTab('verbs')}
          style={{ flex: 1, padding: '12px 0', background: 'none', border: 'none', borderBottom: activeTab === 'verbs' ? '2px solid var(--rs-accent)' : '2px solid transparent', color: activeTab === 'verbs' ? 'var(--rs-text)' : 'var(--rs-text-3)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <Zap size={14} /> Verbs
        </button>
      </div>

      {/* Content Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        
        {/* Bullets Tab */}
        {activeTab === 'bullets' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {isLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><Loader2 size={24} className="spin" color="var(--rs-accent)" /></div>
            ) : bullets.length > 0 ? (
              bullets.map((b, i) => (
                <div key={i} style={{ background: 'var(--rs-surface-2)', border: '1px solid var(--rs-border)', borderRadius: '8px', padding: '14px', position: 'relative', group: 'true' }}>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--rs-text-2)', lineHeight: 1.5 }}>{b}</p>
                  <button 
                    onClick={() => handleAppendBullet(b)}
                    style={{ marginTop: '12px', width: '100%', padding: '6px', background: 'var(--rs-accent-dim)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  >
                    <Plus size={12} /> Append to Role
                  </button>
                </div>
              ))
            ) : (
              <p style={{ fontSize: '0.85rem', color: 'var(--rs-text-3)', textAlign: 'center' }}>No suggestions found. Try adjusting your role search.</p>
            )}
          </div>
        )}

        {/* Summaries Tab */}
        {activeTab === 'summaries' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {isLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><Loader2 size={24} className="spin" color="var(--rs-accent)" /></div>
            ) : summaries.length > 0 ? (
              summaries.map((s, i) => (
                <div key={i} style={{ background: 'var(--rs-surface-2)', border: '1px solid var(--rs-border)', borderRadius: '8px', padding: '14px' }}>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--rs-text-2)', lineHeight: 1.5 }}>{s}</p>
                  <button 
                    onClick={() => handleAppendSummary(s)}
                    style={{ marginTop: '12px', width: '100%', padding: '6px', background: 'var(--rs-accent-dim)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  >
                    <Check size={12} /> Use as Summary
                  </button>
                </div>
              ))
            ) : null}
          </div>
        )}

        {/* Verbs Tab */}
        {activeTab === 'verbs' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--rs-text-3)', margin: '0 0 16px 0', lineHeight: 1.5 }}>Scan your experience sections for weak or passive language and replace them with strong, recruiter-aligned action verbs.</p>
              <button 
                onClick={handleAnalyzeVerbs}
                disabled={isAnalyzingVerbs}
                style={{ padding: '8px 16px', background: 'var(--rs-accent)', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 600, cursor: isAnalyzingVerbs ? 'not-allowed' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                {isAnalyzingVerbs ? <Loader2 size={14} className="spin" /> : <Zap size={14} />} Analyze Writing
              </button>
            </div>

            {verbFindings.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h3 style={{ fontSize: '0.8rem', color: 'var(--rs-text)', margin: '10px 0 0 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Identified Weaknesses</h3>
                {verbFindings.map((finding, i) => (
                  <div key={i} style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px', padding: '12px' }}>
                    <p style={{ margin: '0 0 12px 0', fontSize: '0.8rem', color: 'var(--rs-text-2)', lineHeight: 1.5 }}>
                      ... {finding.original.split(new RegExp(`(${finding.weakWord})`, 'i')).map((part, idx) => 
                        part.toLowerCase() === finding.weakWord.toLowerCase() 
                          ? <strong key={idx} style={{ color: 'var(--rs-danger)', textDecoration: 'underline' }}>{part}</strong>
                          : part
                      )} ...
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {finding.replacements.map(rep => (
                        <button 
                          key={rep}
                          onClick={() => handleReplaceVerb(finding, rep)}
                          style={{ padding: '4px 8px', background: 'var(--rs-surface)', color: 'var(--rs-success)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                        >
                          {rep}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {!isAnalyzingVerbs && verbFindings.length === 0 && activeTab === 'verbs' && (
              <p style={{ fontSize: '0.8rem', color: 'var(--rs-success)', textAlign: 'center', marginTop: '20px' }}>Your writing is looking strong! No passive verbs detected.</p>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
