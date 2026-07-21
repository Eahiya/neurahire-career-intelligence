import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Mic, AlertTriangle, X } from 'lucide-react';

export default function PracticePrerequisiteStep({ config, onStart, onClose }) {
  const [checks, setChecks] = useState({
    setup: false,
    browser: false,
    mic: false,
    camera: false,
  });
  
  const [errorMsg, setErrorMsg] = useState("");
  const videoRef = useRef(null);
  
  useEffect(() => {
    let currentStream = null;
    
    // 1. Setup check — the practice module has initialized (real, immediate).
    setChecks(p => ({ ...p, setup: true }));

    // 2. Browser support check — real: does this browser expose media devices?
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      setChecks(p => ({ ...p, browser: true }));

      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then((stream) => {
          currentStream = stream;
          setChecks(p => ({ ...p, mic: true, camera: true }));
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.error("Camera/Mic access denied:", err);
          setErrorMsg("Please grant Camera and Microphone permissions to proceed.");
        });
    } else {
      setErrorMsg("Your browser does not support media devices.");
    }
    
    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const totalChecks = 4;
  const completedChecks = [checks.setup, checks.browser, checks.mic, checks.camera].filter(Boolean).length;
  const isReady = completedChecks === totalChecks;

  return (
    <motion.div 
      className="aii-prereq-container"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
    >
      <div className="aii-prereq-card">
        <div className="aii-prereq-header">
          <h2>Practice Prerequisite</h2>
          <button className="aii-close-btn" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="aii-prereq-body">
          {/* Left Side: Camera Preview & Instructions */}
          <div className="aii-prereq-instructions">
            <h3><span className="aii-accent-bar"></span> Camera Preview & Instructions</h3>
            
            <div className="aii-prereq-img-placeholder" style={{ background: '#111' }}>
              {checks.camera ? (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                  {errorMsg ? (
                    <span style={{ color: '#ef4444', textAlign: 'center', padding: '1rem' }}><AlertTriangle size={24} style={{marginBottom: '0.5rem'}}/><br/>{errorMsg}</span>
                  ) : "Requesting Camera Access..."}
                </div>
              )}
            </div>

            <div className="aii-prereq-steps">
              <div className="aii-prereq-step">
                <div className="aii-step-num">1</div>
                <p>Ensure you are clearly visible in the preview above.</p>
              </div>
              <div className="aii-prereq-step">
                <div className="aii-step-num">2</div>
                <p>Wait for the AI interviewer introduction before answering.</p>
              </div>
              <div className="aii-prereq-step">
                <div className="aii-step-num">3</div>
                <p>Click Start Answer to record and Stop when finished.</p>
              </div>
            </div>
          </div>

          {/* Right Side: Setup Checklist */}
          <div className="aii-prereq-checklist-col">
            <div className="aii-checklist-header">
              <h3><span className="aii-accent-bar"></span> Setup Checklist</h3>
              <span className="aii-checklist-count">{completedChecks}/{totalChecks}</span>
            </div>

            <div className="aii-checklist-items">
              <div className={`aii-check-item ${checks.setup ? 'done' : ''}`}>
                {checks.setup ? <CheckCircle2 size={18} className="icon-done" /> : <div className="icon-pending"></div>}
                <span>Interview setup completed.</span>
              </div>
              <div className={`aii-check-item ${checks.browser ? 'done' : ''}`}>
                {checks.browser ? <CheckCircle2 size={18} className="icon-done" /> : <div className="icon-pending"></div>}
                <span>Your browser is compatible with our system.</span>
              </div>
              <div className={`aii-check-item ${checks.mic ? 'done' : ''}`}>
                {checks.mic ? <CheckCircle2 size={18} className="icon-done" /> : <div className="icon-pending"></div>}
                <span>The microphone is active and ready.</span>
              </div>
              
              <div className={`aii-check-item ${checks.camera ? 'done' : ''}`}>
                {checks.camera ? <CheckCircle2 size={18} className="icon-done" /> : <div className="icon-pending"></div>}
                <span>The camera is active and ready.</span>
              </div>
            </div>
            
            {errorMsg && (
              <div style={{ marginTop: '1rem', color: '#fca5a5', fontSize: '0.85rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                {errorMsg}
              </div>
            )}

            <button 
              className={`aii-start-practice-btn ${isReady ? 'ready' : ''}`}
              disabled={!isReady}
              onClick={onStart}
            >
              START PRACTICE
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
