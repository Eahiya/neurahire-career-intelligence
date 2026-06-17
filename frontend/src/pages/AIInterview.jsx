import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "react-hot-toast";
import { 
  Terminal, Zap, UserCheck, Cpu, Mic, Send, RotateCcw, Shield, 
  Sparkles, CheckCircle, Play, Sliders, Settings, MessageSquare, 
  Award, FileText, Activity, AlertTriangle, AlertCircle, ChevronDown, 
  ChevronUp, ChevronRight, ShieldAlert, CheckSquare, Square, Info, HelpCircle, X, Maximize2, Minimize2, Eye, Award as Ribbon, Volume2, Copy, Share2, Bookmark, Lock, Wifi, Download
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_BASE } from "../config/api";
import HeroAurora from "../components/HeroAurora";
import logo from "../assets/neurahire-logo.png";
import "../styles/aiInterview.css";

// ============================================================
// HELPER COMPONENTS
// ============================================================
const GaugeIcon = ({ percentage, color }) => {
  return (
    <div className="aii-gauge-wrapper">
      <svg height="48" width="64" viewBox="0 0 64 48">
        <path
          d="M 12 40 A 20 20 0 0 1 52 40"
          fill="transparent"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M 12 40 A 20 20 0 0 1 52 40"
          fill="transparent"
          stroke={percentage === 0 ? "rgba(255,255,255,0.08)" : color}
          strokeWidth="6"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - percentage}
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
    </div>
  );
};

const RadialScoreRing = ({ percentage, color, label }) => {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="aii-radial-container">
      <div className="aii-radial-svg-wrapper">
        <svg height="100" width="100" viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="8"
            fill="transparent"
          />
          <motion.circle
            cx="50"
            cy="50"
            r={radius}
            stroke={percentage === 0 ? "rgba(255,255,255,0.05)" : color}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 4px ${color}60)` }}
          />
        </svg>
        <div className="aii-radial-score-text">
          <span>{percentage > 0 ? `${percentage}` : '--'}</span>
          <small>%</small>
        </div>
      </div>
      <span className="aii-radial-label">{label}</span>
    </div>
  );
};

// ============================================================
// DATA: High-fidelity Profiles & Visual Themes (Aesthetic Match)
// ============================================================
const MODES = [
  { 
    id: "faang", 
    title: "FAANG Technical", 
    desc: "Rigorous algorithmic efficiency, system sharding, and latency optimization.", 
    icon: <Terminal size={14} />, 
    color: "#6366f1",
    accentClass: "faang",
    focusSpace: "System Design & Scale"
  },
  { 
    id: "startup", 
    title: "Startup Agile", 
    desc: "Rapid product delivery, growth hacks, multi-hat engineering, and action bias.", 
    icon: <Zap size={14} />, 
    color: "#f59e0b",
    accentClass: "startup",
    focusSpace: "High Velocity Scaling"
  },
  { 
    id: "behavioral", 
    title: "Behavioral Analysis", 
    desc: "EQ assessment, operational leadership, ownership principles, and structural collaboration.", 
    icon: <UserCheck size={14} />, 
    color: "#10b981",
    accentClass: "behavioral",
    focusSpace: "Leadership & Conflict ROI"
  },
  { 
    id: "system", 
    title: "System Architecture", 
    desc: "Distributed networks, partitioning models, and data reliability constraints.", 
    icon: <Cpu size={14} />, 
    color: "#8b5cf6",
    accentClass: "system",
    focusSpace: "Infrastructure Design"
  },
  { 
    id: "dsa", 
    title: "Data Structures & Algorithms", 
    desc: "Hardcore Leetcode-style algorithmic problem solving, Big O time/space complexity analysis.", 
    icon: <Activity size={14} />, 
    color: "#ec4899",
    accentClass: "dsa",
    focusSpace: "Algorithmic Efficiency"
  }
];

const PERSONAS = [
  { 
    id: "sarah", 
    name: "Sarah Chen", 
    title: "Principal Engineering Manager", 
    company: "Google", 
    focus: "Distributed Systems & Scalability", 
    desc: "Pragmatic, values deep memory layout knowledge, cache efficiency, and network scaling.", 
    avatarBg: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    initialFocus: "Evaluating architectural complexity and resource scaling logic."
  },
  { 
    id: "elena", 
    name: "Elena Rostova", 
    title: "VP of Infrastructure & Platform", 
    company: "Meta", 
    focus: "Backend Scale & Systems Design", 
    desc: "Rigorous performance constraints, database partitioning, and low-latency patterns.", 
    avatarBg: "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
    initialFocus: "Probing distributed consistency models under failure modes."
  },
  { 
    id: "razuba", 
    name: "Razuba", 
    title: "Senior Product Designer", 
    company: "Apple", 
    focus: "Agile Operations & Integration", 
    desc: "Focused on high system throughput, API integrity, and quantifiable customer outcomes.", 
    avatarBg: "linear-gradient(135deg, #10b981 0%, #047857 100%)",
    initialFocus: "Investigating trade-offs between clean design and speed to production."
  },
  { 
    id: "david", 
    name: "David Kim", 
    title: "Staff Algorithms Engineer", 
    company: "Quantitative Hedge Fund", 
    focus: "Data Structures & Big O Analysis", 
    desc: "Extremely rigorous. Focuses on optimal time and space complexity, edge cases, and code elegance.", 
    avatarBg: "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
    initialFocus: "Evaluating raw algorithmic problem-solving speed and optimal structural choices."
  }
];

export default function AIInterview({ apiBaseUrl }) {
  const { user } = useAuth();
  
  // States: 'lobby' (Stage 1), 'initializing', 'interviewing' (Stage 2), 'completed' (Stage 3)
  const [simState, setSimState] = useState('lobby');
  const [selectedMode, setSelectedMode] = useState(MODES[0]);
  
  // Calibration Inputs
  const [targetRole, setTargetRole] = useState("Senior Software Engineer");
  const [skillsInput, setSkillsInput] = useState("System Design, Latency Optimization, Database Sharding");
  const [jobDescription, setJobDescription] = useState("");
  const [interviewerPersona, setInterviewerPersona] = useState("sarah");
  const [intensityMode, setIntensityMode] = useState("mock");
  const [calibDifficulty, setCalibDifficulty] = useState("advanced");
  const [factSheet, setFactSheet] = useState("");

  // Onboarding Steps
  const [prepStep, setPrepStep] = useState(1); 

  // Dynamic Session States
  const [chatHistory, setChatHistory] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [recruiterMood, setRecruiterMood] = useState('neutral');
  const [userAnswer, setUserAnswer] = useState("");
  const [sessionTime, setSessionTime] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [typedMessage, setTypedMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [bootLogs, setBootLogs] = useState([]);
  const [expandedExchange, setExpandedExchange] = useState(0);
  const [isEditorExpanded, setIsEditorExpanded] = useState(false);
  const [lastTurnSubmitted, setLastTurnSubmitted] = useState(false);
  const [shortcutWarnings, setShortcutWarnings] = useState(0);
  const [forceEndReason, setForceEndReason] = useState("");
  const [totalFillerWords, setTotalFillerWords] = useState(0);
  
  const chatScrollRef = useRef(null);
  const responseInputRef = useRef(null);
  const bootIntervalRef = useRef(null);
  const latestAiAudioRef = useRef(null);

  // Cleanup boot logs interval on unmount
  useEffect(() => {
    return () => {
      if (bootIntervalRef.current) {
        clearInterval(bootIntervalRef.current);
      }
    };
  }, []);

  const prioritySkills = skillsInput
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  const getAuthHeader = () => {
    try {
      const u = JSON.parse(localStorage.getItem("neura_user"));
      if (u && u.token) {
        return { "Authorization": `Bearer ${u.token}`, "Content-Type": "application/json" };
      }
    } catch (e) {}
    return { "Content-Type": "application/json" };
  };

  // Timer
  useEffect(() => {
    let timer;
    if (simState === 'interviewing') {
      timer = setInterval(() => {
        setSessionTime(prev => prev + 1);
      }, 1000);
    } else if (simState === 'lobby') {
      setSessionTime(0);
    }
    return () => clearInterval(timer);
  }, [simState]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // Handle shortcuts and fullscreen enforcement
  useEffect(() => {
    if (simState !== 'interviewing') return;

    const handleKeyDown = (e) => {
      // Allow F5/Ctrl+R/Cmd+R for emergency reload, but block others
      if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.key === 'r')) {
        return;
      }
      
      // Prevent Ctrl, Alt, Meta combinations and Escape
      if (e.ctrlKey || e.altKey || e.metaKey || e.key === 'Escape') {
        e.preventDefault();
        
        setShortcutWarnings(prev => {
          const newWarnings = prev + 1;
          if (newWarnings > 3) {
            setForceEndReason("The interview was terminated because you ignored multiple warnings and continued using shortcut keys or attempting to leave the secure environment.");
            if (window.currentAudio) window.currentAudio.pause();
            setSimState('completed');
            if (document.fullscreenElement) {
              document.exitFullscreen().catch(()=>{});
            }
          } else {
            toast.error(`Warning ${newWarnings}/3: Shortcut keys are disabled during the interview!`, {
              duration: 4000,
              icon: '⚠️'
            });
          }
          return newWarnings;
        });
      }
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && simState === 'interviewing') {
        setShortcutWarnings(prev => {
          const newWarnings = prev + 1;
          if (newWarnings > 3) {
            setForceEndReason("The interview was terminated because you ignored multiple warnings and repeatedly left the fullscreen secure environment.");
            if (window.currentAudio) window.currentAudio.pause();
            setSimState('completed');
          } else {
            toast.error(`Warning ${newWarnings}/3: You must remain in fullscreen during the interview!`, {
              duration: 4000,
              icon: '⚠️'
            });
          }
          return newWarnings;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [simState]);

  // Real-time STAR Parser Checkpoints
  const checkSTAR = (text) => {
    if (!text) return { s: false, t: false, a: false, r: false };
    const sKeywords = ["situation", "when", "previously", "originally", "background", "role", "project", "scenario", "context", "at my last", "client"];
    const tKeywords = ["task", "responsibility", "assigned", "objective", "required", "goal", "challenge", "duty", "needs", "metrics to achieve"];
    const aKeywords = ["implemented", "created", "designed", "optimized", "built", "engineered", "solved", "refactored", "developed", "executed", "wrote", "migrated"];
    const rKeywords = ["resulting in", "increased", "decreased", "metrics", "percent", "%", "improved", "saved", "impact", "delivered", "outcome", "reduced", "led to"];
    
    const lowerText = text.toLowerCase();
    return {
      s: sKeywords.some(w => lowerText.includes(w)),
      t: tKeywords.some(w => lowerText.includes(w)),
      a: aKeywords.some(w => lowerText.includes(w)),
      r: rKeywords.some(w => lowerText.includes(w))
    };
  };

  const starStatus = checkSTAR(userAnswer);

  // TTS Voice Synthesis using Edge-TTS via backend
  const playVoice = async (text, personaId) => {
    // Stop any currently playing audio
    if (window.currentAudio) {
      window.currentAudio.pause();
      window.currentAudio.currentTime = 0;
    }

    let voiceName = "en-US-JennyNeural"; // default
    if (personaId === "sarah") voiceName = "en-US-AriaNeural";
    else if (personaId === "elena") voiceName = "en-GB-SoniaNeural";
    else if (personaId === "razuba") voiceName = "en-US-ChristopherNeural";

    try {
      const res = await fetch(`${API_BASE}/api/tts`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({ text, voice: voiceName })
      });

      if (!res.ok) throw new Error("TTS streaming failed");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      window.currentAudio = audio;
      audio.play();
      
      // Clean up blob url after playback to prevent memory leaks
      audio.onended = () => URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Voice Error:", err);
    }
  };

  // Recruiter speech typewriter effect
  const typeMessage = (text, onComplete) => {
    setIsTyping(true);
    setTypedMessage("");
    
    // Audio is handled by the SSE listener or caller explicitly
    
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setTypedMessage(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setIsTyping(false);
        setChatHistory(prev => [
          ...prev, 
          { 
            role: "ai", 
            content: text, 
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            audio_full: latestAiAudioRef.current
          }
        ]);
        latestAiAudioRef.current = null; // Reset
        setTypedMessage("");
        if (onComplete) onComplete();
      }
    }, 15); // Slightly slower to match reading speed better
  };

  // Initiate Simulation Session
  const handleStartSimulation = async (mode) => {
    try {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }
    } catch(e) {}

    setSelectedMode(mode);
    setSimState('initializing');
    setBootLogs([]);
    
    const activePersona = PERSONAS.find(p => p.id === interviewerPersona);
    const calibrationLogs = [
      { text: "Core Cognitive Nodes: Initializing evaluator engine sync...", type: "" },
      { text: `Target Role Profile: Establised index parameters for "${targetRole}"...`, type: "" },
      { text: `Active Skills Rubric: Mapping metrics to [${prioritySkills.slice(0, 3).join(", ")}]`, type: "" },
      { text: `Synthetic Recruiter Spawn: Initializing Node ${activePersona?.name}...`, type: "" },
      { text: "Establishing secure streaming pipeline channels...", type: "" },
      { text: "Integration established. Activating dashboard telemetry cockpit...", type: "success" }
    ];

    if (bootIntervalRef.current) {
      clearInterval(bootIntervalRef.current);
    }

    let logIndex = 0;
    bootIntervalRef.current = setInterval(() => {
      if (logIndex < calibrationLogs.length) {
        setBootLogs(prev => [...prev, calibrationLogs[logIndex]]);
        logIndex++;
      } else {
        clearInterval(bootIntervalRef.current);
        bootIntervalRef.current = null;
      }
    }, 200);

    try {
      // Load resume from studio context
      let resumePayload = null;
      try {
        const rawResume = localStorage.getItem('neurahire_studio_v2_data');
        if (rawResume) resumePayload = JSON.parse(rawResume);
      } catch(e) {}

      const res = await fetch(`${API_BASE}/api/interview/init`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({ 
          role: targetRole, 
          skills: prioritySkills,
          mode: mode.id,
          persona: interviewerPersona,
          intensity: intensityMode,
          difficulty: calibDifficulty,
          resume_data: resumePayload,
          job_description: jobDescription
        }),
      });

      if (!res.ok) throw new Error("Failed to initialize session.");
      
      const resData = await res.json();
      const initData = resData.data;
      
      if (initData.recruiter_fact_sheet) {
        setFactSheet(initData.recruiter_fact_sheet);
      }
      
      setRecruiterMood(initData.mood || "neutral");
      setChatHistory([]);
      setEvaluations([]);
      setUserAnswer("");
      setLastTurnSubmitted(false);
      
      setTimeout(() => {
        setSimState('interviewing');
        if (initData.audio_full) {
          latestAiAudioRef.current = initData.audio_full;
          if (window.currentAudio) window.currentAudio.pause();
          const audio = new Audio("data:audio/mpeg;base64," + initData.audio_full);
          window.currentAudio = audio;
          audio.play().catch(e => console.warn("Autoplay blocked", e));
        }
        typeMessage(initData.message);
      }, 1400); 
      
    } catch (err) {
      toast.error(err.message || "Simulation failed. Initializing offline matrix mode.");
      setRecruiterMood("neutral");
      setChatHistory([]);
      setEvaluations([]);
      setUserAnswer("");
      setLastTurnSubmitted(false);
      setTimeout(() => {
        setSimState('interviewing');
        typeMessage(`Hello, welcome. I am your evaluator Elena. Let's start the technical interview for the ${targetRole} position. Can you walk me through a complex architectural project you engineered and details on its performance layout?`);
      }, 1400);
    }
  };

  // Submit Answer Turn
  const submitAnswer = async () => {
    if (!userAnswer.trim()) return;
    
    const submittedAnswer = userAnswer;
    setUserAnswer("");
    
    // Filler Word Analysis (Frontend V1)
    const fillerWords = ["um", "uh", "like", "basically", "literally", "actually"];
    let detectedFillers = 0;
    const lowerAnswer = submittedAnswer.toLowerCase();
    fillerWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'g');
      const matches = lowerAnswer.match(regex);
      if (matches) detectedFillers += matches.length;
    });
    setTotalFillerWords(prev => prev + detectedFillers);

    setChatHistory(prev => [
      ...prev, 
      { 
        role: "user", 
        content: submittedAnswer, 
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      }
    ]);
    setIsTyping(true);
    setLastTurnSubmitted(true);
    
    try {
      const res = await fetch(`${API_BASE}/api/interview/turn`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({ 
          history: chatHistory,
          user_answer: submittedAnswer,
          role: targetRole,
          skills: prioritySkills,
          mode: selectedMode.id,
          persona: interviewerPersona,
          intensity: intensityMode,
          difficulty: calibDifficulty,
          recruiter_fact_sheet: factSheet
        }),
      });

      if (!res.ok) throw new Error("Connection timed out.");
      
      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      
      const mediaSource = new MediaSource();
      const audio = new Audio();
      audio.src = URL.createObjectURL(mediaSource);
      if (window.currentAudio) window.currentAudio.pause();
      window.currentAudio = audio;
      
      let sourceBuffer = null;
      const audioQueue = [];
      let isAppending = false;
      let accumulatedBase64 = "";

      mediaSource.addEventListener('sourceopen', () => {
        try {
          sourceBuffer = mediaSource.addSourceBuffer('audio/mpeg');
          sourceBuffer.addEventListener('updateend', () => {
            isAppending = false;
            if (audioQueue.length > 0) {
              isAppending = true;
              try {
                sourceBuffer.appendBuffer(audioQueue.shift());
              } catch(e) { console.error("MSE Append Error", e); }
            }
          });
        } catch (e) {
          console.error("MSE initialization failed (browser may not support Ogg Opus):", e);
        }
      });
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const events = chunk.split("\n\n");
        for (const event of events) {
          if (event.startsWith("data: ")) {
            const dataStr = event.slice(6);
            if (!dataStr.trim()) continue;
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.type === "text") {
                const turnData = parsed.payload;
                setEvaluations(prev => [...prev, turnData.evaluation]);
                setRecruiterMood(turnData.mood || "neutral");
                typeMessage(turnData.next_message);
              } else if (parsed.type === "audio_chunk") {
                accumulatedBase64 += parsed.data;
                const binaryString = window.atob(parsed.data);
                const len = binaryString.length;
                const bytes = new Uint8Array(len);
                for (let i = 0; i < len; i++) {
                  bytes[i] = binaryString.charCodeAt(i);
                }
                
                if (sourceBuffer && !sourceBuffer.updating && !isAppending) {
                  isAppending = true;
                  try {
                    sourceBuffer.appendBuffer(bytes);
                  } catch(e) { console.error("MSE Append Error", e); }
                } else {
                  audioQueue.push(bytes);
                }
                
                // Add a small delay to align playback with the typing animation
                if (audio.paused) {
                  setTimeout(() => {
                    audio.play().catch(e => console.warn("Autoplay blocked or audio failed", e));
                  }, 300);
                }
              } else if (parsed.type === "done") {
                 latestAiAudioRef.current = accumulatedBase64;
                 // Delay endOfStream slightly to allow queue to clear
                 setTimeout(() => {
                   if (mediaSource.readyState === 'open') {
                     try { mediaSource.endOfStream(); } catch(e){}
                   }
                 }, 1000);
              }
            } catch(e) { console.error("SSE Parse Error", e); }
          }
        }
      }
      
    } catch(err) {
      toast.error("Offline signal: Core parser synthesizing localized metrics.");
      const currentStar = checkSTAR(submittedAnswer);
      const starSum = Object.values(currentStar).filter(Boolean).length;
      const computedConf = 60 + (starSum * 8) + (submittedAnswer.length > 150 ? 8 : 0);
      const computedTech = 55 + (prioritySkills.some(s => submittedAnswer.toLowerCase().includes(s.toLowerCase())) ? 20 : 5);
      
      setEvaluations(prev => [...prev, {
        confidence_score: Math.min(computedConf, 100),
        clarity_score: Math.min(65 + (submittedAnswer.length > 100 ? 15 : 0), 100),
        technical_depth_score: Math.min(computedTech, 100),
        feedback: "Your response covers solid scope. Add more concrete quantitative latency indicators next time."
      }]);
      setRecruiterMood("skeptical");
      typeMessage("I see. Can you expand specifically on your key architectural trade-offs, sizing metrics, and the quantifiable outcome?");
    }
  };

  const [finalReport, setFinalReport] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const handleEndSession = async () => {
    if (window.currentAudio) window.currentAudio.pause();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(()=>{});
    }
    setSimState('completed');
    setIsGeneratingReport(true);
    setFinalReport(null);

    const userTurns = chatHistory.filter(m => m.role === 'user').length;
    if (userTurns === 0) {
      setTimeout(() => {
        setFinalReport({
          overall_readiness_score: 0,
          star_method_score: 0,
          technical_depth_score: 0,
          communication_score: 0,
          ownership_language_score: 0,
          storytelling_quality: 0,
          filler_words_detected: 0,
          recruiter_summary: "The interview was terminated before any candidate responses were recorded. Insufficient data to generate an intelligence report.",
          key_strengths: [],
          critical_blindspots: ["Premature Interview Termination", "Lack of recorded telemetry data"],
          actionable_advice: ["Complete a full mock session (at least 3-5 turns) to receive an accurate behavioral and technical evaluation."],
          strongest_response_highlight: "N/A",
          weakest_response_highlight: "N/A"
        });
        setIsGeneratingReport(false);
      }, 1500);
      return;
    }

    try {
      // PHASE 10: Post-Interview Loop Injection
      const simulatedFlaggedBullet = "Built a scalable API"; 
      localStorage.setItem('neurahire_interview_flag', simulatedFlaggedBullet);

      const res = await fetch(`${API_BASE}/api/interview/report`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({ 
          history: chatHistory,
          role: targetRole,
          mode: selectedMode.id,
          recruiter_fact_sheet: factSheet,
          total_filler_words: totalFillerWords
        }),
      });

      if (res.ok) {
        const resData = await res.json();
        setFinalReport(resData.report);
      }
    } catch (err) {
      console.error("Report generation failed:", err);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleResetWorkspace = () => {
    if (window.currentAudio) window.currentAudio.pause();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(()=>{});
    }
    setSimState('lobby');
    setPrepStep(1);
    setChatHistory([]);
    setEvaluations([]);
    setUserAnswer("");
    setSessionTime(0);
    setLastTurnSubmitted(false);
    setShortcutWarnings(0);
    setForceEndReason("");
    setFinalReport(null);
    setIsGeneratingReport(false);
  };

  // Compile final average metrics
  const calculateMetrics = () => {
    if (evaluations.length === 0) return { confidence: 0, technical: 0, leadership: 0, clarity: 0, problem_solving: 0, total_turns: 0 };
    
    const latest = evaluations[evaluations.length - 1];
    const avgConf = evaluations.reduce((a, b) => a + (b.confidence_score || 0), 0) / evaluations.length;
    const avgClr = evaluations.reduce((a, b) => a + (b.clarity_score || 0), 0) / evaluations.length;
    const avgTech = evaluations.reduce((a, b) => a + (b.technical_depth_score || 0), 0) / evaluations.length;
    
    // Extrapolate Leadership & Problem Solving matching the requirements
    const sCheck = Object.values(starStatus).filter(Boolean).length;
    const leadership = Math.min(50 + (sCheck * 10) + Math.round(avgConf * 0.2), 100);
    const problem_solving = Math.min(45 + (sCheck * 8) + Math.round(avgTech * 0.3), 100);
    
    return {
      confidence: Math.round(avgConf),
      technical: Math.round(avgTech),
      leadership: Math.round(leadership),
      clarity: Math.round(avgClr),
      problem_solving: Math.round(problem_solving),
      total_turns: evaluations.length
    };
  };

  const metrics = calculateMetrics();
  const selectedRecruiter = PERSONAS.find(p => p.id === interviewerPersona) || PERSONAS[0];

  const getMoodLabel = (mood) => {
    const map = {
      neutral: "Interested",
      impressed: "Impressed",
      skeptical: "Skeptical",
      pushing: "Challenging",
      analytical: "Analytical"
    };
    return map[mood] || "Evaluating";
  };

  const getMoodColor = (mood) => {
    const map = {
      neutral: "#3b82f6",     // Indigo-blue
      impressed: "#10b981",   // Emerald
      skeptical: "#f59e0b",   // Amber
      pushing: "#ef4444",     // Red
      analytical: "#8b5cf6"   // Violet
    };
    return map[mood] || "#3b82f6";
  };

  const getRecruiterReaction = () => {
    if (simState === 'analyzing') {
      return "Recruiter is evaluating response...";
    }
    if (isTyping) {
      return "Recruiter is preparing follow-up...";
    }
    if (evaluations.length === 0) {
      return "Recruiter is analyzing...";
    }
    
    // Default active listening contextual feedback
    return "Recruiter is actively listening...";
  };

  const handleVoiceToggle = () => {
    if (isRecording) {
      if (window.recognition) {
        window.recognition.stop();
      }
      setIsRecording(false);
      toast.success("Voice recording stopped");
    } else {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        toast.error("Your browser does not support Speech Recognition. Please use Chrome/Edge.");
        return;
      }
      
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      // Stop recruiter audio if they interrupt by hitting mic
      if (window.currentAudio) {
        window.currentAudio.pause();
      }
      
      // Capture the initial state of the textbox
      let baseText = userAnswer ? userAnswer + " " : "";
      
      recognition.onresult = (event) => {
        let interimText = "";
        let finalText = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalText += event.results[i][0].transcript;
          } else {
            interimText += event.results[i][0].transcript;
          }
        }
        
        if (finalText) {
          baseText += finalText + " ";
        }
        
        setUserAnswer(baseText + interimText);
      };
      
      recognition.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        if (event.error !== 'no-speech') {
          setIsRecording(false);
          toast.error("Microphone error. Check permissions.");
        }
      };
      
      recognition.onend = () => {
        setIsRecording(false);
      };
      
      try {
        recognition.start();
        window.recognition = recognition;
        setIsRecording(true);
        toast("Voice capturing active. Speak now.", { icon: '🎙' });
      } catch (err) {
        setIsRecording(false);
        toast.error("Failed to start microphone.");
      }
    }
  };

  // Generate dynamic premium recruiter insights based on evaluations and STAR parsing
  const getDynamicInsightsList = () => {
    const defaultInsights = [
      {
        id: "insight",
        type: "insight",
        title: "Recruiter Insight",
        text: "Hiring manager is reviewing your structural overview context.",
        icon: <Info size={13} />,
        status: "Active Scan",
        colorClass: "blue"
      },
      {
        id: "strength",
        type: "strength",
        title: "Recruiter Strength",
        text: "Onboarding target role keywords successfully mapped.",
        icon: <Award size={13} />,
        status: "Signal Logged",
        colorClass: "green"
      },
      {
        id: "concern",
        type: "concern",
        title: "Recruiter Concern",
        text: "Awaiting candidate response turn to scan constraints alignment.",
        icon: <ShieldAlert size={13} />,
        status: "Monitoring",
        colorClass: "red"
      },
      {
        id: "recommendation",
        type: "recommendation",
        title: "Recruiter Recommendation",
        text: "Incorporate performance metrics, sizing gains, or cost trade-offs.",
        icon: <Sparkles size={13} />,
        status: "Actionable",
        colorClass: "violet"
      }
    ];

    if (evaluations.length === 0) return defaultInsights;

    const latest = evaluations[evaluations.length - 1];
    const userAnswers = chatHistory.filter(m => m.role === 'user');
    const lastAnswer = userAnswers[userAnswers.length - 1]?.content || "";
    const sCheck = checkSTAR(lastAnswer);

    const list = [];

    // 1. Insight (Blue)
    let insightText = "Dialogue telemetry is stable. Scanning candidate delivery.";
    if (prioritySkills.some(s => lastAnswer.toLowerCase().includes(s.toLowerCase()))) {
      insightText = "Key technical skills from the target profile recognized in answers.";
    }
    list.push({
      id: "insight",
      type: "insight",
      title: "Recruiter Insight",
      text: insightText,
      icon: <Info size={13} />,
      status: "Calibrated",
      colorClass: "blue"
    });

    // 2. Strength (Green)
    let strengthText = "Conversational rhythm is natural with clear structured syntax.";
    if (latest.confidence_score > 80) {
      strengthText = "High delivery confidence and articulate technical focus verified.";
    } else if (latest.technical_depth_score > 75) {
      strengthText = "Excellent terminology depth regarding system bottlenecks.";
    }
    list.push({
      id: "strength",
      type: "strength",
      title: "Recruiter Strength",
      text: strengthText,
      icon: <Award size={13} />,
      status: "High Match",
      colorClass: "green"
    });

    // 3. Concern (Red)
    let concernText = "No severe behavioral or architectural red flags detected.";
    let concernStatus = "Nominal";
    if (!sCheck.r) {
      concernText = "Response lacks a quantified Result block (STAR compliance friction).";
      concernStatus = "Attention";
    } else if (!sCheck.a) {
      concernText = "Action description is brief. Detail exact engineering choices.";
      concernStatus = "Attention";
    } else if (latest.technical_depth_score < 65) {
      concernText = "Lacks detailed infrastructure mapping under high volume conditions.";
      concernStatus = "Weak Signal";
    }
    list.push({
      id: "concern",
      type: "concern",
      title: "Recruiter Concern",
      text: concernText,
      icon: <ShieldAlert size={13} />,
      status: concernStatus,
      colorClass: "red"
    });

    // 4. Recommendation (Violet)
    let recommendationText = "Continue incorporating system sharding layouts or data indexing strategies.";
    if (!sCheck.r) {
      recommendationText = "Quantify initial computational hardware constraints or exact throughput gains.";
    } else if (latest.confidence_score < 75) {
      recommendationText = "Re-align situational metrics. Describe exact scaling tradeoffs.";
    }
    list.push({
      id: "recommendation",
      type: "recommendation",
      title: "Recruiter Recommendation",
      text: recommendationText,
      icon: <Sparkles size={13} />,
      status: "Optimizing",
      colorClass: "violet"
    });

    return list;
  };

  return (
    <div className="aii-wrapper">
      <HeroAurora />
      <div className="aii-workspace-container">

        <AnimatePresence mode="wait">
          
          {/* ============================================================
              STAGE 1: INTERVIEW PREPARATION (Premium Wizard)
              ============================================================ */}
          {simState === 'lobby' ? (
            <motion.div 
              key="lobby"
              className="aii-stage-lobby"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            >
              <div className="aii-lobby-card">
                <div className="aii-lobby-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <img src={logo} alt="NeuraHire Logo" style={{ width: '32px', height: '32px', filter: 'drop-shadow(0 0 10px rgba(99,102,241,0.5))' }} />
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#fff' }}>NeuraHire</span>
                  </div>
                  <h2>Intelligence Simulation Chamber</h2>
                  <p>Calibrate your target simulation space and recruiter assessment nodes.</p>
                </div>

                <div className="aii-wizard-stepper">
                  <span className={prepStep === 1 ? 'active' : ''} onClick={() => setPrepStep(1)}>1. Profile Target</span>
                  <ChevronRight size={12} className="aii-wizard-arrow" />
                  <span className={prepStep === 2 ? 'active' : ''} onClick={() => setPrepStep(2)}>2. Focus Scope</span>
                  <ChevronRight size={12} className="aii-wizard-arrow" />
                  <span className={prepStep === 3 ? 'active' : ''} onClick={() => setPrepStep(3)}>3. Recruiter Selection</span>
                </div>

                <div className="aii-wizard-body">
                  <AnimatePresence mode="wait">
                    
                    {prepStep === 1 && (
                      <motion.div 
                        key="step1" 
                        className="aii-wizard-step"
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                      >
                        <div className="aii-wizard-field">
                          <label>What target role are you calibrating?</label>
                          <input 
                            type="text" 
                            className="aii-wizard-input" 
                            value={targetRole} 
                            onChange={(e) => setTargetRole(e.target.value)} 
                            placeholder="e.g. Senior Software Architect"
                          />
                        </div>
                        <div className="aii-wizard-field">
                          <label>What primary technical competencies should be probed?</label>
                          <input 
                            type="text" 
                            className="aii-wizard-input" 
                            value={skillsInput} 
                            onChange={(e) => setSkillsInput(e.target.value)} 
                            placeholder="e.g. System Design, Database Sharding, Caching"
                          />
                        </div>
                        <div className="aii-wizard-field">
                          <label>Target Job Description (Optional)</label>
                          <textarea 
                            className="aii-wizard-input" 
                            value={jobDescription} 
                            onChange={(e) => setJobDescription(e.target.value)} 
                            placeholder="Paste the target job description here to enforce JD-aware questioning..."
                            rows={3}
                            style={{ resize: 'vertical' }}
                          />
                        </div>
                        <button className="aii-wizard-next-btn" onClick={() => setPrepStep(2)}>
                          Proceed to Focus Scope <ChevronRight size={14} />
                        </button>
                      </motion.div>
                    )}

                    {prepStep === 2 && (
                      <motion.div 
                        key="step2" 
                        className="aii-wizard-step"
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                      >
                        <div className="aii-wizard-field">
                          <label>Choose Simulation Mode</label>
                          <div className="aii-wizard-modes-grid">
                            {MODES.map(m => (
                              <div 
                                key={m.id} 
                                className={`aii-wizard-mode-chip ${selectedMode.id === m.id ? 'active' : ''}`}
                                onClick={() => setSelectedMode(m)}
                              >
                                <div className="aii-wizard-chip-head">
                                  <span className="aii-chip-icon" style={{ color: m.color }}>{m.icon}</span>
                                  <strong>{m.title}</strong>
                                </div>
                                <span>{m.desc}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="aii-wizard-field">
                          <label>Target Cognitive Difficulty</label>
                          <div className="aii-wizard-toggle-row">
                            {['standard', 'advanced', 'extreme'].map(diff => (
                              <button 
                                key={diff} 
                                className={`aii-wizard-toggle-btn ${calibDifficulty === diff ? 'active' : ''}`}
                                onClick={() => setCalibDifficulty(diff)}
                              >
                                {diff.toUpperCase()}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="aii-wizard-footer-nav">
                          <button className="aii-wizard-back-btn" onClick={() => setPrepStep(1)}>Back</button>
                          <button className="aii-wizard-next-btn" onClick={() => setPrepStep(3)}>
                            Proceed to Recruiter <ChevronRight size={14} />
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {prepStep === 3 && (
                      <motion.div 
                        key="step3" 
                        className="aii-wizard-step"
                        initial={{ opacity: 0, x: 8 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -8 }}
                      >
                        <div className="aii-wizard-field">
                          <label>Select Recruiter Intelligence Node</label>
                          <div className="aii-wizard-personas-grid">
                            {PERSONAS.map(p => (
                              <div 
                                key={p.id} 
                                className={`aii-wizard-persona-chip ${interviewerPersona === p.id ? 'active' : ''}`}
                                onClick={() => setInterviewerPersona(p.id)}
                              >
                                <div className="aii-persona-avatar-circle" style={{ background: p.avatarBg }}>
                                  {p.name.charAt(0)}
                                </div>
                                <div className="aii-persona-details">
                                  <div className="aii-persona-name-row">
                                    <strong>{p.name}</strong>
                                    <span className="aii-persona-company">{p.company}</span>
                                  </div>
                                  <span className="aii-persona-title">{p.title}</span>
                                  <p className="aii-persona-desc">{p.desc}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="aii-wizard-footer-nav">
                          <button className="aii-wizard-back-btn" onClick={() => setPrepStep(2)}>Back</button>
                          <button 
                            className="aii-wizard-launch-btn"
                            onClick={() => handleStartSimulation(selectedMode)}
                          >
                            <Play size={14} /> Launch System Simulator
                          </button>
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          ) : simState === 'initializing' ? (
            
            /* BOOT SEQUENCE */
            <motion.div 
              key="initializing"
              className="aii-stage-init"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="aii-init-terminal">
                <div className="aii-terminal-header">
                  <Terminal size={14} className="aii-terminal-icon" />
                  <span>Telemetry Tunnel Connection Protocol</span>
                </div>
                <div className="aii-terminal-logs">
                  {bootLogs.map((log, idx) => {
                    if (!log) return null;
                    return (
                      <div key={idx} className={`aii-terminal-line ${log.type || ""}`}>
                        <span className="aii-term-prompt">&gt;</span> {log.text}
                      </div>
                    );
                  })}
                  <div className="aii-terminal-loader">
                    <div className="aii-dot-flashing"></div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (simState === 'interviewing') ? (
            
            /* ============================================================
                STAGE 2: PREMIUM 3-ZONE COCKPIT LAYOUT
                ============================================================ */
            <motion.div 
              key="interviewing"
              className="aii-stage-active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Main Grid: 3-Zone Architecture */}
              <div className="aii-cockpit-grid">
                
                {/* ZONE 1: RECRUITER COMMAND CARD (Left Panel) */}
                <motion.aside 
                  className="aii-cockpit-sidebar left"
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
                >
                  <div className={`aii-cockpit-card recruiter-card mood-${recruiterMood} ${simState === 'analyzing' || isTyping ? 'state-thinking' : 'state-listening'}`}>
                    <div className="aii-card-glow-layer" style={{ background: `radial-gradient(circle at 50% 0%, ${getMoodColor(recruiterMood)}15 0%, transparent 70%)` }} />
                    
                    <div className="aii-recruiter-header-block">
                      <div className="aii-recruiter-avatar-frame-mockup">
                        <div className="aii-avatar-gradient-core" style={{ background: selectedRecruiter.avatarBg }}>
                          {selectedRecruiter.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div className="aii-avatar-mood-badge-mockup" style={{ background: getMoodColor(recruiterMood) }}>
                          <Sparkles size={10} style={{marginRight: '4px'}} />
                          {getMoodLabel(recruiterMood).toUpperCase()}
                        </div>
                      </div>
                      <h3>{selectedRecruiter.name}</h3>
                      <p className="aii-recruiter-pos">{selectedRecruiter.title}</p>
                      <span className="aii-recruiter-org">{selectedRecruiter.company}</span>
                    </div>

                    <div className="aii-divider" />

                    <div className="aii-recruiter-meta-list">
                      <div className="aii-meta-item-spec">
                        <span>Interview Mode</span>
                        <strong className="blue">{selectedMode.title}</strong>
                      </div>
                      <div className="aii-meta-item-spec">
                        <span>Current Mood</span>
                        <strong style={{ color: getMoodColor(recruiterMood) }}>
                          {getMoodLabel(recruiterMood)}
                        </strong>
                      </div>
                      <div className="aii-meta-item-spec">
                        <span>Focus Target</span>
                        <strong className="purple">{selectedMode.focusSpace}</strong>
                      </div>
                    </div>

                    <div className="aii-divider" />

                    <div className="aii-recruiter-status-box">
                      <label>Recruiter Objective</label>
                      <p>{selectedRecruiter.initialFocus}</p>
                    </div>

                    <div className="aii-recruiter-feedback-box">
                      <label>RECRUITER ASSESSMENT</label>
                      <div className="aii-recruiter-thinking-line">
                        <span className="aii-listening-dot-mockup" style={{ background: getMoodColor(recruiterMood) }} />
                        <p style={{ color: getMoodColor(recruiterMood) }}>{getRecruiterReaction()}</p>
                      </div>
                      <div className="aii-assessment-progress-wrapper">
                        <div className="aii-assessment-progress-bar">
                          <div 
                            className="aii-assessment-progress-fill" 
                            style={{ 
                              width: `${Math.min((evaluations.length + 1) * 20, 100)}%`,
                              background: getMoodColor(recruiterMood) 
                            }} 
                          />
                        </div>
                        <span className="aii-assessment-percent">{Math.min((evaluations.length + 1) * 20, 100)}% completed</span>
                      </div>
                    </div>
                  </div>

                  {/* Need Help Card */}
                  <div 
                    className="aii-need-help-card" 
                    onClick={() => {
                      toast("Guidelines: Be concise, use the STAR method, and quantify impact.", { icon: "💡", duration: 4000 });
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="aii-need-help-icon-wrapper">
                      <FileText size={16} className="aii-need-help-icon" />
                    </div>
                    <div className="aii-need-help-text">
                      <strong>Need help?</strong>
                      <span>View interview guidelines</span>
                    </div>
                  </div>
                </motion.aside>

                {/* ZONE 2: LIVE INTERVIEW STAGE (Centerpiece) */}
                <motion.main 
                  className="aii-cockpit-center"
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  
                  {/* Top Status Card Mockup */}
                  <div className="aii-cockpit-card top-status-card-mockup">
                    <div className="aii-status-left">
                      <span className="aii-live-dot"></span>
                      <span className="aii-header-title">Live Interview</span>
                      <span className="aii-header-timer">
                        <span className="aii-timer-icon">⏱</span> {formatTime(sessionTime)}
                      </span>
                    </div>
                    <div className="aii-status-right">
                      <span className="aii-telemetry-synced">
                        <Wifi size={14} className="aii-wifi-icon" /> Telemetry Synced
                      </span>
                    </div>
                  </div>

                  {/* Recruiter Briefing Card */}
                  <section className="aii-cockpit-card briefing-card-mockup">
                    <div className="aii-briefing-head-mockup">
                      <div className="aii-briefing-badge-mockup">
                        STRATEGIC EVALUATION NODE #{evaluations.length + 1}
                      </div>
                      <button className="aii-live-feed-btn-mockup">
                        <Activity size={12} /> Live Intelligence Feed
                      </button>
                    </div>
                    
                    <div className="aii-briefing-content">
                      <div className="aii-briefing-obs">
                        <strong>Recruiter Observation:</strong>
                        <p>
                          {evaluations.length > 0 
                            ? "Candidate demonstrates active reasoning logic. Processing follow-up target." 
                            : "Evaluating onboarding background specifications. Waiting for opening turn."
                          }
                        </p>
                      </div>

                      <div className="aii-briefing-divider" />

                      <div className="aii-chat-bubble-container">
                        <div className="aii-chat-avatar">
                          <Sparkles size={14} />
                        </div>
                        <div className="aii-chat-content">
                          <div className="aii-chat-header">
                            <strong>AI INTERVIEWER</strong>
                          </div>
                          <div className="aii-chat-text">
                            {isTyping ? (
                              <p className="typing">
                                {typedMessage}
                                <span className="aii-caret">|</span>
                              </p>
                            ) : (
                              <AnimatePresence mode="wait">
                                <motion.p
                                  key={chatHistory.filter(m => m.role === 'ai').length}
                                  initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                                  exit={{ opacity: 0, filter: "blur(4px)" }}
                                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                                >
                                  {chatHistory.filter(m => m.role === 'ai').slice(-1)[0]?.content || "Initiating dialogue feeder link..."}
                                </motion.p>
                              </AnimatePresence>
                            )}
                          </div>
                          <div className="aii-chat-actions">
                            <button><Volume2 size={13} /></button>
                            <button><Copy size={13} /></button>
                            <button><Share2 size={13} /></button>
                            <button><Bookmark size={13} /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* ACTIVE VOICE / STREAMING UI PREP */}
                  <AnimatePresence>
                    {isRecording && (
                      <motion.div 
                        className="aii-voice-streaming-dock"
                        initial={{ opacity: 0, height: 0, marginTop: 0 }}
                        animate={{ opacity: 1, height: "auto", marginTop: 20 }}
                        exit={{ opacity: 0, height: 0, marginTop: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="aii-voice-wave-container">
                          <div className="aii-wave-bar w1"></div>
                          <div className="aii-wave-bar w2"></div>
                          <div className="aii-wave-bar w3"></div>
                          <div className="aii-wave-bar w4"></div>
                          <div className="aii-wave-bar w5"></div>
                          <div className="aii-wave-bar w6"></div>
                          <div className="aii-wave-bar w7"></div>
                        </div>
                        <span className="aii-voice-status">Listening... (Real-time stream active)</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* CANDIDATE RESPONSE WORKSPACE */}
                  <div className="aii-workspace-container-wrapper">
                    <section className="aii-cockpit-card workspace-card-mockup">
                      <div className="aii-workspace-head-mockup">
                        <h4>YOUR RESPONSE</h4>
                      </div>

                      <div className="aii-composer-container-mockup">
                        <textarea 
                          ref={responseInputRef}
                          className="aii-composer-textarea-mockup"
                          value={userAnswer}
                          onChange={(e) => setUserAnswer(e.target.value)}
                          placeholder={
                            isTyping ? "Awaiting dialogue stream..." : 
                            "Type your answer here..."
                          }
                          disabled={isTyping}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              submitAnswer();
                            }
                          }}
                        />
                        <div className="aii-composer-bottom-actions">
                          <button 
                            className={`aii-mic-btn-mockup ${isRecording ? 'active' : ''}`}
                            onClick={handleVoiceToggle}
                            disabled={isTyping}
                          >
                            <Mic size={14} /> Start Voice Input
                          </button>
                          <div className="aii-submit-group-mockup">
                            <span className="aii-enter-hint">Press Enter to send</span>
                            <button 
                              className="aii-send-btn-mockup"
                              onClick={submitAnswer}
                              disabled={!userAnswer.trim() || isTyping}
                            >
                              <Send size={14} /> Send
                            </button>
                          </div>
                        </div>
                      </div>
                    </section>
                    <div className="aii-secure-footer-mockup">
                      <Lock size={12} /> Interview is being recorded and analyzed
                    </div>
                  </div>

                </motion.main>

                {/* ZONE 3: LIVE RECRUITER INTELLIGENCE PANEL (Right Panel) */}
                <motion.aside 
                  className="aii-cockpit-sidebar right"
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                >
                  <button className="aii-end-btn-mockup" onClick={handleEndSession}>
                    End Assessment
                  </button>

                  <div className="aii-cockpit-card intelligence-card-mockup">
                    <h4 className="aii-panel-title-mockup">
                      <Activity size={14} className="aii-panel-icon" /> LIVE RECRUITER INTELLIGENCE
                    </h4>
                    
                    {/* 5 Premium Metrics Cards */}
                    <div className="aii-intel-metrics-list-mockup">
                      
                      <div className="aii-intel-metric-card-mockup">
                        <GaugeIcon percentage={metrics.confidence} color="#10b981" />
                        <div className="aii-metric-details">
                          <div className="aii-metric-header-row">
                            <span>Recruiter Confidence</span>
                            <strong>{metrics.confidence}%</strong>
                          </div>
                          <span className="aii-metric-subtitle">Signal Analysis</span>
                        </div>
                      </div>

                      <div className="aii-intel-metric-card-mockup">
                        <GaugeIcon percentage={metrics.technical} color="#a855f7" />
                        <div className="aii-metric-details">
                          <div className="aii-metric-header-row">
                            <span>Technical Signal Strength</span>
                            <strong>{metrics.technical}%</strong>
                          </div>
                          <span className="aii-metric-subtitle">Signal Analysis</span>
                        </div>
                      </div>

                      <div className="aii-intel-metric-card-mockup">
                        <GaugeIcon percentage={metrics.leadership} color="#eab308" />
                        <div className="aii-metric-details">
                          <div className="aii-metric-header-row">
                            <span>Leadership Presence</span>
                            <strong>{metrics.leadership}%</strong>
                          </div>
                          <span className="aii-metric-subtitle">Signal Analysis</span>
                        </div>
                      </div>

                      <div className="aii-intel-metric-card-mockup">
                        <GaugeIcon percentage={metrics.clarity} color="#3b82f6" />
                        <div className="aii-metric-details">
                          <div className="aii-metric-header-row">
                            <span>Communication Quality</span>
                            <strong>{metrics.clarity}%</strong>
                          </div>
                          <span className="aii-metric-subtitle">Signal Analysis</span>
                        </div>
                      </div>

                      <div className="aii-intel-metric-card-mockup">
                        <GaugeIcon percentage={metrics.problem_solving} color="#8b5cf6" />
                        <div className="aii-metric-details">
                          <div className="aii-metric-header-row">
                            <span>Problem Solving Index</span>
                            <strong>{metrics.problem_solving}%</strong>
                          </div>
                          <span className="aii-metric-subtitle">Signal Analysis</span>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Live Observer Critique Logs */}
                  <div className="aii-cockpit-card observer-logs-card-mockup">
                    <h4 className="aii-panel-title-mockup">
                      <Square size={14} className="aii-panel-icon" /> OBSERVER INTELLIGENCE LOGS
                    </h4>
                    
                    <div className="aii-timeline-container">
                      <AnimatePresence mode="wait">
                        {getDynamicInsightsList().map((item, i, arr) => (
                          <motion.div 
                            key={item.id + (evaluations.length)} 
                            className="aii-timeline-item"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.35, ease: "easeOut", delay: i * 0.08 }}
                          >
                            <div className="aii-timeline-track">
                              <div className={`aii-timeline-dot ${item.colorClass}`}></div>
                              {i !== arr.length - 1 && <div className="aii-timeline-line"></div>}
                            </div>
                            <div className="aii-timeline-content">
                              <div className="aii-timeline-head">
                                <span className={`aii-timeline-title ${item.colorClass}`}>
                                  {item.icon} {item.title}
                                </span>
                                <span className="aii-critique-time-mockup">{formatTime(sessionTime - (i * 12))}</span>
                              </div>
                              <p className="aii-timeline-text">{item.text}</p>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>

                      <div className="aii-report-btn-wrapper">
                        <button className="aii-full-report-btn" onClick={handleEndSession}>
                          <Download size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> View Full Intelligence Report
                        </button>
                      </div>
                    </div>
                  </motion.aside>

              </div>
            </motion.div>
          ) : (
            
            /* ============================================================
                STAGE 3: COMPLETED VIEW (Summary Report Cockpit)
                ============================================================ */
            <motion.div 
              key="completed"
              className="aii-stage-completed premium-glass-stage"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="aii-report-container-premium">
                <div className="aii-report-header-premium">
                  <div className="aii-rh-left">
                    <span className="aii-badge-final neon-glow">Assessment Stream Closed</span>
                    <h2 className="gradient-text">Post-Interview Intelligence Report</h2>
                    {forceEndReason ? (
                      <p style={{ color: "#ef4444", fontWeight: "600", marginTop: "8px" }}>
                        <AlertTriangle size={16} style={{ verticalAlign: "text-bottom", marginRight: "4px" }} />
                        {forceEndReason}
                      </p>
                    ) : (
                      <p>Strategic telemetry analytics of your target role capabilities, alignment scores, and responses.</p>
                    )}
                  </div>
                  <button className="aii-btn-restart glass-btn" onClick={handleResetWorkspace}>
                    <RotateCcw size={14} /> <span>Initialize New Session</span>
                  </button>
                </div>

                {isGeneratingReport ? (
                  <div className="aii-generating-report-overlay">
                    <div className="aii-sparkle-orb pulsating">
                      <Sparkles size={24} className="aii-sparkle-glow" />
                    </div>
                    <h3>Synthesizing Behavioral Intelligence...</h3>
                    <p>Analyzing STAR methods, communication structure, and technical depth across your responses.</p>
                  </div>
                ) : finalReport ? (
                  <>
                    <div className="aii-premium-metrics-grid">
                      <RadialScoreRing percentage={finalReport.overall_readiness_score} color="#10b981" label="Overall Readiness" />
                      <RadialScoreRing percentage={finalReport.technical_depth_score} color="#8b5cf6" label="Technical Depth" />
                      <RadialScoreRing percentage={finalReport.star_method_score} color="#f59e0b" label="STAR Method Quality" />
                      <RadialScoreRing percentage={finalReport.communication_score} color="#3b82f6" label="Communication Clarity" />
                      <RadialScoreRing percentage={finalReport.ownership_language_score || 0} color="#ec4899" label="Ownership Signalling" />
                      <RadialScoreRing percentage={finalReport.storytelling_quality || 0} color="#14b8a6" label="Storytelling Quality" />
                    </div>

                    <div className="aii-premium-intel-summary glass-panel">
                      <h3 className="aii-report-section-heading"><Activity size={18} /> Executive Recruiter Summary</h3>
                      <p>{finalReport.recruiter_summary}</p>
                    </div>

                    <div className="aii-premium-analysis-split">
                      <div className="aii-analysis-col glass-panel strengths-col">
                        <h4 className="aii-col-heading green-text"><Award size={16} /> Verified Strengths</h4>
                        <ul>
                          {finalReport.key_strengths?.map((s, i) => (
                            <li key={i}><CheckCircle size={14} /> {s}</li>
                          ))}
                        </ul>
                        <div className="aii-highlight-box green-highlight" style={{ marginTop: '16px', padding: '12px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', borderLeft: '3px solid #10b981' }}>
                          <strong style={{ fontSize: '13px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '6px' }}><Sparkles size={12}/> Strongest Moment</strong>
                          <p style={{ fontSize: '13px', fontStyle: 'italic', marginTop: '6px', color: 'rgba(255,255,255,0.8)' }}>"{finalReport.strongest_response_highlight || 'N/A'}"</p>
                        </div>
                      </div>
                      
                      <div className="aii-analysis-col glass-panel blindspots-col">
                        <h4 className="aii-col-heading red-text"><ShieldAlert size={16} /> Critical Blindspots</h4>
                        <ul>
                          {finalReport.critical_blindspots?.map((b, i) => (
                            <li key={i}><AlertCircle size={14} /> {b}</li>
                          ))}
                        </ul>
                        <div className="aii-highlight-box red-highlight" style={{ marginTop: '16px', padding: '12px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', borderLeft: '3px solid #ef4444' }}>
                          <strong style={{ fontSize: '13px', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '6px' }}><AlertTriangle size={12}/> Weakest Moment</strong>
                          <p style={{ fontSize: '13px', fontStyle: 'italic', marginTop: '6px', color: 'rgba(255,255,255,0.8)' }}>"{finalReport.weakest_response_highlight || 'N/A'}"</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="aii-premium-filler-intel glass-panel" style={{ marginTop: '24px' }}>
                      <h3 className="aii-report-section-heading"><Activity size={18} /> Telemetry Analysis</h3>
                      <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
                        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f59e0b' }}>
                          {finalReport.filler_words_detected || 0} <span style={{ fontSize: '14px', fontWeight: 'normal', color: 'rgba(255,255,255,0.7)' }}>Filler Words Detected</span>
                        </div>
                        <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)', lineHeight: '1.5' }}>
                          {(finalReport.filler_words_detected || 0) > 5 ? "Your filler word frequency indicates hesitation. Practice pausing silently instead of using fillers to project more confidence." : "Excellent conversational pacing with minimal hesitation markers."}
                        </p>
                      </div>
                    </div>

                    <div className="aii-premium-action-plan glass-panel">
                      <h3 className="aii-report-section-heading"><Zap size={18} /> Strategic Action Plan</h3>
                      <div className="aii-action-items">
                        {finalReport.actionable_advice?.map((adv, i) => (
                          <div key={i} className="aii-action-item">
                            <span className="aii-action-num">{i+1}</span>
                            <p>{adv}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="aii-empty-report glass-panel">
                    <AlertCircle size={32} className="aii-empty-icon" />
                    <p>Failed to generate report.</p>
                  </div>
                )}
                
                {/* Expandable Full Transcript */}
                {finalReport && chatHistory.length > 0 && (
                  <div className="aii-premium-timeline-section">
                    <h3 className="aii-report-transcript-heading gradient-text" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} onClick={() => setIsEditorExpanded(!isEditorExpanded)}>
                      <span>Exchange Telemetry Log</span>
                      {isEditorExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </h3>
                    
                    <AnimatePresence>
                      {isEditorExpanded && (
                        <motion.div 
                          className="aii-premium-timeline"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          style={{ overflow: 'hidden' }}
                        >
                          {evaluations.map((ev, idx) => {
                            const aiIdx = idx * 2;
                            const userIdx = (idx * 2) + 1;
                            const question = chatHistory[aiIdx]?.content || "Evaluation Feeder Query";
                            const answer = chatHistory[userIdx]?.content || "Initial calibration response walkthrough";

                            return (
                              <motion.div 
                                key={idx} 
                                className="aii-timeline-exchange-node"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: idx * 0.15 }}
                              >
                                <div className="aii-timeline-step-indicator">
                                  <div className="aii-step-number">Turn {idx + 1}</div>
                                  <div className="aii-step-line"></div>
                                </div>
                                <div className="aii-timeline-exchange-content glass-panel">
                                  <div className="aii-timeline-bubble ai">
                                    <span className="aii-bubble-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                      <span><Sparkles size={12}/> INTERVIEWER</span>
                                      {chatHistory[aiIdx]?.audio_full && (
                                        <button 
                                          style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontSize: '11px', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                                          onClick={() => {
                                            if (window.currentAudio) window.currentAudio.pause();
                                            const audio = new Audio("data:audio/ogg;base64," + chatHistory[aiIdx].audio_full);
                                            window.currentAudio = audio;
                                            audio.play().catch(e => console.warn(e));
                                          }}
                                        >
                                          ▶ Replay Audio
                                        </button>
                                      )}
                                    </span>
                                    <p>"{question}"</p>
                                  </div>
                                  <div className="aii-timeline-bubble user">
                                    <span className="aii-bubble-label"><UserCheck size={12}/> CANDIDATE</span>
                                    <p>"{answer}"</p>
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
      

    </div>
  );
}
