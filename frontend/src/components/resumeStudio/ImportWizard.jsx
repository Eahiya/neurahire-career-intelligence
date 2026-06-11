import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, UploadCloud, FileText, Linkedin, ArrowRight, Brain, AlertCircle } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { toast } from 'react-hot-toast';
import { parseResumeDocument } from '../../utils/SemanticParserEngine';
import ExtractionReviewUI from './ExtractionReviewUI';

// Reusing SetupWizard's manual form components internally for "Start from scratch"
const SENIORITY_LEVELS = [
  { id: 'Student / Fresher', label: 'Student' },
  { id: 'Junior', label: 'Junior' },
  { id: 'Mid-Level', label: 'Mid' },
  { id: 'Senior', label: 'Senior' },
  { id: 'Principal / Staff', label: 'Principal' },
];

export default function ImportWizard() {
  const { initWorkspace, updateResumeData } = useResumeStudio();
  
  // 'select_mode' | 'upload_resume' | 'upload_linkedin' | 'manual' | 'parsing' | 'review'
  const [step, setStep] = useState('select_mode'); 
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Manual Form State
  const [form, setForm] = useState({ name: '', role: '', seniority: 'Mid-Level', tone: 'professional' });

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!form.role.trim()) {
      toast.error('Enter a target role to continue.');
      return;
    }
    initWorkspace(form);
  };

  const handleFileUpload = async (uploadedFile, isLinkedIn = false) => {
    if (!uploadedFile) return;
    if (uploadedFile.type !== 'application/pdf') {
      toast.error('Currently only PDF files are supported.');
      return;
    }

    setFile(uploadedFile);
    setStep('parsing');

    try {
      // Add artificial delay to make the AI extraction "feel" sophisticated and show off the animation
      await new Promise(r => setTimeout(r, 1500)); 
      
      const data = await parseResumeDocument(uploadedFile);
      setParsedData(data);
      setStep('review');
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to parse document. Falling back to manual entry.');
      setStep('manual');
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0], step === 'upload_linkedin');
    }
  };

  const handleConfirmReview = (data) => {
    // Merge extracted data with target role from form if available, or ask for it later
    data.targetRole = data.experience?.[0]?.title || 'Professional';
    data.seniority = 'Mid-Level';
    data.tone = 'professional';
    
    // We update the full workspace
    updateResumeData(data);
    toast.success('Resume imported successfully!');
  };

  return (
    <div className="v3-setup-shell">
      <AnimatePresence mode="wait">
        
        {step === 'select_mode' && (
          <motion.div
            key="select_mode"
            className="v3-setup-card"
            initial={{ opacity: 0, scale: 0.96, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -24 }}
            transition={{ duration: 0.3 }}
          >
            <div className="v3-setup-eyebrow">
              <Sparkles size={10} />
              Onboarding Intelligence
            </div>
            <h1 className="v3-setup-headline">How would you like to start?</h1>
            <p className="v3-setup-subline">Import an existing resume or LinkedIn profile to instantly generate your structured workspace.</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '24px' }}>
              <button className="v3-import-btn" onClick={() => setStep('upload_resume')}>
                <div className="v3-import-icon" style={{ background: 'hsla(228,54%,63%,0.1)', color: 'var(--v3-accent)' }}><FileText size={20} /></div>
                <div className="v3-import-text">
                  <div className="v3-import-title">Upload Resume (PDF)</div>
                  <div className="v3-import-desc">We'll automatically extract and structure your data.</div>
                </div>
                <ArrowRight size={16} className="v3-import-arrow" />
              </button>

              <button className="v3-import-btn" onClick={() => setStep('upload_linkedin')}>
                <div className="v3-import-icon" style={{ background: 'hsla(200,80%,50%,0.1)', color: '#0077b5' }}><Linkedin size={20} /></div>
                <div className="v3-import-text">
                  <div className="v3-import-title">Import LinkedIn PDF</div>
                  <div className="v3-import-desc">Save your profile as PDF and drop it here.</div>
                </div>
                <ArrowRight size={16} className="v3-import-arrow" />
              </button>

              <div style={{ textAlign: 'center', margin: '16px 0', color: 'var(--v3-text-muted)', fontSize: '0.8rem', position: 'relative' }}>
                <span style={{ background: 'var(--v3-chrome)', padding: '0 8px', position: 'relative', zIndex: 2 }}>OR</span>
                <div style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: '1px', background: 'var(--v3-border)', zIndex: 1 }} />
              </div>

              <button className="v3-import-btn subtle" onClick={() => setStep('manual')}>
                <div className="v3-import-text" style={{ textAlign: 'center', width: '100%' }}>
                  <div className="v3-import-title">Start from Scratch</div>
                </div>
              </button>
            </div>
          </motion.div>
        )}

        {(step === 'upload_resume' || step === 'upload_linkedin') && (
          <motion.div
            key="upload"
            className="v3-setup-card"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <button onClick={() => setStep('select_mode')} style={{ background: 'none', border: 'none', color: 'var(--v3-text-muted)', cursor: 'pointer', marginBottom: '16px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
              ← Back
            </button>
            <h1 className="v3-setup-headline">Upload your {step === 'upload_linkedin' ? 'LinkedIn Profile' : 'Resume'}</h1>
            <p className="v3-setup-subline">Supported format: PDF</p>

            <div 
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${isDragging ? 'var(--v3-accent)' : 'var(--v3-border)'}`,
                background: isDragging ? 'var(--v3-accent-soft)' : 'var(--v3-bg)',
                borderRadius: '16px',
                padding: '48px 24px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <UploadCloud size={40} color={isDragging ? 'var(--v3-accent)' : 'var(--v3-text-muted)'} />
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--v3-text-hi)' }}>Drag & Drop your file here</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--v3-text-subtle)' }}>or click to browse</div>
              </div>
            </div>
            <input type="file" accept=".pdf" ref={fileInputRef} style={{ display: 'none' }} onChange={e => handleFileUpload(e.target.files[0], step === 'upload_linkedin')} />
          </motion.div>
        )}

        {step === 'parsing' && (
          <motion.div
            key="parsing"
            className="v3-setup-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px' }}
          >
            <div style={{ position: 'relative', width: '80px', height: '80px', marginBottom: '24px' }}>
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                style={{ position: 'absolute', inset: 0, border: '3px solid transparent', borderTopColor: 'var(--v3-accent)', borderRadius: '50%' }}
              />
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                style={{ position: 'absolute', inset: '10px', border: '3px solid transparent', borderBottomColor: 'var(--v3-ai-violet)', borderRadius: '50%' }}
              />
              <Brain size={32} color="var(--v3-text-hi)" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }} />
            </div>
            <h2 style={{ fontSize: '1.2rem', color: 'var(--v3-text-hi)', marginBottom: '8px' }}>Semantic Extraction in Progress</h2>
            <p style={{ color: 'var(--v3-text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>
              Applying heuristics to parse {file?.name}...
            </p>
          </motion.div>
        )}

        {step === 'review' && parsedData && (
          <ExtractionReviewUI parsedData={parsedData} onConfirm={handleConfirmReview} />
        )}

        {step === 'manual' && (
          <motion.div
            key="manual"
            className="v3-setup-card"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <button onClick={() => setStep('select_mode')} style={{ background: 'none', border: 'none', color: 'var(--v3-text-muted)', cursor: 'pointer', marginBottom: '16px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
              ← Back
            </button>
            <h1 className="v3-setup-headline">Start from Scratch</h1>
            <form className="v3-setup-fields" onSubmit={handleManualSubmit}>
              <div className="v3-field-group">
                <label className="v3-field-label">Your Name</label>
                <input className="v3-field-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Full Name" />
              </div>
              <div className="v3-field-group">
                <label className="v3-field-label">Target Role <span style={{ color: 'hsl(231,55%,62%)' }}>*</span></label>
                <input className="v3-field-input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))} placeholder="e.g. Senior Product Manager" required />
              </div>
              <button className="v3-setup-submit" type="submit">Begin crafting <ArrowRight size={16} /></button>
            </form>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
