// =========================================
// CommandPalette.jsx — ⌘K Arc Browser-style
// =========================================
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Briefcase, BookOpen, Star, Code, Award,
  Layout, Sparkles, RotateCcw, Download, Maximize2, Minimize2, Clock
} from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';
import { toast } from 'react-hot-toast';

function buildCommands({ setActiveTemplate, updateSection, resetWorkspace, setFocusMode, saveVersion, focusMode }) {
  const scrollTo = (id) => {
    const el = document.getElementById(`section-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return [
    {
      group: 'Navigate',
      items: [
        { id: 'nav-contact',  label: 'Go to Contact',      icon: User,     action: () => scrollTo('contact') },
        { id: 'nav-summary',  label: 'Go to Summary',      icon: Sparkles, action: () => scrollTo('summary') },
        { id: 'nav-exp',      label: 'Go to Experience',   icon: Briefcase,action: () => scrollTo('experience') },
        { id: 'nav-skills',   label: 'Go to Skills',       icon: Star,     action: () => scrollTo('skills') },
        { id: 'nav-edu',      label: 'Go to Education',    icon: BookOpen, action: () => scrollTo('education') },
        { id: 'nav-proj',     label: 'Go to Projects',     icon: Code,     action: () => scrollTo('projects') },
        { id: 'nav-cert',     label: 'Go to Certifications',icon: Award,   action: () => scrollTo('certifications') },
      ],
    },
    {
      group: 'Template',
      items: [
        { id: 'tpl-classic',   label: 'Template: Classic',    icon: Layout,   action: () => setActiveTemplate('classic') },
        { id: 'tpl-minimal',   label: 'Template: Minimal ATS',icon: Layout,   action: () => setActiveTemplate('minimal') },
        { id: 'tpl-technical', label: 'Template: Technical',  icon: Layout,   action: () => setActiveTemplate('technical') },
        { id: 'tpl-executive', label: 'Template: Executive',  icon: Layout,   action: () => setActiveTemplate('executive') },
        { id: 'tpl-modern',    label: 'Template: Modern',     icon: Layout,   action: () => setActiveTemplate('modern') },
      ],
    },
    {
      group: 'AI Tone',
      items: [
        { id: 'tone-prof', label: 'Tone: Professional', icon: Sparkles, action: () => { updateSection('tone','professional'); toast('Tone set: Professional'); } },
        { id: 'tone-tech', label: 'Tone: Technical',    icon: Sparkles, action: () => { updateSection('tone','technical');    toast('Tone set: Technical'); } },
        { id: 'tone-exec', label: 'Tone: Executive',    icon: Sparkles, action: () => { updateSection('tone','executive');    toast('Tone set: Executive'); } },
        { id: 'tone-strt', label: 'Tone: Startup',      icon: Sparkles, action: () => { updateSection('tone','startup');      toast('Tone set: Startup'); } },
      ],
    },
    {
      group: 'Workspace',
      items: [
        {
          id: 'focus',   label: focusMode ? 'Exit Focus Mode' : 'Enter Focus Mode',
          icon: focusMode ? Minimize2 : Maximize2,
          kbd: 'Esc',
          action: () => setFocusMode(f => !f),
        },
        { id: 'snapshot', label: 'Save Version Snapshot', icon: Clock,     action: saveVersion },
        { id: 'export',   label: 'Export PDF',            icon: Download,  action: () => window.dispatchEvent(new CustomEvent('nh:studio-export-pdf')) },
        { id: 'reset',    label: 'Reset Workspace',       icon: RotateCcw, action: () => { if(window.confirm('Reset workspace?')) resetWorkspace(); } },
      ],
    },
  ];
}

export default function CommandPalette() {
  const {
    showCommandPalette,
    setShowCommandPalette,
    setActiveTemplate,
    updateSection,
    resetWorkspace,
    focusMode,
    setFocusMode,
    saveVersion,
  } = useResumeStudio();

  const [query, setQuery]         = useState('');
  const [focusedIdx, setFocusedIdx] = useState(0);
  const inputRef = useRef(null);

  const commands = buildCommands({ setActiveTemplate, updateSection, resetWorkspace, setFocusMode, saveVersion, focusMode });

  // Flatten + filter
  const allItems = commands.flatMap(g => g.items);
  const filtered = query.trim()
    ? allItems.filter(i => i.label.toLowerCase().includes(query.toLowerCase()))
    : allItems;

  useEffect(() => {
    if (showCommandPalette) {
      setQuery('');
      setFocusedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [showCommandPalette]);

  const close = () => setShowCommandPalette(false);

  const runItem = useCallback((item) => {
    item.action();
    setShowCommandPalette(false);
  }, [setShowCommandPalette]);

  // Keyboard navigation
  useEffect(() => {
    if (!showCommandPalette) return;
    const handler = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedIdx(i => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedIdx(i => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && filtered[focusedIdx]) {
        runItem(filtered[focusedIdx]);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showCommandPalette, filtered, focusedIdx, runItem]);

  // Group filtered results
  const groupedFiltered = query.trim()
    ? [{ group: 'Results', items: filtered }]
    : commands.map(g => ({ ...g, items: g.items }));

  let globalIdx = 0;

  return (
    <AnimatePresence>
      {showCommandPalette && (
        <motion.div
          className="v3-cmd-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={close}
        >
          <motion.div
            className="v3-cmd-modal"
            initial={{ opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={e => e.stopPropagation()}
          >
            {/* Search input */}
            <input
              ref={inputRef}
              className="v3-cmd-search"
              value={query}
              onChange={e => { setQuery(e.target.value); setFocusedIdx(0); }}
              placeholder="Search commands..."
              autoComplete="off"
              spellCheck={false}
            />

            {/* Results */}
            <ul className="v3-cmd-list">
              {groupedFiltered.map(({ group, items }) => (
                <React.Fragment key={group}>
                  {items.length > 0 && !query.trim() && (
                    <div className="v3-cmd-group-label">{group}</div>
                  )}
                  {items.map((item) => {
                    const idx = globalIdx++;
                    const isFocused = idx === focusedIdx;
                    return (
                      <li
                        key={item.id}
                        className={`v3-cmd-item ${isFocused ? 'focused' : ''}`}
                        onClick={() => runItem(item)}
                        onMouseEnter={() => setFocusedIdx(idx)}
                      >
                        <div className="v3-cmd-item-icon">
                          <item.icon size={14} />
                        </div>
                        <span className="v3-cmd-item-label">{item.label}</span>
                        {item.kbd && (
                          <span className="v3-cmd-item-kbd">{item.kbd}</span>
                        )}
                      </li>
                    );
                  })}
                </React.Fragment>
              ))}
              {filtered.length === 0 && (
                <li style={{ padding: '20px', textAlign: 'center', fontSize: '0.82rem', color: 'var(--v3-text-muted)' }}>
                  No commands found for "{query}"
                </li>
              )}
            </ul>

            {/* Footer hints */}
            <div className="v3-cmd-footer">
              <span><span className="v3-cmd-footer-key">↑↓</span> Navigate</span>
              <span><span className="v3-cmd-footer-key">↵</span> Select</span>
              <span><span className="v3-cmd-footer-key">Esc</span> Dismiss</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
