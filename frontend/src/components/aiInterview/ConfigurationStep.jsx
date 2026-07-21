import React, { useState } from 'react';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { FileUp, Mic, Video, Settings, Play, ArrowLeft, ShieldAlert, Loader } from 'lucide-react';
import { useResume } from '../../context/ResumeContext';
import { toast } from 'react-hot-toast';
import { API_BASE } from '../../config/api';

const ROUNDS = [
  { id: 'warmup', label: 'Warm Up', sub: 'NON TECHNICAL' },
  { id: 'role', label: 'Role Related', sub: 'TECHNICAL' },
  { id: 'behavioral', label: 'Behavioral', sub: 'EQ' },
  { id: 'coding', label: 'Coding Canvas', sub: 'DSA' }
];

const INTENSITIES = [
  { id: 'technical', label: 'Standard', sub: 'Professional' },
  { id: 'faang', label: 'FAANG', sub: 'Rigorous' },
  { id: 'stress', label: 'Stress Test', sub: 'Aggressive' }
];

const DURATIONS = [
  { id: '5m', label: '5 mins' },
  { id: '15m', label: '15 mins' },
  { id: '30m', label: '30 mins' }
];

const INTERVIEWERS = [
  { id: 'payal', name: 'Payal', accent: 'IN English', personality: 'Warm & encouraging', avatar: 'https://i.pravatar.cc/150?u=payal' },
  { id: 'emma', name: 'Emma', accent: 'UK English', personality: 'Precise & formal', avatar: 'https://i.pravatar.cc/150?u=emma' },
  { id: 'john', name: 'John', accent: 'US English', personality: 'Direct & fast-paced', avatar: 'https://i.pravatar.cc/150?u=john' },
  { id: 'kapil', name: 'Kapil', accent: 'IN English', personality: 'Analytical & probing', avatar: 'https://i.pravatar.cc/150?u=kapil' }
];

export default function ConfigurationStep({ selectedRole, onBack, onStart }) {
  const [selectedRound, setSelectedRound] = useState('role');
  const [selectedDuration, setSelectedDuration] = useState('15m');
  const [selectedInterviewer, setSelectedInterviewer] = useState('kapil');
  const [selectedIntensity, setSelectedIntensity] = useState('technical');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  
  const { resumeData, setResumeData } = useResume();
  const [injectResume, setInjectResume] = useState(!!resumeData);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${API_BASE}/api/internal/intelligence/studio/import-resume`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to upload resume.");
      
      const data = await res.json();
      setResumeData(data);
      setInjectResume(true);
      toast.success("Resume processed and ready for injection!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to parse resume.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleStart = () => {
    onStart({
      round: selectedRound,
      duration: selectedDuration,
      interviewer: selectedInterviewer,
      intensity: selectedIntensity,
      audio: audioEnabled,
      video: videoEnabled,
      resumeContext: injectResume ? resumeData : null
    });
  };

  return (
    <motion.div 
      className="aii-config-container"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
    >
      <button className="aii-back-btn" onClick={onBack}>
        <ArrowLeft size={16} /> Back to Roles
      </button>

      <div className="aii-config-card">
        <h2 className="aii-config-title">Interview Details</h2>

        {/* Selected Role (Read-only) */}
        <div className="aii-config-group">
          <div className="aii-config-readonly">{selectedRole.title}</div>
        </div>

        {/* Resume Injection */}
        <div className="aii-config-group aii-flex-between" style={{ alignItems: 'center' }}>
          <div>
            <label className="aii-config-label">Resume Context Injection <span className="optional">(Optional)</span></label>
            <p className="aii-config-help">{resumeData ? "Active resume found in Studio." : "No active resume loaded."}</p>
          </div>
          <div className="aii-settings-toggles" style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {!resumeData && (
              <label className="aii-upload-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                <input type="file" style={{ display: 'none' }} accept=".pdf" onChange={handleFileUpload} disabled={isUploading} />
                {isUploading ? <Loader className="spin" size={14} /> : <FileUp size={14} />} 
                {isUploading ? "Parsing..." : "Upload Resume"}
              </label>
            )}
            
            <label className={`aii-toggle-label ${!resumeData ? 'disabled' : ''}`}>
              <input 
                type="checkbox" 
                checked={injectResume} 
                onChange={e => setInjectResume(e.target.checked)} 
                disabled={!resumeData}
              />
              <span className="aii-checkbox-custom"><FileUp size={14} /></span>
              Inject
            </label>
          </div>
        </div>

        {/* Select Round */}
        <div className="aii-config-group">
          <label className="aii-config-label">Select Round <span className="required">*</span></label>
          <div className="aii-pill-group">
            {ROUNDS.map(r => (
              <button 
                key={r.id} 
                className={`aii-pill ${selectedRound === r.id ? 'active' : ''}`}
                onClick={() => setSelectedRound(r.id)}
              >
                <div className="aii-pill-label">{r.label}</div>
                <div className="aii-pill-sub">{r.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Interview Duration */}
        <div className="aii-config-group">
          <label className="aii-config-label">Interview Duration <span className="required">*</span></label>
          <div className="aii-pill-group sm">
            {DURATIONS.map(d => (
              <button 
                key={d.id} 
                className={`aii-pill sm ${selectedDuration === d.id ? 'active' : ''}`}
                onClick={() => setSelectedDuration(d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interview Intensity (Stress Mode) */}
        <div className="aii-config-group">
          <label className="aii-config-label">Interview Intensity (Persona) <span className="required">*</span></label>
          <div className="aii-pill-group">
            {INTENSITIES.map(i => (
              <button 
                key={i.id} 
                className={`aii-pill ${selectedIntensity === i.id ? 'active' : ''} ${i.id === 'stress' ? 'stress-mode' : ''}`}
                onClick={() => setSelectedIntensity(i.id)}
              >
                <div className="aii-pill-label">
                  {i.id === 'stress' && <ShieldAlert size={12} style={{marginRight: 4, display: 'inline'}}/>}
                  {i.label}
                </div>
                <div className="aii-pill-sub">{i.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Select Interviewer */}
        <div className="aii-config-group">
          <label className="aii-config-label">Select Your Interviewer <span className="required">*</span></label>
          <div className="aii-interviewer-group">
            {INTERVIEWERS.map(i => (
              <button 
                key={i.id} 
                className={`aii-interviewer-btn ${selectedInterviewer === i.id ? 'active' : ''}`}
                onClick={() => setSelectedInterviewer(i.id)}
              >
                <img src={i.avatar} alt={i.name} className="aii-avatar" />
                <div className="aii-interviewer-info">
                  <span className="aii-name">{i.name}</span>
                  <span className="aii-accent">{i.accent}</span>
                  <span className="aii-persona-trait">{i.personality}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Practice Settings */}
        <div className="aii-config-group">
          <label className="aii-config-label">Practice Settings <span className="required">*</span></label>
          <div className="aii-settings-toggles">
            <label className="aii-toggle-label">
              <input type="checkbox" checked={audioEnabled} onChange={e => setAudioEnabled(e.target.checked)} />
              <span className="aii-checkbox-custom"><Mic size={14} /></span>
              Audio
            </label>
            <label className="aii-toggle-label">
              <input type="checkbox" checked={videoEnabled} onChange={e => setVideoEnabled(e.target.checked)} />
              <span className="aii-checkbox-custom"><Video size={14} /></span>
              Video
            </label>
          </div>
        </div>

        {/* Start Button */}
        <div className="aii-config-actions">
          <button className="aii-start-btn" onClick={handleStart}>
            <Play size={18} fill="currentColor" /> Start Interview
          </button>
        </div>

      </div>
    </motion.div>
  );
}
