import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowLeft, Camera, User } from 'lucide-react';
import { useResumeStudio } from '../../../context/ResumeStudioContext';
import { toast } from 'react-hot-toast';

export default function PersonalDetailsWizard() {
  const { advancePhase, resumeData, updateSection } = useResumeStudio();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: resumeData?.contact?.name || '',
    email: resumeData?.contact?.email || '',
    phone: resumeData?.contact?.phone || '',
    location: resumeData?.contact?.location || '',
    role: resumeData?.targetRole || '',
    photo: resumeData?.contact?.photo || '',
  });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => set('photo', reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Please enter your name.');
      return;
    }
    if (!form.email.trim()) {
      toast.error('Please enter your email.');
      return;
    }
    
    // Save to context
    updateSection('contact', prev => ({
      ...prev,
      name: form.name,
      email: form.email,
      phone: form.phone,
      location: form.location,
      photo: form.photo,
    }));
    updateSection('targetRole', form.role);

    advancePhase('template');
  };

  return (
    <div className="v3-setup-shell">
      <div className="ob-ambient-bg"></div>

      <motion.div
        className="ob-card"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20, duration: 0.25 }}
      >
        <div className="ob-step-header">
          <div className="ob-step-indicator">
            <motion.div className="ob-step completed"></motion.div>
            <motion.div className="ob-step active" layoutId="step-active"></motion.div>
            <div className="ob-step"></div>
            <div className="ob-step"></div>
          </div>
          <span className="ob-step-label">Step 2 of 4</span>
        </div>

        <h1 className="ob-card-title">Tell us about yourself</h1>
        <p className="ob-card-subtitle">Let's start with the basics. You can allow our AI to improve this information later.</p>

        <form onSubmit={handleSubmit}>
          {/* Photo Upload Area */}
          <div className="ob-photo-upload" onClick={() => fileInputRef.current?.click()}>
            {form.photo ? (
              <img src={form.photo} alt="Profile" className="ob-photo-preview" />
            ) : (
              <div className="ob-photo-placeholder">
                <User size={32} />
                <div className="ob-photo-badge"><Camera size={12} /></div>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              onChange={handlePhotoUpload} 
            />
          </div>

          <div className="ob-personal-grid">
            <div className="v3-field-group">
              <label className="v3-field-label">Full Name</label>
              <input
                className="v3-field-input"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="Sarah Johnson"
                autoFocus
              />
            </div>
            
            <div className="v3-field-group">
              <label className="v3-field-label">Email Address</label>
              <input
                type="email"
                className="v3-field-input"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="sarah@example.com"
              />
            </div>
            
            <div className="v3-field-group">
              <label className="v3-field-label">Phone Number</label>
              <input
                className="v3-field-input"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </div>
            
            <div className="v3-field-group">
              <label className="v3-field-label">Location</label>
              <input
                className="v3-field-input"
                value={form.location}
                onChange={e => set('location', e.target.value)}
                placeholder="San Francisco"
              />
            </div>
            
            <div className="v3-field-group" style={{ gridColumn: '1 / -1' }}>
              <label className="v3-field-label">Current Role</label>
              <input
                className="v3-field-input"
                value={form.role}
                onChange={e => set('role', e.target.value)}
                placeholder="Senior Software Engineer"
              />
            </div>
          </div>

          <div className="ob-footer space-between">
            <motion.button 
              type="button" 
              className="ob-back-btn" 
              onClick={() => advancePhase('entry')}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft size={16} /> Back
            </motion.button>
            <motion.button 
              type="submit" 
              className="ob-next-btn"
              whileTap={{ scale: 0.95 }}
            >
              Next Step <ArrowRight size={16} />
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
