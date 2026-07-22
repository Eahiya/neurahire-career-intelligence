import React, { useState, useEffect, useRef } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';
import { motion } from 'framer-motion';
import { Mic, StopCircle, LogOut, FileText, Wifi, Activity, Sparkles, Send, Lock, List, Code } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { getInterviewer } from '../../data/interviewers';

export default function InterviewSessionStep({
  config,
  chatHistory,
  evaluations,
  typedMessage,
  isTyping,
  userAnswer,
  setUserAnswer,
  onSubmitAnswer,
  onEndSession,
  sessionTime,
  formatTime,
  isRecording,
  onToggleRecord,
  onTelemetryUpdate
}) {
  const userVideoRef = useRef(null);
  
  // Real Computer Vision Telemetry (MediaPipe)
  const [behavioralStats, setBehavioralStats] = useState({ eyeContact: 92, posture: 88, microExpression: 85 });
  const [showGuidelines, setShowGuidelines] = useState(false);
  const cumulativeStats = useRef({ eyeContact: 0, posture: 0, microExpression: 0, count: 0 });
  const faceLandmarkerRef = useRef(null);
  const animationRef = useRef(null);
  
  useEffect(() => {
    const initializeFaceLandmarker = async () => {
      try {
        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "CPU"
          },
          outputFaceBlendshapes: true,
          runningMode: "VIDEO",
          numFaces: 1
        });
      } catch (e) {
        console.error("FaceLandmarker init failed:", e);
      }
    };
    initializeFaceLandmarker();
    
    return () => {
      if (faceLandmarkerRef.current) faceLandmarkerRef.current.close();
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  // Live Camera Feed & Vision Processing
  useEffect(() => {
    let currentStream = null;
    let lastVideoTime = -1;
    let lastUIUpdateTime = 0;
    
    const predictWebcam = () => {
      if (!userVideoRef.current || !faceLandmarkerRef.current) {
        animationRef.current = requestAnimationFrame(predictWebcam);
        return;
      }
      
      const video = userVideoRef.current;
      if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        try {
          const results = faceLandmarkerRef.current.detectForVideo(video, performance.now());
          if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
            const shapes = results.faceBlendshapes[0].categories;
            // Simple heuristic mapping
            const eyeLookDown = shapes.find(s => s.categoryName === 'eyeLookDownLeft')?.score || 0;
            const eyeLookUp = shapes.find(s => s.categoryName === 'eyeLookUpLeft')?.score || 0;
            const eyeLookIn = shapes.find(s => s.categoryName === 'eyeLookInLeft')?.score || 0;
            const eyeLookOut = shapes.find(s => s.categoryName === 'eyeLookOutLeft')?.score || 0;
            
            // If they are looking too far in any direction, eye contact drops
            const gazePenalty = (eyeLookDown + eyeLookUp + eyeLookIn + eyeLookOut) * 100;
            const computedEye = Math.max(10, Math.min(100, 100 - gazePenalty));
            
            // Smile/frown mapped to micro-expression
            const smile = shapes.find(s => s.categoryName === 'mouthSmileLeft')?.score || 0;
            const computedExp = Math.max(20, Math.min(100, 50 + (smile * 100)));
            
            // Real posture/steadiness proxy from actual face geometry:
            // penalize head tilt (eyes not level) and vertical off-centering.
            let computedPosture = 90;
            const landmarks = results.faceLandmarks && results.faceLandmarks[0];
            if (landmarks && landmarks.length > 263) {
              const leftEye = landmarks[33];   // left eye outer corner
              const rightEye = landmarks[263]; // right eye outer corner
              const nose = landmarks[1];        // nose tip
              if (leftEye && rightEye) {
                const tiltDeg = Math.abs(Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) * 180 / Math.PI);
                const tiltPenalty = Math.min(60, tiltDeg * 3);
                const centerPenalty = nose ? Math.min(30, Math.abs(nose.y - 0.5) * 120) : 0;
                computedPosture = Math.max(20, Math.min(100, 100 - tiltPenalty - centerPenalty));
              }
            }

            const nowTime = performance.now();
            if (nowTime - lastUIUpdateTime > 500) {
              setBehavioralStats({
                eyeContact: Math.round(computedEye),
                posture: Math.round(computedPosture),
                microExpression: Math.round(computedExp)
              });
              lastUIUpdateTime = nowTime;
            }
            
            cumulativeStats.current.eyeContact += computedEye;
            cumulativeStats.current.posture += computedPosture;
            cumulativeStats.current.microExpression += computedExp;
            cumulativeStats.current.count += 1;
            
          } else {
             // Face not detected
             setBehavioralStats({ eyeContact: 0, posture: 0, microExpression: 0 });
          }
        } catch(e) {}
      }
      animationRef.current = requestAnimationFrame(predictWebcam);
    };

    if (config?.video !== false && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          currentStream = stream;
          if (userVideoRef.current) {
            userVideoRef.current.srcObject = stream;
            userVideoRef.current.onloadeddata = () => {
              animationRef.current = requestAnimationFrame(predictWebcam);
            };
          }
        })
        .catch(err => {
          console.error("Camera/Mic access denied in Session Step:", err);
        });
    }
    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [config?.video]);

  // Periodically send running averages up to parent
  useEffect(() => {
    const interval = setInterval(() => {
      if (cumulativeStats.current.count > 0 && onTelemetryUpdate) {
        const count = cumulativeStats.current.count;
        onTelemetryUpdate({
          eyeContact: Math.round(cumulativeStats.current.eyeContact / count),
          posture: Math.round(cumulativeStats.current.posture / count),
          microExpression: Math.round(cumulativeStats.current.microExpression / count),
        });
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [onTelemetryUpdate]);

  const lastRecruiterMessage = chatHistory.filter(m => m.role === 'recruiter').pop()?.content;
  const activeQuestion = (isTyping && typedMessage) ? typedMessage : (lastRecruiterMessage || "Initializing interview sequence...");
  const turnCount = Math.max(1, chatHistory.filter(m => m.role === 'recruiter').length);
  const latestEvaluation = evaluations && evaluations.length > 0 ? evaluations[evaluations.length - 1] : null;

  const handleExit = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(err => console.warn(err));
    }
    onEndSession();
  };

  const LinearProgress = ({ value, label }) => {
    return (
      <div className="aii-linear-metric-card">
        <div className="aii-linear-metric-header">
          <span className="aii-linear-label">{label}</span>
          <span className="aii-linear-value">{value || 0}%</span>
        </div>
        <div className="aii-linear-bar-bg">
          <div 
            className="aii-linear-bar-fill" 
            style={{ width: `${value || 0}%` }}
          ></div>
        </div>
      </div>
    );
  };

  return (
    <motion.div 
      className="aii-intel-dashboard-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="aii-intel-grid">
        
        {/* LEFT COLUMN: Profile & Status */}
        <div className="aii-intel-col aii-col-left">
          <div className="aii-intel-profile-card">
            <div className="aii-profile-header">
              <div className="aii-avatar-ring">
                <img src={getInterviewer(config?.interviewer).avatar} alt={getInterviewer(config?.interviewer).name} />
              </div>
              <div className="aii-profile-header-info">
                <h3>{getInterviewer(config?.interviewer).name}</h3>
                <p>{getInterviewer(config?.interviewer).title}</p>
                <span className="aii-company-badge">AI Interviewer</span>
              </div>
            </div>
            
            <div className="aii-profile-stats">
              <div className="aii-stat-row"><span>Interview Mode</span> <span className="highlight-white">{config?.round || 'Technical'}</span></div>
              <div className="aii-stat-row"><span>Current Mood</span> <span className="highlight-blue">{latestEvaluation?.sentiment || 'Interested'}</span></div>
              <div className="aii-stat-row"><span>Focus Target</span> <span className="highlight-purple">{config?.roleTitle || 'System Design'}</span></div>
            </div>
            
            <div className="aii-objective-panel">
              <h4>RECRUITER OBJECTIVE</h4>
              <p>Evaluating {config?.roleTitle || "role"} competencies through a {config?.round || "technical"} round — depth, structure, and communication.</p>
              <div className="aii-assessment-progress">
                <div className="aii-assessment-header">
                  <span><span className="pulse-dot-blue"></span> Recruiter is analyzing...</span>
                </div>
                <div className="aii-progress-bar"><div className="aii-progress-fill" style={{width: `${Math.min(100, turnCount * 20)}%`}}></div></div>
                <div className="aii-progress-text">{Math.min(100, turnCount * 20)}% completed</div>
              </div>
            </div>
            
            <button
              type="button"
              className="aii-need-help"
              onClick={() => setShowGuidelines(true)}
              style={{ cursor: "pointer", width: "100%", textAlign: "left", font: "inherit", color: "inherit" }}
            >
              <FileText size={16} className="help-icon" />
              <div>
                <strong>Need help?</strong>
                <p>View interview guidelines</p>
              </div>
            </button>
          </div>

          {/* Candidate PiP */}
          <div className="aii-candidate-pip">
             {config?.video !== false ? (
                <>
                  <video ref={userVideoRef} autoPlay playsInline muted />
                  <div className="aii-face-tracking-overlay">
                    <div className="tracking-bracket top-left"></div>
                    <div className="tracking-bracket top-right"></div>
                    <div className="tracking-bracket bottom-left"></div>
                    <div className="tracking-bracket bottom-right"></div>
                    <div className="tracking-crosshair"></div>
                  </div>
                </>
             ) : (
                <div className="pip-placeholder">Camera Off</div>
             )}
             <span className="pip-label">You (Live Feed)</span>
          </div>
        </div>

        {/* CENTER COLUMN: Live Interview Feed */}
        <div className="aii-intel-col aii-col-center">
          <div className="aii-center-header">
            <div className="aii-live-indicator">
              <span className="pulse-dot-green"></span> Live Session 
              <span className="aii-timer-pill">{formatTime(sessionTime)}</span>
            </div>
            <div className="aii-header-actions">
              <div className="aii-telemetry-badge"><Wifi size={14}/> Telemetry Synced</div>
              <button className="aii-end-assessment-btn" onClick={handleExit}>End Assessment</button>
            </div>
          </div>

          <div className="aii-chat-node">
             <div className="aii-recruiter-obs">
               <span className="obs-label">AI OBSERVATION:</span>
               <p>{latestEvaluation?.feedback || "Evaluating background context. Waiting for conversational opening."}</p>
             </div>
             <div className="aii-active-question">
               <div className="aii-ai-avatar"><Sparkles size={16} /></div>
               <div className="aii-ai-content">
                 <strong>AI INTERVIEWER</strong>
                 <p className="typing-text">
                   {isTyping && !typedMessage ? <span className="typing-dots">...</span> : activeQuestion}
                 </p>
               </div>
             </div>
          </div>

          {config?.round === 'coding' ? (
            <div className="aii-monaco-wrapper" style={{ marginTop: '1rem', height: '350px', display: 'flex', flexDirection: 'column', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', overflow: 'hidden', background: '#1e1e1e' }}>
              <div style={{ padding: '0.5rem 1rem', background: 'rgba(0,0,0,0.4)', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Code size={14} /> LIVE CODING CANVAS
              </div>
              <div style={{ flex: 1, position: 'relative' }}>
                <Editor
                  height="100%"
                  defaultLanguage="javascript"
                  theme="vs-dark"
                  value={userAnswer}
                  onChange={(val) => setUserAnswer(val)}
                  options={{ minimap: { enabled: false }, fontSize: 14, padding: { top: 16 } }}
                />
              </div>
              <div className="aii-monaco-controls" style={{ display: 'flex', justifyContent: 'flex-end', padding: '0.75rem', background: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <button className="aii-send-btn" onClick={() => onSubmitAnswer(false)}>
                  <Send size={14}/> Submit Code
                </button>
              </div>
            </div>
          ) : (
            <div className="aii-response-area">
              <h4>YOUR RESPONSE</h4>
              <div className="aii-textarea-wrapper">
                <textarea 
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Type your answer here..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      onSubmitAnswer(false);
                    }
                  }}
                />
                <div className="aii-textarea-controls">
                   <button 
                     className={`aii-voice-btn ${isRecording ? 'recording' : ''}`} 
                     onClick={onToggleRecord}
                   >
                     {isRecording ? <><StopCircle size={14}/> Stop Voice Input</> : <><Mic size={14}/> Start Voice Input</>}
                   </button>
                   <span className="aii-enter-hint">Press Enter to send</span>
                   <button className="aii-send-btn" onClick={() => onSubmitAnswer(false)}>
                     <Send size={14}/> Send
                   </button>
                </div>
              </div>
              <div className="aii-recording-status">
                <Lock size={12}/> Interview is being recorded and analyzed
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Intelligence & Logs */}
        <div className="aii-intel-col aii-col-right">
          
          <div className="aii-intelligence-panel">
            <h4><Activity size={14} className="icon-blue"/> LIVE RECRUITER INTELLIGENCE</h4>
            <div className="aii-dash-metrics-grid">
              <LinearProgress value={latestEvaluation?.confidence_score} label="Recruiter Confidence" />
              <LinearProgress value={behavioralStats.eyeContact} label="Eye Contact Tracker" />
              <LinearProgress value={behavioralStats.posture} label="Posture Alignment" />
              <LinearProgress value={behavioralStats.microExpression} label="Micro-Expression" />
              <LinearProgress value={latestEvaluation?.technical_depth_score} label="Technical Depth" />
              <LinearProgress value={latestEvaluation?.star_method_quality} label="Leadership Presence" />
            </div>
          </div>

          <div className="aii-observer-logs">
            <h4><List size={14} className="icon-blue"/> OBSERVER INTELLIGENCE LOGS</h4>
            <div className="aii-log-timeline">
              <div className="aii-log-item">
                <div className="aii-log-header">
                  <span className="aii-log-title"><span className="pulse-dot-blue"></span> RECRUITER INSIGHT</span>
                  <span className="aii-log-time">{formatTime(sessionTime)}</span>
                </div>
                <p>{latestEvaluation?.feedback || "Hiring manager is reviewing your structural overview context."}</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Interview guidelines modal — opened by the "Need help?" button */}
      {showGuidelines && (
        <div
          onClick={() => setShowGuidelines(false)}
          style={{ position: "fixed", inset: 0, zIndex: 10000, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Interview guidelines"
            style={{ maxWidth: "560px", width: "100%", maxHeight: "80vh", overflowY: "auto", background: "#12131c", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "20px", padding: "1.75rem" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
              <h3 style={{ margin: 0, color: "#f8fafc", fontSize: "1.15rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <FileText size={18} style={{ color: "#818cf8" }} /> Interview guidelines
              </h3>
              <button
                type="button"
                onClick={() => setShowGuidelines(false)}
                aria-label="Close guidelines"
                style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#e2e8f0", width: 32, height: 32, borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", lineHeight: 1 }}
              >
                ✕
              </button>
            </div>

            <ol style={{ margin: 0, paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "0.85rem", color: "#cbd5e1", fontSize: "0.9rem", lineHeight: 1.55 }}>
              <li><strong style={{ color: "#f8fafc" }}>Answering.</strong> Type your response, or use Start Voice Input to dictate it — your speech is transcribed into the response box. Press Enter or Send to submit.</li>
              <li><strong style={{ color: "#f8fafc" }}>The interviewer.</strong> The AI replies in text and voice, and asks follow-ups based on what you actually said — treat it like a real conversation.</li>
              <li><strong style={{ color: "#f8fafc" }}>Live evaluation.</strong> Each answer is scored in the background (confidence, clarity, technical depth). Scores appear in the intelligence panel on the right.</li>
              <li><strong style={{ color: "#f8fafc" }}>Presence tracking.</strong> Your camera feed is analyzed locally in your browser for eye contact, steadiness, and expressions — these feed the physical-presence section of your report.</li>
              <li><strong style={{ color: "#f8fafc" }}>Structure your answers.</strong> Use STAR — Situation, Task, Action, Result — and quantify outcomes wherever you can. Filler words ("um", "like") are counted, so pause instead.</li>
              <li><strong style={{ color: "#f8fafc" }}>Finishing.</strong> Click End Assessment anytime — your full intelligence report is generated from the complete transcript.</li>
            </ol>
          </div>
        </div>
      )}
    </motion.div>
  );
}
