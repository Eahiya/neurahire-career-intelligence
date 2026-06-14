import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { UploadCloud, FileText, Loader2, CheckCircle2, X, Linkedin } from 'lucide-react';
import { importResumeFromPDF } from '../../utils/studioAPI';

export default function ImportResumeOverlay() {
  const { resumeData, importData } = useResumeStudio();
  const [isHovering, setIsHovering] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('pdf'); // 'pdf' | 'linkedin'
  const fileInputRef = useRef(null);

  // Check if resume is mostly blank
  const isResumeEmpty = !resumeData.contact?.name && !resumeData.summary && resumeData.experience?.length <= 1 && !resumeData.experience[0]?.company;

  // We only show it if the resume is blank
  if (!isResumeEmpty && !isParsing && !isSuccess) {
    return null; // For existing users, we'll trigger this from the sidebar instead (or hide this)
  }

  // However, we want to allow dismissing it if they want to start from scratch.
  const [dismissed, setDismissed] = useState(false);
  if (dismissed && !isParsing && !isSuccess) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsHovering(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processFile(file);
  };

  const processFile = async (file) => {
    if (file.type !== 'application/pdf') {
      alert("Please upload a PDF file.");
      return;
    }
    
    setIsParsing(true);
    try {
      const parsedData = await importResumeFromPDF(file);
      importData(parsedData);
      setIsSuccess(true);
      setTimeout(() => {
        setIsParsing(false);
        setIsSuccess(false);
        setDismissed(true);
      }, 1500);
    } catch (err) {
      console.error(err);
      alert("Failed to parse resume. Ensure it's a readable PDF.");
      setIsParsing(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(15, 23, 42, 0.8)',
          backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}
        onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
        onDragLeave={() => setIsHovering(false)}
        onDrop={handleDrop}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          style={{
            background: '#1e293b',
            border: `2px dashed ${isHovering ? '#818cf8' : '#334155'}`,
            borderRadius: '24px',
            padding: '40px',
            maxWidth: '500px',
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            position: 'relative'
          }}
        >
          {!isParsing && (
            <button
              onClick={() => setDismissed(true)}
              style={{
                position: 'absolute', top: '16px', right: '16px',
                background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>
          )}

          {isParsing && !isSuccess ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}>
                <Loader2 size={48} color="#818cf8" />
              </motion.div>
              <div>
                <h3 style={{ color: '#f8fafc', margin: '0 0 8px 0', fontSize: '1.2rem' }}>NeuraHire AI Extracting...</h3>
                <p style={{ color: '#94a3b8', margin: 0 }}>Mapping your PDF into the interactive studio...</p>
              </div>
            </div>
          ) : isSuccess ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                <CheckCircle2 size={48} color="#10b981" />
              </motion.div>
              <div>
                <h3 style={{ color: '#f8fafc', margin: '0 0 8px 0', fontSize: '1.2rem' }}>Import Successful!</h3>
                <p style={{ color: '#94a3b8', margin: 0 }}>Your workspace is ready.</p>
              </div>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '24px' }}>
                <button 
                  onClick={() => setActiveTab('pdf')}
                  style={{
                    padding: '8px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, border: 'none', cursor: 'pointer',
                    background: activeTab === 'pdf' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                    color: activeTab === 'pdf' ? '#818cf8' : '#64748b'
                  }}
                >
                  <FileText size={14} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '4px' }} />
                  PDF Resume
                </button>
                <button 
                  onClick={() => setActiveTab('linkedin')}
                  style={{
                    padding: '8px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 600, border: 'none', cursor: 'pointer',
                    background: activeTab === 'linkedin' ? 'rgba(10, 102, 194, 0.2)' : 'transparent',
                    color: activeTab === 'linkedin' ? '#60a5fa' : '#64748b'
                  }}
                >
                  <Linkedin size={14} style={{ display: 'inline', verticalAlign: 'text-bottom', marginRight: '4px' }} />
                  LinkedIn Profile
                </button>
              </div>

              <div style={{ 
                width: '80px', height: '80px', borderRadius: '50%', 
                background: activeTab === 'pdf' ? 'rgba(129, 140, 248, 0.1)' : 'rgba(96, 165, 250, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 24px auto'
              }}>
                {activeTab === 'pdf' ? <UploadCloud size={40} color="#818cf8" /> : <Linkedin size={40} color="#60a5fa" />}
              </div>
              <h2 style={{ color: '#f8fafc', margin: '0 0 12px 0', fontSize: '1.5rem' }}>
                {activeTab === 'pdf' ? 'Upload your Resume' : 'Import from LinkedIn'}
              </h2>
              <p style={{ color: '#94a3b8', margin: '0 0 32px 0', lineHeight: 1.5 }}>
                {activeTab === 'pdf' 
                  ? "Don't start from scratch. Upload your existing PDF resume and NeuraHire AI will instantly map it into the studio."
                  : "Export your LinkedIn profile to PDF and upload it here to auto-fill your experience and skills instantly."
                }
              </p>
              <input
                type="file"
                accept="application/pdf"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    background: activeTab === 'pdf' ? 'linear-gradient(135deg, #6366f1, #818cf8)' : 'linear-gradient(135deg, #2563eb, #60a5fa)',
                    color: 'white', border: 'none', padding: '12px 24px', borderRadius: '8px',
                    fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px'
                  }}
                >
                  <FileText size={18} /> Select PDF File
                </button>
                <button
                  onClick={() => setDismissed(true)}
                  style={{
                    background: '#334155',
                    color: '#f8fafc', border: 'none', padding: '12px 24px', borderRadius: '8px',
                    fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Start Blank
                </button>
              </div>
              <p style={{ color: '#64748b', fontSize: '0.8rem', marginTop: '24px' }}>
                or drag and drop your PDF here
              </p>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
