// =========================================
// DesignSidebar.jsx — Premium Design Control Panel
// Font · Color · Density · Layout — Enhancv-tier
// =========================================
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Type, Palette, Sliders, Layout, ChevronDown, Check, Columns, AlignLeft, Mic } from 'lucide-react';
import { useResumeStudio } from '../../context/ResumeStudioContext';

const TEMPLATES = [
  { id: 'classic', label: 'Classic', desc: 'Standard professional layout' },
  { id: 'minimal', label: 'Minimal ATS', desc: 'Maximum whitespace, zero color' },
  { id: 'executive', label: 'Executive', desc: 'Dark header, elegant typography' },
  { id: 'modern', label: 'Modern Sidebar', desc: 'Two-column colored sidebar layout' },
  { id: 'technical', label: 'Technical', desc: 'Left-aligned, monospace-friendly headings' }
];

const TONES = [
  { id: 'professional', label: 'Professional' },
  { id: 'technical',    label: 'Technical' },
  { id: 'executive',    label: 'Executive' },
  { id: 'startup',      label: 'Startup' },
  { id: 'leadership',   label: 'Leadership' },
  { id: 'product',      label: 'Product' },
];

// ── Google Font Pairings ─────────────────────────────────────
const FONTS = [
  { id: 'Inter',             label: 'Inter',              sample: 'Aa',  style: 'sans-serif',    tag: 'Modern' },
  { id: 'Outfit',            label: 'Outfit',             sample: 'Aa',  style: 'sans-serif',    tag: 'Clean' },
  { id: 'DM Sans',           label: 'DM Sans',            sample: 'Aa',  style: 'sans-serif',    tag: 'Friendly' },
  { id: 'Merriweather',      label: 'Merriweather',       sample: 'Aa',  style: 'serif',         tag: 'Classic' },
  { id: 'Lora',              label: 'Lora',               sample: 'Aa',  style: 'serif',         tag: 'Elegant' },
  { id: 'Playfair Display',  label: 'Playfair Display',   sample: 'Aa',  style: 'serif',         tag: 'Editorial' },
  { id: 'Source Serif 4',    label: 'Source Serif',       sample: 'Aa',  style: 'serif',         tag: 'Academic' },
  { id: 'Fira Code',         label: 'Fira Code',          sample: 'Aa',  style: 'monospace',     tag: 'Technical' },
];

// ── Color Palette ────────────────────────────────────────────
const ACCENT_COLORS = [
  { value: '#6366f1', label: 'Indigo' },
  { value: '#0ea5e9', label: 'Sky' },
  { value: '#10b981', label: 'Emerald' },
  { value: '#f59e0b', label: 'Amber' },
  { value: '#ef4444', label: 'Rose' },
  { value: '#8b5cf6', label: 'Violet' },
  { value: '#ec4899', label: 'Pink' },
  { value: '#14b8a6', label: 'Teal' },
  { value: '#f97316', label: 'Orange' },
  { value: '#64748b', label: 'Slate' },
  { value: '#1e293b', label: 'Navy' },
  { value: '#111111', label: 'Noir' },
];

// ── Section Header ──────────────────────────────────────────
function PanelSection({ icon: Icon, label, children }) {
  return (
    <div className="ds-section">
      <div className="ds-section-header">
        <Icon size={13} className="ds-section-icon" />
        <span className="ds-section-label">{label}</span>
      </div>
      {children}
    </div>
  );
}

// ── Font Picker ──────────────────────────────────────────────
function FontPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const active = FONTS.find(f => f.id === value) || FONTS[0];

  return (
    <div className="ds-font-picker">
      <button className="ds-font-trigger" onClick={() => setOpen(o => !o)}>
        <span className="ds-font-preview" style={{ fontFamily: active.id }}>
          {active.label}
        </span>
        <span className="ds-font-tag">{active.tag}</span>
        <ChevronDown size={12} className={`ds-chevron ${open ? 'open' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="ds-font-dropdown"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            {FONTS.map(font => (
              <button
                key={font.id}
                className={`ds-font-option ${font.id === value ? 'active' : ''}`}
                onClick={() => { onChange(font.id); setOpen(false); }}
                style={{ fontFamily: font.id }}
              >
                <span className="ds-font-option-name">{font.label}</span>
                <span className="ds-font-option-tag">{font.tag}</span>
                {font.id === value && <Check size={11} className="ds-font-check" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Color Swatches ───────────────────────────────────────────
function ColorPicker({ value, onChange }) {
  return (
    <div className="ds-color-grid">
      {ACCENT_COLORS.map(c => (
        <button
          key={c.value}
          className={`ds-color-swatch ${value === c.value ? 'active' : ''}`}
          style={{ background: c.value }}
          onClick={() => onChange(c.value)}
          title={c.label}
        >
          {value === c.value && <Check size={10} className="ds-swatch-check" />}
        </button>
      ))}
      <label className="ds-color-custom" title="Custom color">
        <input
          type="color"
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{ opacity: 0, position: 'absolute', width: 0, height: 0 }}
        />
        <span style={{ fontSize: '16px' }}>+</span>
      </label>
    </div>
  );
}

// ── Density Slider ───────────────────────────────────────────
function DensitySlider({ label, value, min, max, step, onChange, format }) {
  return (
    <div className="ds-slider-row">
      <div className="ds-slider-meta">
        <span className="ds-slider-label">{label}</span>
        <span className="ds-slider-value">{format ? format(value) : value}</span>
      </div>
      <input
        type="range"
        className="ds-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
    </div>
  );
}

// ── Column Layout Toggle ─────────────────────────────────────
function ColumnToggle({ value, onChange }) {
  return (
    <div className="ds-column-toggle">
      <button
        className={`ds-col-btn ${value === 'single' ? 'active' : ''}`}
        onClick={() => onChange('single')}
      >
        <div className="ds-col-preview ds-col-preview--single">
          <div className="ds-col-bar" style={{ width: '100%' }} />
          <div className="ds-col-bar" style={{ width: '80%' }} />
          <div className="ds-col-bar" style={{ width: '90%' }} />
          <div className="ds-col-bar" style={{ width: '70%' }} />
        </div>
        <span>Single</span>
      </button>
      <button
        className={`ds-col-btn ${value === 'double' ? 'active' : ''}`}
        onClick={() => onChange('double')}
      >
        <div className="ds-col-preview ds-col-preview--double">
          <div className="ds-col-preview-left">
            <div className="ds-col-bar" />
            <div className="ds-col-bar" style={{ width: '70%' }} />
            <div className="ds-col-bar" />
          </div>
          <div className="ds-col-preview-right">
            <div className="ds-col-bar" />
            <div className="ds-col-bar" style={{ width: '85%' }} />
            <div className="ds-col-bar" style={{ width: '60%' }} />
            <div className="ds-col-bar" style={{ width: '90%' }} />
          </div>
        </div>
        <span>Two Column</span>
      </button>
    </div>
  );
}

// ── Font Size Stepper ────────────────────────────────────────
function FontSizeStepper({ value, onChange }) {
  return (
    <div className="ds-stepper">
      <button
        className="ds-stepper-btn"
        onClick={() => onChange(Math.max(12, value - 0.5))}
        disabled={value <= 12}
      >−</button>
      <span className="ds-stepper-value">{value}px</span>
      <button
        className="ds-stepper-btn"
        onClick={() => onChange(Math.min(16, value + 0.5))}
        disabled={value >= 16}
      >+</button>
    </div>
  );
}

// ── Main Panel ───────────────────────────────────────────────
export default function DesignSidebar() {
  const { design, updateDesign, setIsDesignPanelOpen, activeTemplate, setActiveTemplate, updateSection, resumeData } = useResumeStudio();
  const activeTone = resumeData.tone || 'professional';

  return (
    <motion.aside
      className="ds-panel"
      initial={{ x: -320, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -320, opacity: 0 }}
      transition={{ type: 'spring', damping: 28, stiffness: 220 }}
    >
      {/* Header */}
      <div className="ds-header">
        <div className="ds-header-title">
          <Palette size={15} />
          <span>Design</span>
        </div>
        <button className="ds-close" onClick={() => setIsDesignPanelOpen(false)}>
          <X size={14} />
        </button>
      </div>

      <div className="ds-body">
        {/* Tone Selector */}
        <PanelSection icon={Mic} label="Writing Tone">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '16px' }}>
            {TONES.map(t => (
              <button
                key={t.id}
                className={`ds-col-btn ${activeTone === t.id ? 'active' : ''}`}
                onClick={() => updateSection('tone', t.id)}
                style={{ padding: '8px', fontSize: '0.8rem' }}
              >
                <span>{t.label}</span>
              </button>
            ))}
          </div>
        </PanelSection>

        {/* Template Selector */}
        <PanelSection icon={Layout} label="Template">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            {TEMPLATES.map(t => (
              <button
                key={t.id}
                className={`ds-col-btn ${activeTemplate === t.id ? 'active' : ''}`}
                onClick={() => setActiveTemplate(t.id)}
                title={t.desc}
              >
                <div className="ds-col-preview ds-col-preview--single" style={{ height: 40, padding: '4px 6px' }}>
                  {t.id === 'modern' ? (
                    <div style={{ display: 'flex', gap: 4, height: '100%' }}>
                      <div style={{ width: '38%', background: 'var(--doc-text-muted)', borderRadius: 2 }} />
                      <div style={{ width: '62%', background: 'rgba(255,255,255,0.2)', borderRadius: 2 }} />
                    </div>
                  ) : t.id === 'executive' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                      <div style={{ height: '40%', background: 'var(--doc-text-muted)', borderRadius: '2px 2px 0 0' }} />
                      <div style={{ height: '60%', background: 'rgba(255,255,255,0.1)', borderRadius: '0 0 2px 2px' }} />
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div className="ds-col-bar" style={{ width: '100%', height: 3 }} />
                      <div className="ds-col-bar" style={{ width: '70%', height: 3 }} />
                      <div className="ds-col-bar" style={{ width: '90%', height: 3 }} />
                    </div>
                  )}
                </div>
                <span style={{ fontSize: '0.7rem' }}>{t.label}</span>
              </button>
            ))}
          </div>
        </PanelSection>

        <div className="ds-divider" />

        {/* Typography */}
        <PanelSection icon={Type} label="Typography">
          <div className="ds-subsection-label">Font Family</div>
          <FontPicker
            value={design.fontFamily || 'Inter'}
            onChange={v => updateDesign({ fontFamily: v })}
          />
          <div className="ds-subsection-label" style={{ marginTop: 14 }}>Base Font Size</div>
          <FontSizeStepper
            value={design.fontSize || 14}
            onChange={v => updateDesign({ fontSize: v })}
          />
        </PanelSection>

        <div className="ds-divider" />

        {/* Accent Color */}
        <PanelSection icon={Palette} label="Accent Color">
          <ColorPicker
            value={design.accentColor || '#6366f1'}
            onChange={v => updateDesign({ accentColor: v })}
          />
        </PanelSection>

        <div className="ds-divider" />

        {/* Density */}
        <PanelSection icon={Sliders} label="Density & Spacing">
          <DensitySlider
            label="Line Height"
            value={design.lineHeight || 1.6}
            min={1.3}
            max={1.9}
            step={0.05}
            onChange={v => updateDesign({ lineHeight: v })}
            format={v => v.toFixed(2)}
          />
          <DensitySlider
            label="Page Margins"
            value={design.margins || 60}
            min={36}
            max={80}
            step={4}
            onChange={v => updateDesign({ margins: v })}
            format={v => `${v}px`}
          />
        </PanelSection>

        <div className="ds-divider" />

        {/* Layout */}
        <PanelSection icon={Layout} label="Column Layout">
          <ColumnToggle
            value={design.columnLayout || 'single'}
            onChange={v => updateDesign({ columnLayout: v })}
          />
        </PanelSection>
      </div>

      {/* Footer reset */}
      <div className="ds-footer">
        <button
          className="ds-reset-btn"
          onClick={() => updateDesign({
            fontFamily: 'Inter',
            fontSize: 14,
            lineHeight: 1.6,
            margins: 60,
            accentColor: '#6366f1',
            columnLayout: 'single',
          })}
        >
          Reset to Defaults
        </button>
      </div>
    </motion.aside>
  );
}
