import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { ContactSection } from './ResumeCanvas';
import { generateApplicationNarrative } from '../../utils/CoverLetterAIEngine';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import RichTextBulletEditor from './RichTextBulletEditor';

export default function CoverLetterCanvas() {
  const { resumeData, setResumeData, coverLetterData, setCoverLetterData, design, activeTemplate } = useResumeStudio();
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

  const handleRewriteSelection = async (text, replaceSelection) => {
    const toastId = toast.loading("AI polishing paragraph...");
    // Simulate API delay
    setTimeout(() => {
      // Mock rewrite: prepend professional phrasing
      const improved = "I successfully orchestrated cross-functional efforts that enhanced outcomes. " + text.replace(/did|made|helped/gi, 'engineered');
      replaceSelection(improved);
      toast.success("Paragraph polished!", { id: toastId });
    }, 1200);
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
      '--canvas-font': design.fontFamily || 'Inter, sans-serif',
      fontSize: 'var(--canvas-font-size)',
      lineHeight: 'var(--canvas-line-height)',
      padding: 'var(--canvas-margins)',
      fontFamily: 'var(--canvas-font)'
    };
  };

  return (
    <div className="v3-document" data-template={activeTemplate} style={getCanvasStyle()}>
      
      {/* Synchronized Header */}
      <ContactSection 
        contact={resumeData.contact} 
        onChange={val => {
          if (setResumeData) {
            setResumeData(prev => ({ ...prev, contact: val }));
          }
        }} 
        template={activeTemplate} 
      />

      {/* Main Body */}
      <div className="cover-letter-body" style={{ minHeight: '400px', marginTop: '48px', textAlign: 'left', padding: '0 12px' }}>
        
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column' }}>
            
            {/* Recipient Header */}
            <div className="v3-cl-recipient" style={{ marginBottom: '32px', marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <input
                value={coverLetterData.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                onChange={e => setCoverLetterData({ ...coverLetterData, date: e.target.value })}
                style={{ display: 'block', background: 'transparent', border: 'none', outline: 'none', color: 'var(--doc-text)', fontSize: '0.9em', marginBottom: '12px' }}
                placeholder="Date"
              />
              <input
                placeholder="Hiring Manager Name"
                value={coverLetterData.manager || ''}
                onChange={e => setCoverLetterData({ ...coverLetterData, manager: e.target.value })}
                style={{ display: 'block', background: 'transparent', border: 'none', outline: 'none', color: 'var(--doc-text)', fontWeight: 600, fontSize: '0.9em' }}
              />
              <input
                placeholder="Company Name"
                value={coverLetterData.company || ''}
                onChange={e => setCoverLetterData({ ...coverLetterData, company: e.target.value })}
                style={{ display: 'block', background: 'transparent', border: 'none', outline: 'none', color: 'var(--doc-text)', fontSize: '0.9em' }}
              />
              <input
                placeholder="Address / Location"
                value={coverLetterData.address || ''}
                onChange={e => setCoverLetterData({ ...coverLetterData, address: e.target.value })}
                style={{ display: 'block', background: 'transparent', border: 'none', outline: 'none', color: 'var(--doc-text)', fontSize: '0.9em' }}
              />
            </div>

            {/* Rich Text Body */}
            <div style={{ position: 'relative', minHeight: '300px' }}>
              <RichTextBulletEditor
                html={coverLetterData.content || ''}
                onChange={(html) => setCoverLetterData({ ...coverLetterData, content: html })}
                placeholder="Start writing your cover letter..."
                onRewriteSelection={handleRewriteSelection}
              />
            </div>

            {/* Signature Block */}
            <div className="v3-cl-signature" style={{ marginTop: '40px' }}>
              <p style={{ margin: '0 0 16px 0', fontSize: '0.9em', color: 'var(--doc-text)' }}>Sincerely,</p>
              <div style={{ 
                fontFamily: '"Dancing Script", "Caveat", "Brush Script MT", cursive', 
                fontSize: '2.5em', 
                color: 'var(--canvas-accent, var(--doc-text))', 
                opacity: 0.9,
                lineHeight: 1
              }}>
                {resumeData.contact?.name || 'Your Name'}
              </div>
            </div>

          </motion.div>
        )}

      </div>
    </div>
  );
}
