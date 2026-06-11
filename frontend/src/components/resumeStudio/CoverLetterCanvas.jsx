import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { generateApplicationNarrative } from '../../utils/CoverLetterAIEngine';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function CoverLetterCanvas() {
  const { resumeData, coverLetterData, setCoverLetterData, design, activeTemplate } = useResumeStudio();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      // In a real app, we would pull the JD text from the Target JD Panel state if available.
      const draft = await generateApplicationNarrative(resumeData, "Mock JD data");
      setCoverLetterData({ content: draft, generated: true });
      toast.success("Application narrative generated successfully!");
    } catch (err) {
      toast.error("Failed to generate cover letter.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Convert contact object into array of details to mimic resume header
  const contactDetails = [];
  if (resumeData.contact) {
    if (resumeData.contact.email) contactDetails.push(resumeData.contact.email);
    if (resumeData.contact.phone) contactDetails.push(resumeData.contact.phone);
    if (resumeData.contact.location) contactDetails.push(resumeData.contact.location);
    if (resumeData.contact.linkedin) contactDetails.push(resumeData.contact.linkedin);
  }

  // A helper function to apply the exact CSS variables from the design context
  const getCanvasStyle = () => {
    return {
      '--canvas-font-size': `${design.fontSize}px`,
      '--canvas-line-height': design.lineHeight,
      '--canvas-margins': `${design.margins}px`,
      '--canvas-accent': design.accentColor,
      '--canvas-font': design.fontFamily || 'Inter, sans-serif'
    };
  };

  return (
    <div className={`v3-document template-${activeTemplate}`} style={getCanvasStyle()}>
      
      {/* Synchronized Header */}
      <header className="resume-header" style={{ marginBottom: '40px', borderBottom: `2px solid var(--canvas-accent)`, paddingBottom: '16px' }}>
        <h1 className="resume-name" style={{ color: 'var(--canvas-accent)' }}>
          {resumeData.contact?.name || 'Applicant Name'}
        </h1>
        {resumeData.targetRole && (
          <h2 className="resume-title">{resumeData.targetRole}</h2>
        )}
        {contactDetails.length > 0 && (
          <div className="resume-contact" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '8px' }}>
            {contactDetails.map((detail, i) => (
              <span key={i} className="contact-item" style={{ display: 'flex', alignItems: 'center' }}>
                {detail}
                {i < contactDetails.length - 1 && <span style={{ marginLeft: '12px', color: 'var(--canvas-accent)' }}>•</span>}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Main Body */}
      <div className="cover-letter-body" style={{ minHeight: '400px' }}>
        
        {!coverLetterData.generated && !isGenerating && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px', background: 'rgba(0,0,0,0.02)', border: '1px dashed #ccc', borderRadius: '12px', padding: '40px', textAlign: 'center' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'hsla(262, 70%, 65%, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Sparkles size={24} color="hsl(262, 70%, 65%)" />
            </div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: 'var(--doc-text, #111)' }}>Application Intelligence Engine</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--doc-text-muted, #666)', maxWidth: '400px', lineHeight: 1.5, marginBottom: '24px' }}>
              We will cross-reference your resume experience and target job priorities to craft a highly personalized, recruiter-realistic application narrative.
            </p>
            <button 
              onClick={handleGenerate}
              style={{
                padding: '12px 24px',
                background: '#111',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
            >
              <Sparkles size={16} />
              Generate Application Narrative
            </button>
          </div>
        )}

        {isGenerating && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
              <Loader2 size={32} color="var(--canvas-accent)" />
            </motion.div>
            <p style={{ marginTop: '16px', color: 'var(--doc-text-muted, #666)', fontSize: '0.9rem' }}>Analyzing semantic alignment...</p>
          </div>
        )}

        {coverLetterData.generated && !isGenerating && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <textarea
              value={coverLetterData.content}
              onChange={(e) => setCoverLetterData({ ...coverLetterData, content: e.target.value })}
              style={{
                width: '100%',
                minHeight: '400px',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                resize: 'none',
                fontSize: 'var(--canvas-font-size)',
                lineHeight: 'var(--canvas-line-height)',
                fontFamily: 'var(--canvas-font)',
                color: 'var(--doc-text, #111)',
                whiteSpace: 'pre-wrap'
              }}
            />
          </motion.div>
        )}

      </div>
    </div>
  );
}
