// =========================================
// src/components/resumeStudio/BulletBlock.jsx
// Per-bullet editor with inline streaming AI rewrite
// =========================================

import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Trash2, RotateCcw, TrendingUp } from 'lucide-react';
import { rewriteBulletStream, enhanceAchievement } from '../../utils/studioAPI';

export default function BulletBlock({ bullet, index, role, tone, onUpdate, onRemove }) {
  const [text, setText] = useState(bullet);
  const [streaming, setStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [originalText, setOriginalText] = useState(null); // for undo
  const [isEnhancing, setIsEnhancing] = useState(false);
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [text, streamedText, streaming]);

  const handleChange = (e) => {
    setText(e.target.value);
    onUpdate(e.target.value);
  };

  const handleAIRewrite = async () => {
    if (streaming || !text.trim()) return;
    setOriginalText(text);
    setAccepted(false);
    setStreaming(true);
    setStreamedText('');

    let accumulated = '';
    try {
      await rewriteBulletStream(
        text,
        role,
        tone,
        (chunk) => {
          accumulated += chunk;
          setStreamedText(accumulated);
        },
        (finalResult) => {
          const final = finalResult || accumulated;
          setStreamedText(final);
          setText(final);
          onUpdate(final);
          setStreaming(false);
          setAccepted(false);
        }
      );
    } catch (err) {
      console.error('Bullet rewrite error:', err);
      setStreaming(false);
      setStreamedText('');
    }
  };

  const handleEnhance = async () => {
    if (streaming || isEnhancing || !text.trim()) return;
    setOriginalText(text);
    setIsEnhancing(true);
    try {
      const data = await enhanceAchievement(text, role);
      if (data && data.enhanced) {
        setText(data.enhanced);
        onUpdate(data.enhanced);
      }
    } catch (err) {
      console.error('Bullet enhance error:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleUndo = () => {
    if (originalText) {
      setText(originalText);
      onUpdate(originalText);
      setOriginalText(null);
      setStreamedText('');
    }
  };

  const displayText = streaming ? streamedText : text;

  return (
    <div className={`bullet-block ${streaming ? 'bullet-block--streaming' : ''}`}>
      <div className="bullet-block-indicator" />
      <div className="bullet-block-content">
        <textarea
          ref={textareaRef}
          className="bullet-textarea"
          value={displayText}
          onChange={handleChange}
          placeholder="Describe an achievement or responsibility..."
          rows={1}
          readOnly={streaming}
        />
        {streaming && <div className="bullet-typing-cursor" />}
      </div>
      <div className="bullet-block-actions">
        {originalText && !streaming && (
          <button
            className="bullet-btn bullet-btn--undo"
            onClick={handleUndo}
            title="Undo AI rewrite"
          >
            <RotateCcw size={12} />
          </button>
        )}
        <button
          className={`bullet-btn bullet-btn--ai ${streaming ? 'bullet-btn--loading' : ''}`}
          onClick={handleAIRewrite}
          disabled={streaming || isEnhancing}
          title="Rewrite with AI"
        >
          <Sparkles size={12} />
        </button>
        <button
          className={`bullet-btn bullet-btn--enhance ${isEnhancing ? 'bullet-btn--loading' : ''}`}
          onClick={handleEnhance}
          disabled={streaming || isEnhancing}
          title="Enhance achievement (quantify & strengthen)"
        >
          <TrendingUp size={12} />
        </button>
        <button
          className="bullet-btn bullet-btn--delete"
          onClick={() => onRemove(index)}
          title="Remove bullet"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
}
