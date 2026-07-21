import React, { useState } from 'react';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { Download, ArrowRight, UserCheck, Code2, MessageSquare, Target, Eye, Activity, Smile } from 'lucide-react';

const MetricDial = ({ value, label, icon: Icon, color }) => { // eslint-disable-line no-unused-vars
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div className="aii-metric-card">
      <div style={{ position: 'relative', width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="80" height="80" viewBox="0 0 80 80" style={{ transform: "rotate(-90deg)", position: 'absolute', inset: 0 }}>
          <circle cx="40" cy="40" r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="transparent" />
          <motion.circle 
            cx="40" cy="40" r={radius} 
            stroke={color} strokeWidth="6" fill="transparent" strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Icon size={16} color={color} style={{ marginBottom: 2 }} />
          <span style={{ fontSize: '1rem', fontWeight: 700 }}>{value}%</span>
        </div>
      </div>
      <div className="aii-metric-label">{label}</div>
    </div>
  );
};

export default function FeedbackReportStep({ report, chatHistory, evaluations = [], cvTelemetry }) {
  const [activeTab, setActiveTab] = useState('transcript');
  
  // Parse QA pairs from chat history
  const qaPairs = [];
  let currentQ = null;
  
  chatHistory.forEach(msg => {
    if (msg.role === 'recruiter') {
      currentQ = msg.content;
    } else if (msg.role === 'user' && currentQ) {
      qaPairs.push({ q: currentQ, a: msg.content });
      currentQ = null;
    }
  });

  return (
    <motion.div 
      className="aii-report-container"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <div className="aii-report-header">
        <h1 className="aii-report-title">Your Interview Report</h1>
        <p className="aii-report-subtitle">
          A full debrief of your session — confidence, structure, technical depth, and communication, with actionable advice to level up.
        </p>
      </div>

      <div className="aii-metrics-grid">
        <MetricDial value={report?.overall_readiness_score || 0} label="Intention Level" icon={Target} color="#10b981" />
        <MetricDial value={report?.technical_depth_score || 0} label="Domain Knowledge" icon={Code2} color="#6366f1" />
        <MetricDial value={report?.star_method_score || 0} label="Articulation" icon={MessageSquare} color="#f59e0b" />
        <MetricDial value={report?.communication_score || 0} label="Communication" icon={UserCheck} color="#ec4899" />
      </div>

      {cvTelemetry && (
        <div style={{ marginTop: '2rem' }}>
          <h3 style={{ color: '#f8fafc', fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', textAlign: 'center' }}>Physical Presence (Computer Vision)</h3>
          <div className="aii-metrics-grid">
            <MetricDial value={cvTelemetry.eyeContact} label="Eye Contact" icon={Eye} color="#38bdf8" />
            <MetricDial value={cvTelemetry.posture} label="Posture Alignment" icon={Activity} color="#a855f7" />
            <MetricDial value={cvTelemetry.microExpression} label="Micro-Expressions" icon={Smile} color="#f43f5e" />
          </div>
        </div>
      )}

      <div className="aii-transcript-card">
        <div className="aii-transcript-tabs">
          <button 
            className={`aii-transcript-tab ${activeTab === 'transcript' ? 'active' : ''}`}
            onClick={() => setActiveTab('transcript')}
          >
            Transcript Analysis
          </button>
          <button 
            className={`aii-transcript-tab ${activeTab === 'summary' ? 'active' : ''}`}
            onClick={() => setActiveTab('summary')}
          >
            Executive Summary
          </button>
        </div>

        {activeTab === 'transcript' && (
          <div className="aii-transcript-content">
            {qaPairs.length > 0 ? qaPairs.map((pair, idx) => (
              <div key={idx} className="aii-qa-item">
                <div className="aii-q-label">QUESTION {idx + 1}</div>
                <div className="aii-q-text">{pair.q}</div>
                <div className="aii-a-label">YOUR ANSWER</div>
                <div className="aii-a-text">{pair.a}</div>
                
                <div className="aii-feedback-box">
                  <table className="aii-feedback-table">
                    <tbody>
                      <tr>
                        <td>Observation</td>
                        <td>{evaluations[idx]?.feedback || "No specific feedback recorded for this turn."}</td>
                      </tr>
                      <tr>
                        <td>Actionable Advice</td>
                        <td>{evaluations[idx]?.ideal_structure || evaluations[idx]?.actionable_advice || "Focus on delivering a more structured response."}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )) : (
              <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                No Q&A data recorded for this session.
              </div>
            )}
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="aii-summary-content aii-feedback-box">
             <table className="aii-feedback-table">
               <tbody>
                 <tr>
                   <td>Recruiter Summary</td>
                   <td>{report?.recruiter_summary || 'N/A'}</td>
                 </tr>
                 <tr>
                   <td>Key Strengths</td>
                   <td>
                     <ul>
                       {report?.key_strengths?.map((s, i) => <li key={i}>{s}</li>) || <li>N/A</li>}
                     </ul>
                   </td>
                 </tr>
                 <tr>
                   <td>Actionable Advice</td>
                   <td>
                     <ul>
                       {report?.actionable_advice?.map((a, i) => <li key={i}>{a}</li>) || <li>N/A</li>}
                     </ul>
                   </td>
                 </tr>
                 <tr>
                   <td>Strongest Point</td>
                   <td>{report?.strongest_response_highlight || 'N/A'}</td>
                 </tr>
               </tbody>
             </table>
          </div>
        )}
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem', gap: '1rem' }}>
         <button className="aii-upload-btn" style={{ background: 'transparent' }}>
           <Download size={16} /> Download PDF
         </button>
         <button className="aii-start-btn" onClick={() => window.location.reload()}>
           Practice Again <ArrowRight size={18} />
         </button>
      </div>

    </motion.div>
  );
}
