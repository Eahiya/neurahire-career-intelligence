import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";

import { API_BASE } from "../config/api";
import { authFetch, getFreshAccessToken } from "../utils/apiClient";

import RoleSelectionStep from "../components/aiInterview/RoleSelectionStep";
import ConfigurationStep from "../components/aiInterview/ConfigurationStep";
import PracticePrerequisiteStep from "../components/aiInterview/PracticePrerequisiteStep";
import InterviewSessionStep from "../components/aiInterview/InterviewSessionStep";
import FeedbackReportStep from "../components/aiInterview/FeedbackReportStep";
import StepRail from "../components/aiInterview/StepRail";
import "../styles/aiInterviewRedesign.css";
import "../styles/aiInterviewStudio.css"; // unified design layer — keep last

export default function AIInterview() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Workflow Steps: 1 (Role), 2 (Config), 3 (Prereq), 4 (Session), 5 (Report)
  const [currentStep, setCurrentStep] = useState(1);

  // Configuration State
  const [selectedRole, setSelectedRole] = useState(null);
  const [interviewConfig, setInterviewConfig] = useState(null);

  useEffect(() => {
    const role = searchParams.get("role");
    if (role && !selectedRole) {
      const jd = searchParams.get("jd") || "";
      const company = searchParams.get("company") || "";
      const title = company ? `${role} at ${company}` : role;
      setSelectedRole({ id: "opportunity", title, jdContext: jd || undefined });
      setCurrentStep(2);
      setSearchParams({}, { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  
  // Session State
  const [chatHistory, setChatHistory] = useState([]);
  const [evaluations, setEvaluations] = useState([]); // eslint-disable-line no-unused-vars
  const [recruiterFactSheet, setRecruiterFactSheet] = useState("");
  const [userAnswer, setUserAnswer] = useState("");
  const [sessionTime, setSessionTime] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [typedMessage, setTypedMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [totalFillerWords, setTotalFillerWords] = useState(0);
  const [finalReport, setFinalReport] = useState(null);
  const [reportError, setReportError] = useState(null);
  const [cvTelemetry, setCvTelemetry] = useState(null);

  const wsRef = useRef(null);
  const recognitionRef = useRef(null);
  
  const audioQueueRef = useRef([]);
  const isPlayingAudioRef = useRef(false);

  const playNextAudio = () => {
    if (audioQueueRef.current.length === 0) {
      isPlayingAudioRef.current = false;
      return;
    }
    isPlayingAudioRef.current = true;
    const arr = audioQueueRef.current.shift();
    const blob = new Blob([arr], { type: "audio/mp3" });
    const url = URL.createObjectURL(blob);
    if (!window.currentAudio) window.currentAudio = new Audio();
    window.currentAudio.src = url;
    window.currentAudio.onended = playNextAudio;
    window.currentAudio.onerror = playNextAudio;
    window.currentAudio.play().catch(e => {
        console.warn("Audio play failed:", e);
        playNextAudio();
    });
  };

  const queueAudioChunk = (arr) => {
    audioQueueRef.current.push(arr);
    if (!isPlayingAudioRef.current) {
        playNextAudio();
    }
  };

  const stopAIAudio = () => {
    if (window.currentAudio) {
      window.currentAudio.pause();
      window.currentAudio.currentTime = 0;
    }
    audioQueueRef.current = [];
    isPlayingAudioRef.current = false;
  };

  // Timer and Speech Recognition Init
  useEffect(() => {
    let timer;
    if (currentStep === 4) {
      timer = setInterval(() => setSessionTime(prev => prev + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [currentStep]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        }
      }
      if (final) {
        setUserAnswer(prev => {
          const base = prev.trim();
          return base ? base + " " + final.trim() : final.trim();
        });
      }
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getAuthHeader = () => {
    try {
      const u = JSON.parse(localStorage.getItem("neura_user"));
      if (u && u.token) {
        return { "Authorization": `Bearer ${u.token}`, "Content-Type": "application/json" };
      }
    } catch (e) { // eslint-disable-line no-unused-vars
      console.warn("Failed to get auth user");
    }
    return { "Content-Type": "application/json" };
  };

  // ── Step Transitions ──
  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setCurrentStep(2);
  };

  const handleConfigComplete = (config) => {
    setInterviewConfig(config);
    setCurrentStep(3);
  };

  const handleStartPractice = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.warn("Fullscreen request failed", err);
    }
    
    // Unlock Audio on user gesture to bypass Autoplay Policies
    if (!window.currentAudio) window.currentAudio = new Audio();
    window.currentAudio.src = "data:audio/mp3;base64,//OwgAAAAAAAAAAAAAAAwAAAAAAAAAAA"; // silent
    window.currentAudio.play().catch(()=>{});

    setCurrentStep(4);
    
    // Initialize interview via backend
    initSession();
  };

  const initSession = async () => {
    setIsTyping(true);
    setTypedMessage("Analyzing candidate profile...");
    
    try {
      // The socket can't retry on 401, so make sure the token is fresh first.
      const accessToken = await getFreshAccessToken();
      if (!accessToken) {
        setIsTyping(false);
        setTypedMessage("");
        toast.error("Your session has expired. Please log in again.");
        window.location.href = "/login";
        return;
      }

      const wsUrl = API_BASE.replace('http', 'ws') + '/api/interview/live';
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      
      let pendingMessage = "";
      
      ws.onopen = () => {
        ws.send(JSON.stringify({
          type: "init",
          token: accessToken,
          payload: {
            role: selectedRole.title,
            jd_context: selectedRole.jdContext || null,
            skills: [],
            mode: interviewConfig.intensity || "technical",
            persona: interviewConfig.interviewer,
            round: interviewConfig.round || "technical",
            resume_data: interviewConfig.resumeContext || null
          }
        }));
      };
      
      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "init_response") {
            const initData = data.payload;
            setRecruiterFactSheet(initData.recruiter_fact_sheet);
            pendingMessage = initData.message || "Welcome to the interview. Let's begin.";
          } else if (data.type === "audio_chunk") {
            const binaryString = window.atob(data.data);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
            queueAudioChunk(bytes);
          } else if (data.type === "done") {
            typeMessage(pendingMessage);
          } else if (data.type === "error") {
            setIsTyping(false);
            setTypedMessage("");
            toast.error(data.message || "The interviewer couldn't start the session. Please try again.");
          }
        } catch(e) { console.error("WS Parse Error", e); }
      };

      ws.onerror = (e) => {
        console.error("WS Error:", e);
        setIsTyping(false);
        setTypedMessage("");
        toast.error("Couldn't connect to the interviewer. Please check your connection and try again.");
      };

    } catch (err) {
      console.error(err);
      setIsTyping(false);
      toast.error("Couldn't start the interview. Please try again.");
    }
  };

  const handleToggleRecord = () => {
    if (!recognitionRef.current) {
      toast.error("Speech recognition not supported in this browser.");
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      // Barge-in: stop AI audio so mic doesn't pick up speaker feedback
      stopAIAudio();
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: "interrupt" }));
      }
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
        toast.error("Microphone in use or permission denied.");
        setIsRecording(false);
      }
    }
  };

  const typeMessage = (fullText) => {
    setIsTyping(false);
    setChatHistory(prev => [...prev, { role: "recruiter", content: fullText, timestamp: new Date().toLocaleTimeString() }]);
    setTypedMessage("");
  };

  const submitAnswer = async () => {
    if (!userAnswer.trim()) return;

    // Stop any AI audio still playing before submitting the next turn
    stopAIAudio();
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "interrupt" }));
    }

    if (recognitionRef.current && isRecording) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
    
    const submittedAnswer = userAnswer;
    setUserAnswer("");
    setIsRecording(false);
    
    const fillerWords = ["um", "uh", "like", "basically", "literally", "actually"];
    let detectedFillers = 0;
    const lowerAnswer = submittedAnswer.toLowerCase();
    fillerWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'g');
      const matches = lowerAnswer.match(regex);
      if (matches) detectedFillers += matches.length;
    });
    setTotalFillerWords(prev => prev + detectedFillers);

    const currentHistory = [...chatHistory, { role: "user", content: submittedAnswer }];
    setChatHistory(currentHistory);
    setIsTyping(true);
    
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      let pendingMessage = "";
      
      wsRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "evaluation_update") {
            setEvaluations(prev => [...prev, data.payload]);
          } else if (data.type === "text_chunk") {
            pendingMessage += data.data;
            setTypedMessage(pendingMessage);
          } else if (data.type === "audio_chunk") {
            const binaryString = window.atob(data.data);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
            queueAudioChunk(bytes);
          } else if (data.type === "done") {
            setChatHistory(prev => [...prev, { role: "recruiter", content: pendingMessage, timestamp: new Date().toLocaleTimeString() }]);
            setTypedMessage("");
            setIsTyping(false);
          } else if (data.type === "error") {
            setIsTyping(false);
            setTypedMessage("");
            toast.error(data.message || "The interviewer couldn't respond. Please try again.");
          }
        } catch(e) { console.error("WS Parse Error", e); }
      };

      wsRef.current.send(JSON.stringify({
        type: "turn",
        payload: {
          history: currentHistory,
          user_answer: submittedAnswer,
          role: selectedRole.title,
          jd_context: selectedRole.jdContext || null,
          skills: [],
          mode: interviewConfig.intensity || "technical",
          persona: interviewConfig.interviewer,
          round: interviewConfig.round || "technical",
          recruiter_fact_sheet: recruiterFactSheet
        }
      }));
    } else {
      // No fabricated evaluation/reply: the connection is down, so say so honestly.
      setIsTyping(false);
      toast.error("Connection to the interviewer was lost. Please end the session and start again to reconnect.");
    }
  };

  const handleEndSession = async () => {
    if (window.currentAudio) window.currentAudio.pause();
    if (wsRef.current) wsRef.current.close();
    setCurrentStep(5);

    const userTurns = chatHistory.filter(m => m.role === 'user').length;
    if (userTurns === 0) {
      setTimeout(() => {
        setFinalReport({
          overall_readiness_score: 0, star_method_score: 0, technical_depth_score: 0, communication_score: 0,
          recruiter_summary: "Interview terminated before any candidate responses were recorded.",
        });
      }, 1000);
      return;
    }

    try {
      const res = await authFetch(`${API_BASE}/api/interview/report`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({
          history: chatHistory,
          role: selectedRole.title,
          mode: "technical",
          recruiter_fact_sheet: "",
          total_filler_words: totalFillerWords,
          cv_telemetry: cvTelemetry
        }),
      });

      if (res.ok) {
        const resData = await res.json();
        setFinalReport(resData.report);
        setReportError(null);
      } else {
        // Honest error — no fabricated report is shown.
        let detail = "Couldn't generate your interview report. Please try again.";
        try { const err = await res.json(); if (err.detail) detail = err.detail; } catch (e) { /* ignore */ }
        setReportError(detail);
        toast.error(detail);
      }
    } catch (err) { // eslint-disable-line no-unused-vars
      setReportError("Couldn't generate your interview report (network error). Please try again.");
      toast.error("Failed to generate complete report.");
    }
  };

  return (
    <div className="aii-app-container">
      <Toaster position="bottom-right" toastOptions={{ style: { background: '#1e1e24', color: '#fff', border: '1px solid #333' } }} />

      {/* Persistent progress rail across the flow (hidden during the immersive live session) */}
      {currentStep !== 4 && <StepRail current={currentStep} />}

      {currentStep === 1 && (
        <RoleSelectionStep onSelectRole={handleSelectRole} />
      )}
      
      {currentStep === 2 && (
        <ConfigurationStep 
          selectedRole={selectedRole} 
          onBack={() => setCurrentStep(1)}
          onStart={handleConfigComplete}
        />
      )}
      
      {currentStep === 3 && (
        <PracticePrerequisiteStep 
          config={interviewConfig}
          onStart={handleStartPractice}
          onClose={() => setCurrentStep(2)}
        />
      )}
      
      {currentStep === 4 && (
        <InterviewSessionStep 
          config={{...interviewConfig, roleTitle: selectedRole?.title}}
          chatHistory={chatHistory}
          evaluations={evaluations}
          typedMessage={typedMessage}
          isTyping={isTyping}
          userAnswer={userAnswer}
          setUserAnswer={setUserAnswer}
          onSubmitAnswer={submitAnswer}
          onEndSession={handleEndSession}
          sessionTime={sessionTime}
          formatTime={formatTime}
          isRecording={isRecording}
          onToggleRecord={handleToggleRecord}
          onTelemetryUpdate={setCvTelemetry}
        />
      )}
      
      {currentStep === 5 && (
        reportError && !finalReport ? (
          <div style={{ maxWidth: "560px", margin: "6rem auto", textAlign: "center", padding: "2.5rem", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "20px", color: "#fff" }}>
            <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "0.75rem" }}>Report unavailable</h2>
            <p style={{ color: "#fca5a5", lineHeight: 1.6, marginBottom: "1.5rem" }}>{reportError}</p>
            <button
              onClick={handleEndSession}
              style={{ background: "linear-gradient(135deg, #6366f1, #a855f7)", border: "none", color: "#fff", padding: "0.7rem 1.5rem", borderRadius: "9999px", fontWeight: 700, cursor: "pointer" }}
            >
              Try again
            </button>
          </div>
        ) : (
          <FeedbackReportStep
            report={finalReport}
            chatHistory={chatHistory}
            evaluations={evaluations}
            cvTelemetry={cvTelemetry}
          />
        )
      )}
    </div>
  );
}
