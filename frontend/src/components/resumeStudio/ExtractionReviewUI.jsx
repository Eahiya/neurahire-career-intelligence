import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, AlertTriangle, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ExtractionReviewUI({ parsedData, onConfirm }) {
  const [data, setData] = useState(parsedData);

  const updateField = (key, val) => {
    setData(prev => ({
      ...prev,
      contact: { ...prev.contact, [key]: val }
    }));
  };

  const renderConfidence = (field) => {
    const conf = data._confidence?.[field] || 'low';
    if (conf === 'high') return <Check size={14} color="#10b981" title="High Confidence" />;
    if (conf === 'medium') return <AlertTriangle size={14} color="#f59e0b" title="Please review" />;
    return <AlertTriangle size={14} color="#ef4444" title="Low confidence - please review" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="v3-setup-card"
      style={{ maxWidth: '600px', width: '100%', maxHeight: '80vh', overflowY: 'auto' }}
    >
      <div className="v3-setup-eyebrow" style={{ background: 'var(--v3-ai-soft)', color: 'var(--v3-ai-violet)', borderColor: 'hsla(262,52%,66%,0.2)' }}>
        <Check size={10} /> Extract Complete
      </div>
      <h1 className="v3-setup-headline" style={{ fontSize: '1.5rem' }}>Review Extracted Data</h1>
      <p className="v3-setup-subline">We've mapped your resume. Please verify the low-confidence fields before continuing.</p>

      <div className="v3-setup-fields" style={{ marginBottom: '24px' }}>
        <div className="v3-field-row">
          <div className="v3-field-group">
            <label className="v3-field-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              Full Name {renderConfidence('name')}
            </label>
            <input
              className="v3-field-input"
              value={data.contact?.name || ''}
              onChange={e => updateField('name', e.target.value)}
              style={{ borderColor: data._confidence?.name !== 'high' ? 'var(--v3-amber)' : 'var(--v3-border)' }}
            />
          </div>
          <div className="v3-field-group">
            <label className="v3-field-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              Email {renderConfidence('email')}
            </label>
            <input
              className="v3-field-input"
              value={data.contact?.email || ''}
              onChange={e => updateField('email', e.target.value)}
              style={{ borderColor: data._confidence?.email !== 'high' ? 'var(--v3-amber)' : 'var(--v3-border)' }}
            />
          </div>
        </div>
        
        <div className="v3-field-group">
          <label className="v3-field-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
            Professional Summary {renderConfidence('summary')}
          </label>
          <textarea
            className="v3-field-input"
            value={data.summary || ''}
            onChange={e => setData(p => ({ ...p, summary: e.target.value }))}
            rows={4}
            style={{ resize: 'vertical', borderColor: data._confidence?.summary !== 'high' ? 'var(--v3-amber)' : 'var(--v3-border)' }}
          />
        </div>
        
        <div className="v3-field-group" style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--v3-border)' }}>
          <label className="v3-field-label">Detected Sections</label>
          <div style={{ display: 'flex', gap: '12px', marginTop: '8px', flexWrap: 'wrap' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--v3-text-muted)' }}>
              <span style={{ color: 'var(--v3-text-hi)', fontWeight: 600 }}>{data.experience?.length || 0}</span> Roles
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--v3-text-muted)' }}>
              <span style={{ color: 'var(--v3-text-hi)', fontWeight: 600 }}>{data.education?.length || 0}</span> Degrees
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--v3-text-muted)' }}>
              <span style={{ color: 'var(--v3-text-hi)', fontWeight: 600 }}>{data.skills?.length || 0}</span> Skills
            </div>
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--v3-amber)', marginTop: '8px' }}>
            You can edit all bullet points and details fully within the Studio.
          </p>
        </div>
      </div>

      <button className="v3-setup-submit" onClick={() => onConfirm(data)}>
        Import to Studio
        <ArrowRight size={16} />
      </button>
    </motion.div>
  );
}
