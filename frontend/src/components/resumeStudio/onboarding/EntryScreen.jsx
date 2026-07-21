import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, UploadCloud, Wand2, FileText, CheckCircle2, ArrowRight, Brain } from 'lucide-react';
import { useResumeStudio } from '../../../context/ResumeStudioContext';
import { toast } from 'react-hot-toast';
import { parseResumeDocument } from '../../../utils/SemanticParserEngine';
import HeroAurora from '../../HeroAurora';

export default function EntryScreen() {
  const { advancePhase, importData } = useResumeStudio();
  const [isParsing, setIsParsing] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Currently only PDF files are supported.');
      return;
    }

    setIsParsing(true);
    try {
      // Artificial delay for premium AI extraction feel
      await new Promise(r => setTimeout(r, 1500));
      const data = await parseResumeDocument(file);
      
      // Store parsed data into context, then proceed to personal details phase
      importData(data);
      toast.success('Resume parsed successfully!');
      advancePhase('personal');
    } catch (err) {
      console.error('Parsing error:', err);
      toast.error(err.message || 'Failed to parse document. Please start from scratch.');
    } finally {
      setIsParsing(false);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="v3-setup-shell">
      <HeroAurora />
      
      <AnimatePresence mode="wait">
        {isParsing ? (
          <motion.div
            key="parsing"
            className="v3-setup-card ob-parsing-card"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
          >
            <div className="ob-parsing-spinner">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="ob-spinner-ring-1"
              />
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                className="ob-spinner-ring-2"
              />
              <Brain size={32} className="ob-spinner-icon" />
            </div>
            <h2>Extracting Intelligence</h2>
            <p>Applying semantic heuristics to structure your resume data...</p>
          </motion.div>
        ) : (
          <motion.div
            key="entry"
            className="ob-entry-container"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="ob-header">
              <div className="ob-eyebrow">
                <Sparkles size={14} />
                AI Powered Builder
              </div>
              <h1 className="ob-title">How would you like to start your journey?</h1>
              <p className="ob-subtitle">Select the most convenient way to build your professional resume.</p>
            </div>

            <div className="ob-entry-cards">
              {/* Card 1: Start from Scratch */}
              <motion.button 
                className="ob-entry-card" 
                onClick={() => advancePhase('personal')}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              >
                <div className="ob-card-icon-wrapper scratch">
                  <Wand2 size={32} />
                </div>
                <h3 className="ob-card-title">Start from Scratch</h3>
                <p className="ob-card-desc">Build a new resume step-by-step with our AI assistant. Best if you want a complete refresh.</p>
                
                <ul className="ob-card-features">
                  <li><CheckCircle2 size={18} /> Interactive AI Writer</li>
                  <li><CheckCircle2 size={18} /> Smart Formatting</li>
                  <li><CheckCircle2 size={18} /> Real-time Preview</li>
                </ul>

                <div className="ob-card-cta">
                  Create New Resume <ArrowRight size={18} />
                </div>
              </motion.button>

              {/* Card 2: Import Existing */}
              <motion.button 
                className="ob-entry-card" 
                onClick={() => fileInputRef.current?.click()}
                whileHover={{ y: -6, scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              >
                <div className="ob-card-icon-wrapper import">
                  <UploadCloud size={32} />
                </div>
                <h3 className="ob-card-title">Import Existing</h3>
                <p className="ob-card-desc">Upload your current resume (PDF) and let our AI instantly extract and reformat your history.</p>
                
                <ul className="ob-card-features">
                  <li><CheckCircle2 size={18} /> Preserve Content</li>
                  <li><CheckCircle2 size={18} /> Instant Reformatting</li>
                  <li><CheckCircle2 size={18} /> ATS Check</li>
                </ul>

                <div className="ob-card-cta">
                  Upload Resume <ArrowRight size={18} />
                </div>
              </motion.button>
            </div>

            {/* Hidden File Input */}
            <input 
              type="file" 
              accept=".pdf" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handleFileUpload} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
