import { useState } from 'react';
import { motion } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { ContactSection } from './ResumeCanvas';
import { serializeResume, generateCoverLetter, rewriteCoverLetterSelection } from '../../utils/studioAPI';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import RichTextBulletEditor from './RichTextBulletEditor';

export default function CoverLetterCanvas() {
  const { resumeData, setResumeData, coverLetterData, setCoverLetterData, design, activeTemplate } = useResumeStudio();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const resumeText = serializeResume(resumeData);
      const role = resumeData.targetRole || resumeData.experience?.[0]?.title || '';
      const company = coverLetterData.company || '';
      const tone = resumeData.tone ? resumeData.tone.charAt(0).toUpperCase() + resumeData.tone.slice(1) : 'Professional';

      const letter = await generateCoverLetter(resumeText, role, company, tone);
      // Convert plain text (blank-line-separated) into paragraphs for the rich editor
      const html = String(letter || '')
        .split(/\n{2,}/)
        .map(p => `<p>${p.replace(/\n/g, '<br/>').trim()}</p>`)
        .join('') || `<p>${letter || ''}</p>`;

      setCoverLetterData({ ...coverLetterData, content: html, generated: true });
      toast.success("Cover letter generated.");
    } catch (err) {
      toast.error(err.message || "Failed to generate cover letter.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRewriteSelection = async (text, replaceSelection) => {
    const toastId = toast.loading("AI polishing paragraph...");
    const role = resumeData.targetRole || '';
    const company = coverLetterData.company || '';
    let acc = '';
    try {
      await rewriteCoverLetterSelection(
        text,
        'Polish and strengthen this paragraph. Keep it truthful, concise, and professional.',
        role,
        company,
        (chunk) => { acc += chunk; },
        () => {}
      );
      const improved = acc.trim();
      if (improved) {
        replaceSelection(improved);
        toast.success("Paragraph polished!", { id: toastId });
      } else {
        toast.error("No changes returned.", { id: toastId });
      }
    } catch (err) {
      toast.error(err.message || "Rewrite failed. Please try again.", { id: toastId });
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
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            minHeight: '380px', 
            background: 'linear-gradient(145deg, #ffffff, #f8f9fa)', 
            border: '1px solid rgba(0,0,0,0.06)', 
            borderRadius: '24px', 
            padding: '48px', 
            textAlign: 'center',
            boxShadow: '0 10px 40px rgba(0,0,0,0.03), inset 0 2px 4px rgba(255,255,255,1)',
            margin: '20px 0'
          }}>
            <div style={{ 
              width: '64px', 
              height: '64px', 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(99, 102, 241, 0.15))', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              marginBottom: '24px',
              boxShadow: '0 0 0 8px rgba(139, 92, 246, 0.05)'
            }}>
              <Sparkles size={28} color="#6366f1" />
            </div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '12px', color: '#1e293b', letterSpacing: '-0.02em' }}>Application Intelligence Engine</h3>
            <p style={{ fontSize: '0.95rem', color: '#64748b', maxWidth: '440px', lineHeight: 1.6, marginBottom: '32px' }}>
              We will cross-reference your resume's experience with target job priorities to craft a highly personalized, compelling application narrative.
            </p>
            <button 
              onClick={handleGenerate}
              style={{
                padding: '14px 28px',
                background: 'linear-gradient(135deg, #0f172a, #1e293b)',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '0.95rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 10px 25px rgba(15, 23, 42, 0.2), inset 0 1px 1px rgba(255,255,255,0.1)',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 15px 35px rgba(15, 23, 42, 0.3), inset 0 1px 1px rgba(255,255,255,0.1)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = '0 10px 25px rgba(15, 23, 42, 0.2), inset 0 1px 1px rgba(255,255,255,0.1)';
              }}
            >
              <Sparkles size={18} />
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
            <div className="v3-cl-recipient" style={{ marginBottom: '40px', marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                value={coverLetterData.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                onChange={e => setCoverLetterData({ ...coverLetterData, date: e.target.value })}
                className="v3-cl-input"
                style={{ display: 'block', background: 'transparent', border: '1px solid transparent', outline: 'none', color: 'var(--doc-text)', fontSize: '0.95em', padding: '4px 8px', marginLeft: '-8px', borderRadius: '4px', transition: 'all 0.2s' }}
                placeholder="Date"
                onFocus={e => e.target.style.background = 'rgba(0,0,0,0.03)'}
                onBlur={e => e.target.style.background = 'transparent'}
              />
              <input
                placeholder="Hiring Manager Name"
                value={coverLetterData.manager || ''}
                onChange={e => setCoverLetterData({ ...coverLetterData, manager: e.target.value })}
                className="v3-cl-input"
                style={{ display: 'block', background: 'transparent', border: '1px solid transparent', outline: 'none', color: 'var(--doc-text)', fontWeight: 600, fontSize: '0.95em', padding: '4px 8px', marginLeft: '-8px', borderRadius: '4px', transition: 'all 0.2s' }}
                onFocus={e => e.target.style.background = 'rgba(0,0,0,0.03)'}
                onBlur={e => e.target.style.background = 'transparent'}
              />
              <input
                placeholder="Company Name"
                value={coverLetterData.company || ''}
                onChange={e => setCoverLetterData({ ...coverLetterData, company: e.target.value })}
                className="v3-cl-input"
                style={{ display: 'block', background: 'transparent', border: '1px solid transparent', outline: 'none', color: 'var(--doc-text)', fontSize: '0.95em', padding: '4px 8px', marginLeft: '-8px', borderRadius: '4px', transition: 'all 0.2s' }}
                onFocus={e => e.target.style.background = 'rgba(0,0,0,0.03)'}
                onBlur={e => e.target.style.background = 'transparent'}
              />
              <input
                placeholder="Address / Location"
                value={coverLetterData.address || ''}
                onChange={e => setCoverLetterData({ ...coverLetterData, address: e.target.value })}
                className="v3-cl-input"
                style={{ display: 'block', background: 'transparent', border: '1px solid transparent', outline: 'none', color: 'var(--doc-text)', fontSize: '0.95em', padding: '4px 8px', marginLeft: '-8px', borderRadius: '4px', transition: 'all 0.2s' }}
                onFocus={e => e.target.style.background = 'rgba(0,0,0,0.03)'}
                onBlur={e => e.target.style.background = 'transparent'}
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
