import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useResumeStudio } from '../../context/ResumeStudioContext';

export default function RecruiterPerspectiveLayer() {
  const { isRecruiterMode } = useResumeStudio();
  const [scanStep, setScanStep] = useState(0);

  // Cinematic 6-second skim sequence (simulating an F-pattern)
  // We move a soft spotlight down the document.
  useEffect(() => {
    if (!isRecruiterMode) {
      setScanStep(0);
      return;
    }

    const sequence = [
      { top: '5%', left: '10%', width: '80%', height: '15%', opacity: 1 },    // 1. Name & Headline (High focus)
      { top: '25%', left: '5%', width: '90%', height: '20%', opacity: 0.8 },  // 2. Summary & First Role
      { top: '45%', left: '5%', width: '70%', height: '25%', opacity: 0.6 },  // 3. Middle Bullets (F-pattern drop-off)
      { top: '75%', left: '5%', width: '50%', height: '20%', opacity: 0.3 },  // 4. Bottom sections (Lowest attention)
      { top: '10%', left: '5%', width: '90%', height: '80%', opacity: 0.5 },  // 5. Final holistic overview
    ];

    let current = 0;
    const interval = setInterval(() => {
      current = (current + 1) % sequence.length;
      setScanStep(current);
    }, 2000); // Shift focus every 2 seconds

    return () => clearInterval(interval);
  }, [isRecruiterMode]);

  return (
    <AnimatePresence>
      {isRecruiterMode && (
        <motion.div
          initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
          animate={{ opacity: 1, backdropFilter: 'blur(0px)' }}
          exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
          transition={{ duration: 0.8 }}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 10,
            background: 'rgba(15, 23, 42, 0.45)', // Darken the document slightly
            borderRadius: 'inherit',
            overflow: 'hidden'
          }}
        >
          {/* Subtle grid to look technical/premium */}
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: 'radial-gradient(rgba(0,0,0,0.1) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            opacity: 0.3
          }} />

          {/* Dynamic Attention Spotlight */}
          <motion.div
            animate={{
              top: [ '5%', '25%', '45%', '75%', '10%' ][scanStep],
              left: [ '10%', '5%', '5%', '5%', '5%' ][scanStep],
              width: [ '80%', '90%', '70%', '50%', '90%' ][scanStep],
              height: [ '15%', '20%', '25%', '20%', '80%' ][scanStep],
              opacity: [ 0.8, 0.6, 0.4, 0.2, 0.5 ][scanStep],
            }}
            transition={{ duration: 1.5, ease: [0.25, 1, 0.5, 1] }}
            style={{
              position: 'absolute',
              background: 'rgba(99, 102, 241, 0.1)',
              border: '2px solid rgba(99, 102, 241, 0.4)',
              borderRadius: '12px',
              boxShadow: '0 0 30px rgba(99, 102, 241, 0.2)',
              pointerEvents: 'none',
              transition: 'all 0.5s ease'
            }}
          />

          {/* Subtle scanning bar moving continuously */}
          <motion.div
            animate={{ top: ['-10%', '110%'] }}
            transition={{ duration: 6, ease: "linear", repeat: Infinity }}
            style={{
              position: 'absolute',
              left: 0, right: 0, height: '4px',
              background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.4), transparent)',
              boxShadow: '0 0 15px rgba(99,102,241,0.6)',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
