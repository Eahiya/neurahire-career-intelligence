import React from 'react';
import { Sparkles, TrendingUp, Scissors, Briefcase, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ResumeActionBar({ visible, onAction, onUndo, canUndo, isLoading }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="rs-action-bar"
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.95 }}
          transition={{ duration: 0.15 }}
        >
          <button 
            className="rs-action-btn" 
            onClick={() => onAction('rewrite')} 
            disabled={isLoading}
            title="Rewrite Stronger"
          >
            <Sparkles size={13} /> Rewrite
          </button>
          
          <button 
            className="rs-action-btn" 
            onClick={() => onAction('quantify')} 
            disabled={isLoading}
            title="Quantify Achievement"
          >
            <TrendingUp size={13} /> Quantify
          </button>

          <button 
            className="rs-action-btn" 
            onClick={() => onAction('shorten')} 
            disabled={isLoading}
            title="Make More Concise"
          >
            <Scissors size={13} /> Shorten
          </button>

          <button 
            className="rs-action-btn" 
            onClick={() => onAction('recruiter')} 
            disabled={isLoading}
            title="Recruiter Polish"
          >
            <Briefcase size={13} /> Polish
          </button>

          {canUndo && (
            <>
              <div className="rs-action-divider" />
              <button 
                className="rs-action-btn text-amber-400 hover:bg-amber-400/10" 
                onClick={onUndo} 
                disabled={isLoading}
                title="Undo AI change"
              >
                <RotateCcw size={13} /> Undo
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
