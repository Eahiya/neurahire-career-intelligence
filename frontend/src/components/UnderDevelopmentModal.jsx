import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hammer, Sparkles, X, Wrench, ArrowRight } from 'lucide-react';

export const triggerDevelopmentModal = () => {
  window.dispatchEvent(new Event('show-development-modal'));
};

const UnderDevelopmentModal = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleShow = () => setIsOpen(true);
    window.addEventListener('show-development-modal', handleShow);
    return () => window.removeEventListener('show-development-modal', handleShow);
  }, []);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="ud-modal-overlay" onClick={() => setIsOpen(false)}>
          <motion.div 
            className="ud-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
          <div className="ud-modal-container">
            <motion.div 
              className="ud-modal-content"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="ud-close-btn" onClick={() => setIsOpen(false)}>
                <X size={20} />
              </button>

              <div className="ud-icon-wrapper">
                <div className="ud-icon-glow" />
                <motion.div 
                  className="ud-icon-inner"
                  animate={{ 
                    rotate: [0, -10, 10, -5, 5, 0],
                  }}
                  transition={{ 
                    duration: 2.5, 
                    repeat: Infinity,
                    repeatType: "loop",
                    ease: "easeInOut" 
                  }}
                >
                  <Hammer size={32} className="ud-primary-icon" />
                  <Wrench size={24} className="ud-secondary-icon" />
                </motion.div>
                <Sparkles size={16} className="ud-sparkle ud-sparkle-1" />
                <Sparkles size={20} className="ud-sparkle ud-sparkle-2" />
              </div>

              <h3 className="ud-title">We're Crafting Something Special</h3>
              
              <p className="ud-description">
                <strong>Resume Studio V3</strong> is currently undergoing a massive upgrade behind the scenes. Our team is building a revolutionary new experience that will change how you create resumes forever.
              </p>

              <div className="ud-feature-preview">
                <div className="ud-feature-item">
                  <span className="ud-feature-dot" /> Intelligent Layout Engine
                </div>
                <div className="ud-feature-item">
                  <span className="ud-feature-dot" /> AI Contextual Rewriting
                </div>
                <div className="ud-feature-item">
                  <span className="ud-feature-dot" /> ATS Precision Scoring
                </div>
              </div>

              <button className="ud-action-btn" onClick={() => setIsOpen(false)}>
                Got it, I'll explore other tools
                <ArrowRight size={18} />
              </button>
            </motion.div>
          </div>
          
          <style>{`
            .ud-modal-overlay {
              position: fixed;
              inset: 0;
              z-index: 999999;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 1rem;
            }

            .ud-modal-backdrop {
              position: absolute;
              inset: 0;
              background: rgba(10, 10, 12, 0.75);
              backdrop-filter: blur(12px);
              -webkit-backdrop-filter: blur(12px);
            }

            .ud-modal-container {
              position: relative;
              z-index: 10;
              width: 100%;
              max-width: 480px;
            }

            .ud-modal-content {
              background: linear-gradient(180deg, rgba(30, 31, 38, 0.9) 0%, rgba(18, 19, 24, 0.95) 100%);
              border: 1px solid rgba(255, 255, 255, 0.1);
              box-shadow: 
                0 0 0 1px rgba(255, 255, 255, 0.05) inset,
                0 32px 64px rgba(0, 0, 0, 0.4),
                0 0 80px rgba(99, 102, 241, 0.15);
              border-radius: 28px;
              padding: 40px 32px;
              text-align: center;
              position: relative;
              overflow: hidden;
            }

            .ud-modal-content::before {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              height: 2px;
              background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.8), rgba(168, 85, 247, 0.8), transparent);
            }

            .ud-close-btn {
              position: absolute;
              top: 20px;
              right: 20px;
              background: rgba(255, 255, 255, 0.05);
              border: 1px solid rgba(255, 255, 255, 0.05);
              color: #a1a1aa;
              cursor: pointer;
              padding: 8px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            }

            .ud-close-btn:hover {
              background: rgba(255, 255, 255, 0.1);
              color: #fff;
              transform: scale(1.1) rotate(90deg);
            }

            .ud-icon-wrapper {
              position: relative;
              width: 96px;
              height: 96px;
              margin: 0 auto 32px;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .ud-icon-glow {
              position: absolute;
              inset: 0;
              background: linear-gradient(135deg, rgba(99, 102, 241, 0.4), rgba(168, 85, 247, 0.4));
              filter: blur(16px);
              border-radius: 50%;
              animation: ud-pulse-glow 3s ease-in-out Infinity;
            }

            @keyframes ud-pulse-glow {
              0%, 100% { opacity: 0.5; transform: scale(0.9); }
              50% { opacity: 1; transform: scale(1.1); }
            }

            .ud-icon-inner {
              position: relative;
              width: 80px;
              height: 80px;
              background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(168, 85, 247, 0.15));
              border: 1px solid rgba(99, 102, 241, 0.4);
              border-radius: 24px;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 
                0 8px 32px rgba(99, 102, 241, 0.2),
                inset 0 0 0 1px rgba(255, 255, 255, 0.1);
              transform: rotate(-5deg);
            }

            .ud-primary-icon {
              color: #a855f7;
              filter: drop-shadow(0 4px 8px rgba(168, 85, 247, 0.4));
            }

            .ud-secondary-icon {
              color: #818cf8;
              position: absolute;
              bottom: 16px;
              right: 16px;
              opacity: 0.8;
            }

            .ud-sparkle {
              position: absolute;
              color: #fbbf24;
              animation: ud-twinkle 2s ease-in-out infinite;
            }

            .ud-sparkle-1 {
              top: -8px;
              right: 0px;
              animation-delay: 0s;
            }

            .ud-sparkle-2 {
              bottom: 8px;
              left: -12px;
              animation-delay: 1s;
            }

            @keyframes ud-twinkle {
              0%, 100% { opacity: 0.2; transform: scale(0.8) rotate(0deg); }
              50% { opacity: 1; transform: scale(1.2) rotate(15deg); filter: drop-shadow(0 0 8px #fbbf24); }
            }

            .ud-title {
              font-size: 1.75rem;
              font-weight: 800;
              color: #fff;
              margin-bottom: 16px;
              font-family: 'Inter', 'DM Sans', sans-serif;
              letter-spacing: -0.03em;
              background: linear-gradient(135deg, #fff 0%, #e2e8f0 100%);
              -webkit-background-clip: text;
              -webkit-text-fill-color: transparent;
            }

            .ud-description {
              color: #94a3b8;
              font-size: 1rem;
              line-height: 1.6;
              margin-bottom: 28px;
              font-family: 'Inter', sans-serif;
            }
            
            .ud-description strong {
              color: #e2e8f0;
              font-weight: 600;
            }

            .ud-feature-preview {
              background: rgba(15, 23, 42, 0.4);
              border: 1px solid rgba(255, 255, 255, 0.05);
              border-radius: 16px;
              padding: 16px;
              margin-bottom: 32px;
              display: flex;
              flex-direction: column;
              gap: 12px;
            }

            .ud-feature-item {
              display: flex;
              align-items: center;
              color: #cbd5e1;
              font-size: 0.9rem;
              font-weight: 500;
              gap: 12px;
            }

            .ud-feature-dot {
              width: 8px;
              height: 8px;
              border-radius: 50%;
              background: linear-gradient(135deg, #6366f1, #a855f7);
              box-shadow: 0 0 8px rgba(168, 85, 247, 0.6);
            }

            .ud-action-btn {
              background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
              color: white;
              border: none;
              padding: 16px 24px;
              border-radius: 16px;
              font-weight: 600;
              cursor: pointer;
              width: 100%;
              font-size: 1.05rem;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 12px;
              box-shadow: 
                0 12px 24px -8px rgba(99, 102, 241, 0.5),
                inset 0 1px 0 rgba(255, 255, 255, 0.2);
              transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
            }

            .ud-action-btn:hover {
              transform: translateY(-2px);
              box-shadow: 
                0 16px 32px -8px rgba(99, 102, 241, 0.6),
                inset 0 1px 0 rgba(255, 255, 255, 0.2);
            }
            
            .ud-action-btn:active {
              transform: translateY(1px);
            }
          `}</style>
        </div>
      )}
    </AnimatePresence>
  );
};

export default UnderDevelopmentModal;
