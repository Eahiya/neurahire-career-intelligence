import React, { useRef, useState, useEffect } from 'react';
import { Bold, Italic, Link2, Sparkles } from 'lucide-react';
import { analyzeBullet } from '../../utils/WritingQualityEngine';

const WEAK_VERBS = [
  'helped with', 'responsible for', 'worked on', 'did', 'made', 'managed', 'assisted'
];

export default function RichTextBulletEditor({ html, onChange, onKeyDown, readOnly, placeholder, onRewriteSelection }) {
  const editorRef = useRef(null);
  const [showToolbar, setShowToolbar] = useState(false);
  const [toolbarPos, setToolbarPos] = useState({ top: 0, left: 0 });
  const [highlights, setHighlights] = useState([]);

  // Initialize content once
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== html) {
      editorRef.current.innerHTML = html;
    }
  }, [html]);

  const handleInput = () => {
    if (!editorRef.current) return;
    const currentHtml = editorRef.current.innerHTML;
    onChange(currentHtml);
    analyzeTextForHighlights(editorRef.current.innerText);
  };

  const analyzeTextForHighlights = (text) => {
    if (!text) {
      setHighlights([]);
      return;
    }
    const lowerText = text.toLowerCase();
    const newHighlights = [];
    
    WEAK_VERBS.forEach(verb => {
      let startIndex = 0;
      let index;
      while ((index = lowerText.indexOf(verb, startIndex)) > -1) {
        newHighlights.push({
          verb,
          start: index,
          end: index + verb.length
        });
        startIndex = index + verb.length;
      }
    });
    setHighlights(newHighlights);
  };

  useEffect(() => {
    analyzeTextForHighlights(editorRef.current?.innerText || '');
  }, []);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      // Only show if selection is inside this editor
      if (editorRef.current.contains(selection.anchorNode)) {
        setToolbarPos({
          top: rect.top - 40,
          left: rect.left + rect.width / 2 - 60
        });
        setShowToolbar(true);
      }
    } else {
      setShowToolbar(false);
    }
  };

  const execCommand = (cmd) => {
    document.execCommand(cmd, false, null);
    handleInput();
  };

  const addLink = () => {
    const url = prompt("Enter link URL:");
    if (url) {
      document.execCommand('createLink', false, url);
      handleInput();
    }
    setShowToolbar(false);
  };

  const triggerRewrite = () => {
    if (onRewriteSelection) {
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed) {
        onRewriteSelection(selection.toString(), (newText) => {
          document.execCommand('insertText', false, newText);
          handleInput();
        });
      }
    }
    setShowToolbar(false);
  };

  // Generate an overlay to show grammar highlights without breaking contenteditable cursor
  const renderHighlightsOverlay = () => {
    if (!editorRef.current) return null;
    const text = editorRef.current.innerText || '';
    if (!text) return null;

    let elements = [];
    let lastIndex = 0;
    
    // Sort highlights
    const sorted = [...highlights].sort((a, b) => a.start - b.start);
    
    sorted.forEach((h, i) => {
      if (h.start >= lastIndex) {
        elements.push(<span key={`t-${i}`} style={{ color: 'transparent' }}>{text.slice(lastIndex, h.start)}</span>);
        elements.push(
          <span 
            key={`h-${i}`} 
            className="v3-grammar-highlight"
            style={{ 
              color: 'transparent',
              borderBottom: '2px dotted var(--rs-warning)',
              cursor: 'help'
            }}
            title={`Weak verb detected: "${h.verb}". Consider a stronger action verb like Engineered, Orchestrated, or Executed.`}
          >
            {text.slice(h.start, h.end)}
          </span>
        );
        lastIndex = h.end;
      }
    });
    elements.push(<span key="end" style={{ color: 'transparent' }}>{text.slice(lastIndex)}</span>);

    return (
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: 'none',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          zIndex: 1,
          fontFamily: 'inherit',
          fontSize: 'inherit',
          lineHeight: 'inherit',
          padding: '0',
          margin: '0',
          color: 'transparent'
        }}
      >
        {elements}
      </div>
    );
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* Formatting Toolbar */}
      {showToolbar && !readOnly && (
        <div 
          className="v3-rich-toolbar"
          style={{
            position: 'fixed',
            top: toolbarPos.top,
            left: toolbarPos.left,
            zIndex: 100,
            background: 'var(--rs-chrome)',
            border: '1px solid var(--rs-border)',
            borderRadius: '6px',
            padding: '4px',
            display: 'flex',
            gap: '4px',
            boxShadow: 'var(--rs-shadow-lg)'
          }}
          onMouseDown={(e) => e.preventDefault()} // Keep selection
        >
          <button onClick={() => execCommand('bold')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--rs-text)', padding: '4px' }}><Bold size={14} /></button>
          <button onClick={() => execCommand('italic')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--rs-text)', padding: '4px' }}><Italic size={14} /></button>
          <button onClick={addLink} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--rs-text)', padding: '4px' }}><Link2 size={14} /></button>
          {onRewriteSelection && (
            <button onClick={triggerRewrite} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--rs-ai-violet, #8b5cf6)', padding: '4px', marginLeft: '4px', borderLeft: '1px solid var(--rs-border)' }}>
              <Sparkles size={14} />
            </button>
          )}
        </div>
      )}

      {/* Grammar Overlay */}
      {renderHighlightsOverlay()}

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable={!readOnly}
        className="v3-bullet-richtext"
        onInput={handleInput}
        onMouseUp={handleMouseUp}
        onKeyUp={handleMouseUp}
        onKeyDown={onKeyDown}
        data-placeholder={placeholder}
        style={{
          minHeight: '1.5em',
          outline: 'none',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          position: 'relative',
          zIndex: 2,
          background: 'transparent'
        }}
      />
    </div>
  );
}
