import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, MapPin, DollarSign, ChevronDown, CheckCircle2, AlertTriangle, Lightbulb, BookmarkPlus, Check, Loader2, MessageSquare, ArrowRight, ExternalLink, Mic, FileText } from 'lucide-react';
import { fetchOpportunityIntelligenceStream, safeExtractArray, askCareerIntelligenceStream } from '../../services/careerIntelligenceAiService';

export default function OpportunityCard({ opportunity, intelligence, isSaved, onSave }) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [aiState, setAiState] = useState({
    status: 'idle', // idle, loading, complete, error
    error: null,
    rawStream: "",
    data: null,
    isDelayed: false
  });

  const [chatState, setChatState] = useState({
    input: '',
    status: 'idle', // idle, streaming, complete, error
    answerStream: '',
    lastQuestion: ''
  });

  const handleAsk = (questionOverride) => {
    const query = questionOverride || chatState.input;
    if (!query.trim() || chatState.status === 'streaming') return;
    
    setChatState({ input: '', status: 'streaming', answerStream: '', lastQuestion: query });
    
    askCareerIntelligenceStream(
      opportunity, 
      query,
      intelligence.composedMatchScore,
      (chunk) => {
        setChatState(prev => ({ ...prev, answerStream: chunk }));
      },
      (finalData) => {
        setChatState(prev => ({ ...prev, status: 'complete', answerStream: finalData }));
      },
      (err) => {
        setChatState(prev => ({ ...prev, status: 'error', answerStream: 'Could not fetch response.' }));
      }
    );
  };

  const handleExpand = () => {
    const isNowExpanded = !expanded;
    setExpanded(isNowExpanded);
    
    if (isNowExpanded && aiState.status !== 'complete') {
      setAiState(prev => ({ ...prev, status: 'loading', error: null, isDelayed: false }));
      
      // Fallback timeout in case of massive delay
      const timeoutId = setTimeout(() => {
        setAiState(prev => prev.status === 'loading' ? { ...prev, isDelayed: true } : prev);
      }, 15000);

      fetchOpportunityIntelligenceStream(
        opportunity,
        (rawStream) => {
          // Attempt partial parsing on each chunk
          setAiState(prev => {
            let partialData = prev.data || {};
            try {
              // Try to parse full block if possible
              const obj = JSON.parse(rawStream);
              partialData = { ...partialData, ...obj };
            } catch(e) {
              // Fallback partial parse for recruiter reasoning
              partialData.recruiter_reasoning = safeExtractArray(rawStream, "recruiter_reasoning");
              partialData.missing_skills = safeExtractArray(rawStream, "missing_skills");
            }
            return { ...prev, rawStream, data: partialData, isDelayed: false };
          });
        },
        (resultData) => {
          clearTimeout(timeoutId);
          setAiState({ status: 'complete', error: null, rawStream: "", data: resultData, isDelayed: false });
        },
        (error) => {
          clearTimeout(timeoutId);
          setAiState(prev => ({ ...prev, status: 'error', error, isDelayed: false }));
        }
      );
    }
  };

  // Format the real salary from the backend (a number). No fake fallback:
  // if the listing didn't disclose pay, we say so rather than inventing a range.
  const rawSalary = Number(opportunity.salary) || 0;
  const salary = rawSalary > 0 ? `$${Math.round(rawSalary / 1000)}k` : null;
  const location = opportunity.location || "Remote";
  const applyUrl = opportunity.apply_url || opportunity.job_url || "";
  const scoreColor = intelligence.composedMatchScore > 80 ? "#34d399" : intelligence.composedMatchScore > 65 ? "#fbbf24" : "#f87171";

  return (
    <motion.article
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      style={{
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "16px",
        overflow: "hidden",
        backdropFilter: "blur(12px)",
        transition: "all 0.3s ease",
        boxShadow: "0 10px 30px -15px rgba(0,0,0,0.3)",
        position: "relative"
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-4px)";
        e.currentTarget.style.borderColor = "rgba(99, 102, 241, 0.3)";
        e.currentTarget.style.boxShadow = "0 15px 35px -10px rgba(99, 102, 241, 0.15)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
        e.currentTarget.style.boxShadow = "0 10px 30px -15px rgba(0,0,0,0.3)";
      }}
    >
      {/* Absolute Match Score Ring in Corner */}
      <div style={{
        position: "absolute",
        top: "-15%",
        right: "-10%",
        width: "120px",
        height: "120px",
        borderRadius: "50%",
        background: `radial-gradient(circle, ${scoreColor}15 0%, transparent 70%)`,
        pointerEvents: "none"
      }} />

      {/* --- COMPACT PRIMARY VIEW --- */}
      <div 
        style={{ padding: "1.25rem", cursor: "pointer" }}
        onClick={handleExpand}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.75rem", marginBottom: "0.75rem" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ fontSize: "1.05rem", fontWeight: "700", color: "#f8fafc", margin: "0 0 0.4rem 0", lineHeight: 1.3, overflowWrap: "break-word", wordBreak: "break-word" }}>
              {opportunity.title}
            </h3>
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.35rem 0.9rem", color: "#94a3b8", fontSize: "0.8rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#818cf8", fontWeight: "600" }}>
                <Briefcase size={14} />
                <span>{opportunity.company}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                <MapPin size={12} /> {location}
              </div>
              {salary ? (
                <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#fff" }}>
                  <DollarSign size={12} /> {salary}
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: "0.3rem", color: "#64748b", fontStyle: "italic" }}>
                  <DollarSign size={12} /> Undisclosed
                </div>
              )}
            </div>
          </div>
          
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexShrink: 0 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
              <span style={{ fontSize: "1.1rem", fontWeight: "800", color: scoreColor, lineHeight: 1.1 }}>{intelligence.composedMatchScore}%</span>
              <span style={{ fontSize: "0.62rem", color: "#71717a", textTransform: "uppercase", fontWeight: "600" }}>Match</span>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onSave(opportunity); }}
              disabled={isSaved}
              style={{
                background: isSaved ? "rgba(52, 211, 153, 0.1)" : "rgba(255,255,255,0.05)",
                border: isSaved ? "1px solid rgba(52, 211, 153, 0.3)" : "none",
                color: isSaved ? "#34d399" : "#fff",
                width: "32px",
                height: "32px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: isSaved ? "default" : "pointer",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => { if (!isSaved) e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
              onMouseLeave={(e) => { if (!isSaved) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
            >
              {isSaved ? <Check size={16} /> : <BookmarkPlus size={16} />}
            </button>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.6rem", marginTop: "1rem" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.75rem", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#a1a1aa", padding: "0.2rem 0.5rem", borderRadius: "6px" }}>
              {opportunity.type}
            </span>
            <span style={{ fontSize: "0.75rem", background: "rgba(99, 102, 241, 0.1)", border: "1px solid rgba(99, 102, 241, 0.2)", color: "#818cf8", padding: "0.2rem 0.5rem", borderRadius: "6px" }}>
              Recruiter Interest: {intelligence.recruiterInterest}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                const params = new URLSearchParams({ role: opportunity.title, company: opportunity.company });
                if (opportunity.job_description) params.set("jd", opportunity.job_description);
                navigate(`/ai-interview?${params.toString()}`);
              }}
              title="Practice interview for this role"
              style={{
                display: "flex", alignItems: "center", gap: "0.3rem",
                background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.25)",
                color: "#34d399", fontSize: "0.75rem", fontWeight: "600",
                padding: "0.35rem 0.7rem", borderRadius: "9999px",
                cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s"
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16, 185, 129, 0.2)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16, 185, 129, 0.1)"; }}
            >
              <Mic size={12} /> Interview
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!isSaved) onSave(opportunity);
                navigate("/pipeline");
              }}
              title="Tailor your resume in Pipeline"
              style={{
                display: "flex", alignItems: "center", gap: "0.3rem",
                background: "rgba(251, 191, 36, 0.1)", border: "1px solid rgba(251, 191, 36, 0.25)",
                color: "#fbbf24", fontSize: "0.75rem", fontWeight: "600",
                padding: "0.35rem 0.7rem", borderRadius: "9999px",
                cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s"
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(251, 191, 36, 0.2)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(251, 191, 36, 0.1)"; }}
            >
              <FileText size={12} /> Tailor
            </button>
            {applyUrl && (
              <a
                href={applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                style={{
                  display: "flex", alignItems: "center", gap: "0.35rem",
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "#fff", fontSize: "0.78rem", fontWeight: "700",
                  padding: "0.4rem 0.9rem", borderRadius: "9999px",
                  textDecoration: "none", whiteSpace: "nowrap",
                  boxShadow: "0 4px 14px -4px rgba(99,102,241,0.5)"
                }}
              >
                Apply <ExternalLink size={13} />
              </a>
            )}
            <div style={{ color: "#71717a", display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.8rem", transition: "transform 0.3s", transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}>
              <ChevronDown size={16} />
            </div>
          </div>
        </div>
      </div>

      {/* --- LAYERED DISCLOSURE (EXPANDABLE DETAILS) --- */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: "hidden", borderTop: "1px solid rgba(255,255,255,0.06)" }}
          >
            <div style={{ padding: "1.25rem", background: "rgba(0,0,0,0.2)" }}>
              {aiState.status === 'idle' || aiState.status === 'loading' ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: aiState.isDelayed ? "#fbbf24" : "#818cf8", fontSize: "0.85rem", fontWeight: "600" }}>
                    <Loader2 size={16} className="animate-spin" style={{ animation: "spin 2s linear infinite" }} />
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                    <span>{aiState.isDelayed ? "Taking longer than usual... OpenRouter is thinking." : "Analyzing recruiter alignment..."}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                    <div>
                       <div style={{ height: "16px", background: "rgba(255,255,255,0.03)", borderRadius: "4px", width: "30%", marginBottom: "0.8rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }} />
                       <div style={{ height: "12px", background: "rgba(255,255,255,0.02)", borderRadius: "4px", width: "90%", marginBottom: "0.5rem" }} />
                       <div style={{ height: "12px", background: "rgba(255,255,255,0.02)", borderRadius: "4px", width: "70%", marginBottom: "0.5rem" }} />
                       <div style={{ height: "12px", background: "rgba(255,255,255,0.02)", borderRadius: "4px", width: "85%" }} />
                    </div>
                    <div>
                       <div style={{ height: "16px", background: "rgba(255,255,255,0.03)", borderRadius: "4px", width: "40%", marginBottom: "0.8rem", animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }} />
                       <div style={{ display: "flex", gap: "0.5rem" }}>
                         <div style={{ height: "24px", background: "rgba(255,255,255,0.02)", borderRadius: "6px", width: "60px" }} />
                         <div style={{ height: "24px", background: "rgba(255,255,255,0.02)", borderRadius: "6px", width: "80px" }} />
                       </div>
                    </div>
                  </div>
                  <style>{`@keyframes pulse { 50% { opacity: .5; } }`}</style>
                </div>
              ) : aiState.status === 'error' ? (
                <div style={{ padding: "1rem", background: "rgba(239, 68, 68, 0.05)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#fca5a5", fontSize: "0.85rem", fontWeight: "600", marginBottom: "0.5rem" }}>
                    <AlertTriangle size={16} /> AI insights temporarily unavailable.
                  </div>
                  <button 
                    onClick={handleExpand}
                    style={{ background: "rgba(255,255,255,0.1)", border: "none", color: "#fff", padding: "0.4rem 0.8rem", borderRadius: "6px", fontSize: "0.75rem", cursor: "pointer" }}
                  >
                    Retry Analysis
                  </button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
                    {/* Recruiter POV Streamed */}
                    <div>
                      <h4 style={{ color: "#f8fafc", fontSize: "0.8rem", fontWeight: "600", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                        <Lightbulb size={14} color="#fbbf24" /> AI Recruiter Reasoning
                        {aiState.data?.recruiter_confidence && (
                          <span style={{ marginLeft: "auto", fontSize: "0.65rem", padding: "0.2rem 0.5rem", background: "rgba(255,255,255,0.05)", borderRadius: "12px", color: "#e2e8f0", border: "1px solid rgba(255,255,255,0.1)" }}>
                            Confidence: <span style={{ color: aiState.data.recruiter_confidence === 'High' ? '#34d399' : aiState.data.recruiter_confidence === 'Moderate' ? '#fbbf24' : '#f87171', fontWeight: "700" }}>{aiState.data.recruiter_confidence}</span>
                          </span>
                        )}
                      </h4>
                      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {(aiState.data?.recruiter_reasoning || []).map((point, idx) => (
                          <li key={idx} style={{ color: "#cbd5e1", fontSize: "0.8rem", lineHeight: "1.5", display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
                            <span style={{ color: "#818cf8", marginTop: "2px" }}>•</span> 
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      {/* Readiness Panel */}
                      <div style={{ background: "rgba(255,255,255,0.02)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.04)" }}>
                        <h4 style={{ color: "#f8fafc", fontSize: "0.8rem", fontWeight: "600", marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          <CheckCircle2 size={14} color="#818cf8" /> Readiness Analysis
                        </h4>
                        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                          <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
                            {aiState.data?.readiness_score || 0}%
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                            <div style={{ fontSize: "0.75rem", color: "#fca5a5", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                              <AlertTriangle size={12} /> <span style={{ fontWeight: "600" }}>Blocker:</span> {aiState.data?.biggest_blocker || 'N/A'}
                            </div>
                            <div style={{ fontSize: "0.75rem", color: "#6ee7b7", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                              <Check size={12} /> <span style={{ fontWeight: "600" }}>Action:</span> {aiState.data?.fastest_improvement || 'N/A'}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Missing Skills Warning */}
                      <div>
                        <h4 style={{ color: "#f8fafc", fontSize: "0.8rem", fontWeight: "600", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                          {aiState.data?.missing_skills && aiState.data.missing_skills.length > 0 ? (
                            <><AlertTriangle size={14} color="#f87171" /> Skill Gaps</>
                          ) : (
                            <><CheckCircle2 size={14} color="#34d399" /> Perfect Match</>
                          )}
                        </h4>
                        {aiState.data?.missing_skills && aiState.data.missing_skills.length > 0 ? (
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                            {aiState.data.missing_skills.map((skill, idx) => (
                              <span key={idx} style={{ fontSize: "0.75rem", background: "rgba(248, 113, 113, 0.1)", color: "#fca5a5", border: "1px solid rgba(248, 113, 113, 0.2)", padding: "0.2rem 0.6rem", borderRadius: "6px" }}>
                                {skill}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p style={{ color: "#94a3b8", fontSize: "0.8rem", margin: 0 }}>No major skill gaps detected. You are highly competitive for this role.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Conversational AI Panel */}
                  <div style={{ marginTop: "0.5rem", paddingTop: "1rem", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem", color: "#94a3b8" }}>
                      <MessageSquare size={14} />
                      <span style={{ fontSize: "0.8rem", fontWeight: "600" }}>Ask the AI Strategist</span>
                    </div>

                    {chatState.status !== 'idle' && (
                      <div style={{ background: "rgba(255,255,255,0.03)", padding: "1rem", borderRadius: "8px", marginBottom: "1rem", border: "1px solid rgba(99, 102, 241, 0.2)" }}>
                        <div style={{ fontSize: "0.75rem", color: "#818cf8", marginBottom: "0.5rem", fontWeight: "600" }}>
                          {chatState.lastQuestion}
                        </div>
                        <div style={{ fontSize: "0.85rem", color: "#e2e8f0", lineHeight: "1.5" }}>
                          {chatState.answerStream}
                          {chatState.status === 'streaming' && <span style={{ display: "inline-block", width: "4px", height: "12px", background: "#818cf8", marginLeft: "4px", animation: "blink 1s infinite" }} />}
                        </div>
                      </div>
                    )}

                    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem", flexWrap: "wrap" }}>
                      {["Why is my score low?", "Am I ready?", "How to transition?"].map(q => (
                        <button 
                          key={q}
                          onClick={() => handleAsk(q)}
                          disabled={chatState.status === 'streaming'}
                          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#cbd5e1", padding: "0.3rem 0.75rem", borderRadius: "12px", fontSize: "0.75rem", cursor: "pointer", transition: "all 0.2s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.1)"}
                          onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.05)"}
                        >
                          {q}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <input 
                        type="text"
                        value={chatState.input}
                        onChange={(e) => setChatState(p => ({ ...p, input: e.target.value }))}
                        onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                        placeholder="Ask about your fit for this role..."
                        style={{ flex: 1, background: "rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.1)", padding: "0.6rem 1rem", borderRadius: "8px", color: "#fff", fontSize: "0.85rem", outline: "none" }}
                      />
                      <button 
                        onClick={() => handleAsk()}
                        disabled={chatState.status === 'streaming' || !chatState.input.trim()}
                        style={{ background: "#4f46e5", border: "none", color: "#fff", padding: "0 1rem", borderRadius: "8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", opacity: chatState.status === 'streaming' || !chatState.input.trim() ? 0.5 : 1 }}
                      >
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes pulse { 50% { opacity: .5; } }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
    </motion.article>
  );
}
