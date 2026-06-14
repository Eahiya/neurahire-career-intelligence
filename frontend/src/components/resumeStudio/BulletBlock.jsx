// =========================================
// BulletBlock.jsx — V3 Inline Bullet with Floating AI Pill
// =========================================
import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Scissors, TrendingUp, Briefcase, RotateCcw, Lightbulb, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { rewriteBulletStream } from '../../utils/studioAPI';
import { analyzeBullet } from '../../utils/WritingQualityEngine';
import RichTextBulletEditor from './RichTextBulletEditor';

const AI_ACTIONS = [
  { id: 'rewrite',   icon: Sparkles,    label: 'Rewrite',  className: 'ai' },
  { id: 'quantify',  icon: TrendingUp,  label: 'Quantify', className: 'ai' },
  { id: 'shorten',   icon: Scissors,    label: 'Shorten',  className: '' },
  { id: 'recruiter', icon: Briefcase,   label: 'Polish',   className: '' },
];

const INSTRUCTIONS = {
  rewrite:  'Rewrite to be stronger, more impactful, and results-oriented.',
  quantify: 'Inject realistic placeholder metrics or numbers to quantify this achievement.',
  shorten:  'Make this extremely concise. Reduce word count by 30% without losing impact.',
  recruiter:'Polish this to sound highly professional and compelling to a senior recruiter.',
};

export default function BulletBlock({ bullet, index, role, tone, onUpdate, onRemove }) {
  const [text, setText]             = useState(bullet);
  const [streaming, setStreaming]   = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [originalText, setOriginalText] = useState(null);
  const [hovered, setHovered]       = useState(false);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  
  // Intelligence states
  const [insight, setInsight] = useState(null);
  const [showInsightPanel, setShowInsightPanel] = useState(false);

  const textareaRef = useRef(null);

  // Sync external changes
  useEffect(() => {
    if (!streaming) setText(bullet);
  }, [bullet, streaming]);

  // Auto-resize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [text, streamedText, streaming]);

  // Background passive analysis (debounced)
  useEffect(() => {
    if (streaming) return;
    const timeoutId = setTimeout(async () => {
      const result = await analyzeBullet(text);
      setInsight(result);
      if (!result) setShowInsightPanel(false);
    }, 1500);
    return () => clearTimeout(timeoutId);
  }, [text, streaming]);

  const handleChangeText = val => {
    // If the bullet is currently hidden, preserve the [HIDDEN] prefix.
    const newVal = isHidden ? '[HIDDEN] ' + val : val;
    setText(newVal);
    onUpdate(newVal);
    
    // Trigger slash menu if user types a slash
    if (val.endsWith('/')) {
      setShowSlashMenu(true);
    } else {
      setShowSlashMenu(false);
    }
  };

  const handleKeyDown = e => {
    if (showSlashMenu) {
      if (e.key === 'Escape') {
        setShowSlashMenu(false);
      }
    }
  };

  const handleAIAction = async (actionId, isSlashCommand = false) => {
    if (streaming || !text.trim()) return;
    
    let processText = text;
    if (isSlashCommand && text.endsWith('/')) {
      processText = text.slice(0, -1);
      setText(processText);
    }

    setOriginalText(processText);
    setStreaming(true);
    setStreamedText('');
    setShowSlashMenu(false);

    const instruction = INSTRUCTIONS[actionId] || '';
    let accumulated = '';

    try {
      await rewriteBulletStream(
        `${text}\n\nINSTRUCTION: ${instruction}`,
        role,
        tone,
        (chunk) => {
          accumulated += chunk;
          setStreamedText(accumulated);
        },
        (finalResult) => {
          const final = finalResult || accumulated;
          setStreamedText('');
          setText(final);
          onUpdate(final);
          setStreaming(false);
        }
      );
    } catch (err) {
      console.error('Bullet AI error:', err);
      setStreaming(false);
      setStreamedText('');
    }
  };

  const handleUndo = () => {
    if (!originalText) return;
    setText(originalText);
    onUpdate(originalText);
    setOriginalText(null);
    setStreamedText('');
    setStreaming(false);
  };

  const handleApplyInsight = () => {
    if (!insight || !insight.suggestion) return;
    setOriginalText(text); // save for Undo
    setText(insight.suggestion);
    onUpdate(insight.suggestion);
    setInsight(null);
    setShowInsightPanel(false);
  };

  const isHidden = text.startsWith('[HIDDEN] ');
  const rawDisplayText = streaming ? streamedText : text;
  const displayText = isHidden ? rawDisplayText.replace(/^\[HIDDEN\] /, '') : rawDisplayText;

  const handleToggleVisibility = () => {
    const newText = isHidden ? text.replace(/^\[HIDDEN\] /, '') : '[HIDDEN] ' + text;
    setText(newText);
    onUpdate(newText);
  };

  // When passing to editor, we always strip the hidden tag so the user doesn't see it inside the editor itself.
  const cleanHtml = isHidden ? text.replace(/^\[HIDDEN\] /, '') : text;

  // Phase 10: Interview Feedback Loop
  const flaggedBullet = localStorage.getItem('neurahire_interview_flag');
  const isFlagged = flaggedBullet && cleanHtml.includes(flaggedBullet);

  // Phase 11: Impact Quantifier (STAR Engine)
  const lacksMetrics = !/\d+/.test(cleanHtml) && cleanHtml.trim().length > 25;

  return (
    <li
      className={`v3-bullet-block ${streaming ? 'streaming' : ''} ${isHidden ? 'v3-bullet-hidden-block' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ position: 'relative' }}
    >
      {/* Floating AI toolbar (Hover) */}
      <AnimatePresence>
        {hovered && !streaming && !showSlashMenu && (
          <motion.div
            className="v3-bullet-toolbar"
            initial={{ opacity: 0, y: 5, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.98 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            {AI_ACTIONS.map(({ id, icon: Icon, label, className }) => (
              <button
                key={id}
                className={`v3-bullet-toolbar-btn ${className}`}
                onClick={() => handleAIAction(id, false)}
                title={INSTRUCTIONS[id]}
              >
                <Icon size={10} />
                {label}
              </button>
            ))}
            
            <div className="v3-toolbar-sep" />
            <button 
              className="v3-bullet-toolbar-btn" 
              onClick={handleToggleVisibility}
              style={{ color: isHidden ? 'hsl(40, 90%, 60%)' : 'var(--v3-text-muted)' }}
              title={isHidden ? "Unhide this bullet" : "Hide this bullet from exported PDF"}
            >
              {isHidden ? <Eye size={10} /> : <EyeOff size={10} />}
              {isHidden ? 'Hidden' : 'Hide'}
            </button>

            {originalText && (
              <>
                <div className="v3-toolbar-sep" />
                <button className="v3-bullet-toolbar-btn undo" onClick={handleUndo}>
                  <RotateCcw size={10} />
                  Undo
                </button>
              </>
            )}

            {insight && (
              <>
                <div className="v3-toolbar-sep" />
                <button 
                  className={`v3-bullet-toolbar-btn insight-trigger ${showInsightPanel ? 'active' : ''}`} 
                  onClick={() => setShowInsightPanel(!showInsightPanel)}
                  style={{ color: 'var(--rs-warning)' }}
                >
                  <Lightbulb size={10} />
                  1 Insight
                </button>
              </>
            )}
          </motion.div>
        )}

        {/* Insight Panel (Expanded from Toolbar) */}
        {showInsightPanel && insight && !streaming && (
          <motion.div
            className="v3-slash-menu"
            initial={{ opacity: 0, y: -5, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            style={{ padding: '12px', width: '280px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Lightbulb size={14} color="var(--rs-warning)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--rs-text)' }}>{insight.title}</span>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--rs-text-2)', lineHeight: 1.5, margin: '0 0 12px 0' }}>{insight.message}</p>
            {insight.suggestion && (
              <button 
                onClick={handleApplyInsight}
                style={{ width: '100%', padding: '6px', background: 'var(--rs-accent-dim)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
              >
                Apply Fix
              </button>
            )}
          </motion.div>
        )}

        {/* Notion-style Slash Menu */}
        {showSlashMenu && !streaming && (
          <motion.div
            className="v3-slash-menu"
            initial={{ opacity: 0, y: -5, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="v3-slash-menu-header">Ask AI to...</div>
            {AI_ACTIONS.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                className="v3-slash-menu-item"
                onClick={() => handleAIAction(id, true)}
              >
                <Icon size={12} />
                <span>{label}</span>
              </button>
            ))}
          </motion.div>
        )}

        {streaming && (
          <motion.div
            className="v3-bullet-toolbar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <div className="v3-toolbar-loading">
              <div className="v3-toolbar-spinner" />
              AI rewriting...
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bullet dot */}
      <span className="v3-bullet-dot" />

      {/* Editable RichText */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {isFlagged && !streaming && (
          <div 
            onClick={() => handleAIAction('rewrite', false)}
            style={{ 
              display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'hsla(0, 80%, 65%, 0.1)', 
              border: '1px solid hsla(0, 80%, 65%, 0.4)', borderRadius: '6px', padding: '4px 8px', 
              fontSize: '0.7rem', color: 'hsl(0, 80%, 75%)', fontWeight: 600, cursor: 'pointer',
              alignSelf: 'flex-start', marginTop: '2px', marginBottom: '4px'
            }}
            title="Click to automatically rewrite with AI to be safer"
          >
            ⚠️ Interview Red Flag: You struggled to articulate this under pressure. Click to rewrite.
          </div>
        )}
        {lacksMetrics && !streaming && !isFlagged && !isHidden && (
          <div 
            onClick={() => handleAIAction('quantify', false)}
            style={{ 
              display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'hsla(45, 100%, 50%, 0.1)', 
              border: '1px solid hsla(45, 100%, 50%, 0.4)', borderRadius: '6px', padding: '4px 8px', 
              fontSize: '0.7rem', color: 'hsl(45, 100%, 65%)', fontWeight: 600, cursor: 'pointer',
              alignSelf: 'flex-start', marginTop: '2px', marginBottom: '4px'
            }}
            title="Click to automatically quantify with AI"
          >
            <TrendingUp size={12} /> Missing Impact: Add numbers or metrics to prove your result.
          </div>
        )}
        <RichTextBulletEditor
          html={cleanHtml}
          onChange={handleChangeText}
          onKeyDown={handleKeyDown}
          placeholder="Describe an achievement or responsibility (use Cmd+B for bold)..."
          readOnly={streaming}
        />
      </div>

      {/* Streaming cursor */}
      {streaming && <span className="v3-bullet-cursor" />}

      {/* Remove button */}
      <button
        className="v3-bullet-remove"
        onClick={() => onRemove(index)}
        title="Remove bullet"
        tabIndex={-1}
      >
        ×
      </button>
    </li>
  );
}
