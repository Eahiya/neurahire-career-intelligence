import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster, toast } from "react-hot-toast";
import { 
  Terminal, Zap, UserCheck, Cpu, Mic, Send, RotateCcw, Shield, 
  Sparkles, CheckCircle, Play, Sliders, Settings, MessageSquare, 
  Award, FileText, Activity, AlertTriangle, AlertCircle, ChevronDown, 
  ChevronUp, ChevronRight, ShieldAlert, CheckSquare, Square, Info, HelpCircle, X, Maximize2, Minimize2, Eye, Award as Ribbon
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { API_BASE } from "../config/api";
import HeroAurora from "../components/HeroAurora";
import "../styles/aiInterview.css";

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
    id: "marcus", 
    name: "Marcus Thorne", 
    title: "Director of Product Engineering", 
    company: "Stripe", 
    focus: "Agile Operations & Integration", 
    desc: "Focused on high system throughput, API integrity, and quantifiable customer outcomes.", 
    avatarBg: "linear-gradient(135deg, #10b981 0%, #047857 100%)",
    initialFocus: "Investigating trade-offs between clean design and speed to production."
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
  const [interviewerPersona, setInterviewerPersona] = useState("sarah");
  const [intensityMode, setIntensityMode] = useState("mock");
  const [calibDifficulty, setCalibDifficulty] = useState("advanced");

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
  
  const chatScrollRef = useRef(null);
  const responseInputRef = useRef(null);
  const bootIntervalRef = useRef(null);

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

  // Recruiter speech typewriter effect
  const typeMessage = (text, onComplete) => {
    setIsTyping(true);
    setTypedMessage("");
    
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
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
          }
        ]);
        setTypedMessage("");
        if (onComplete) onComplete();
      }
    }, 8);
  };

  // Initiate Simulation Session
  const handleStartSimulation = async (mode) => {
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
      const res = await fetch(`${API_BASE}/api/interview/init`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify({ 
          role: targetRole, 
          skills: prioritySkills,
          mode: mode.id,
          persona: interviewerPersona,
          intensity: intensityMode,
          difficulty: calibDifficulty
        }),
      });

      if (!res.ok) throw new Error("Failed to initialize session.");
      
      const resData = await res.json();
      const initData = resData.data;
      
      setRecruiterMood(initData.mood || "neutral");
      setChatHistory([]);
      setEvaluations([]);
      setUserAnswer("");
      setLastTurnSubmitted(false);
      
      setTimeout(() => {
        setSimState('interviewing');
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
          difficulty: calibDifficulty
        }),
      });

      if (!res.ok) throw new Error("Connection timed out.");
      
      const resData = await res.json();
      const turnData = resData.data;
      
      setEvaluations(prev => [...prev, turnData.evaluation]);
      setRecruiterMood(turnData.mood || "neutral");
      typeMessage(turnData.next_message);
      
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

  const handleEndSession = () => {
    setSimState('completed');
  };

  const handleResetWorkspace = () => {
    setSimState('lobby');
    setPrepStep(1);
    setChatHistory([]);
    setEvaluations([]);
    setUserAnswer("");
    setSessionTime(0);
    setLastTurnSubmitted(false);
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
      setIsRecording(false);
      toast.success("Voice streaming paused");
    } else {
      setIsRecording(true);
      toast("Voice capturing active", { icon: '🎙' });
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
                  <div className="aii-sparkle-orb">
                    <Sparkles size={20} className="aii-sparkle-glow" />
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
              {/* Header Navigation */}
              <header className="aii-cockpit-header">
                <div className="aii-header-left">
                  <span className="aii-header-logo">NEURAHIRE</span>
                  <span className="aii-header-divider" />
                  <span className="aii-header-tag">{targetRole} Simulator</span>
                </div>
                
                <div className="aii-header-center">
                  <span className="aii-timer-pill">
                    <span className="aii-timer-dot" /> Elapsed: {formatTime(sessionTime)}
                  </span>
                </div>

                <div className="aii-header-right">
                  <button className="aii-end-btn" onClick={handleEndSession}>
                    End Assessment Session
                  </button>
                </div>
              </header>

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
                      <div className="aii-recruiter-avatar-frame">
                        <div className="aii-avatar-ring aii-ring-1" style={{ borderColor: `${getMoodColor(recruiterMood)}25` }} />
                        <div className="aii-avatar-ring aii-ring-2" style={{ borderColor: `${getMoodColor(recruiterMood)}15` }} />
                        <div className="aii-avatar-ring aii-ring-3" style={{ borderColor: `${getMoodColor(recruiterMood)}08` }} />
                        <div className="aii-avatar-gradient-core" style={{ background: selectedRecruiter.avatarBg }}>
                          {selectedRecruiter.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div className="aii-avatar-pulse-glow" style={{ borderColor: getMoodColor(recruiterMood) }} />
                        <div className="aii-avatar-mood-badge" style={{ background: getMoodColor(recruiterMood), boxShadow: `0 4px 12px ${getMoodColor(recruiterMood)}40` }}>
                          <span className="aii-avatar-mood-dot" />
                          {getMoodLabel(recruiterMood)}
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
                      <label>Recruiter Assessment</label>
                      <div className="aii-recruiter-thinking-line">
                        {isTyping || simState === 'analyzing' ? (
                          <div className="aii-thinking-pulse-group">
                            <span className="aii-thinking-dot" style={{ background: getMoodColor(recruiterMood) }} />
                            <span className="aii-thinking-dot delay-1" style={{ background: getMoodColor(recruiterMood) }} />
                            <span className="aii-thinking-dot delay-2" style={{ background: getMoodColor(recruiterMood) }} />
                          </div>
                        ) : (
                          <span className="aii-listening-dot" style={{ background: getMoodColor(recruiterMood) }} />
                        )}
                        <p style={{ color: getMoodColor(recruiterMood) }}>{getRecruiterReaction()}</p>
                      </div>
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
                  
                  {/* Recruiter Briefing Card */}
                  <section className="aii-cockpit-card briefing-card">
                    <div className="aii-briefing-head">
                      <div className="aii-briefing-badge">
                        <Ribbon size={12} /> Strategic Evaluation Node #{evaluations.length + 1}
                      </div>
                      <span className="aii-briefing-status">
                        {isTyping ? "Streaming Data..." : "Telemetry Synced"}
                      </span>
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

                      <div className="aii-briefing-question">
                        <strong>Follow-Up Investigation:</strong>
                        <div className="aii-question-display">
                          {isTyping ? (
                            <p className="typing">
                              {typedMessage}
                              <span className="aii-caret">|</span>
                            </p>
                          ) : (
                            <AnimatePresence mode="wait">
                              <motion.p
                                key={chatHistory.filter(m => m.role === 'ai').length}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeOut" }}
                              >
                                {chatHistory.filter(m => m.role === 'ai').slice(-1)[0]?.content || "Initiating dialogue feeder link..."}
                              </motion.p>
                            </AnimatePresence>
                          )}
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* CANDIDATE RESPONSE WORKSPACE */}
                  <section className="aii-cockpit-card workspace-card">
                    <div className="aii-workspace-head">
                      <h4>Candidate Response Workspace</h4>
                      <div className="aii-workspace-actions">
                        <button 
                          className="aii-expand-editor-btn"
                          onClick={() => setIsEditorExpanded(!isEditorExpanded)}
                          title="Toggle Expanded Editor"
                        >
                          {isEditorExpanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                          <span>{isEditorExpanded ? "Collapse Editor" : "Expand Editor"}</span>
                        </button>
                      </div>
                    </div>

                    <div className="aii-composer-area">
                      <textarea 
                        ref={responseInputRef}
                        className={`aii-composer-textarea ${isEditorExpanded ? 'expanded' : ''}`}
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        placeholder={
                          isTyping ? "Awaiting dialogue stream..." : 
                          "Formulate your architectural walkthrough or strategy here..."
                        }
                        disabled={isTyping}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            submitAnswer();
                          }
                        }}
                      />
                    </div>

                    {/* STAR Checklist & Counters */}
                    <div className="aii-workspace-telemetry">
                      <div className="aii-star-indicator-grid">
                        <span className="aii-star-label">STAR HELPER</span>
                        <div className="aii-star-check-group">
                          <span className={`aii-star-check ${starStatus.s ? 'active' : ''}`}>
                            {starStatus.s ? <CheckSquare size={12} /> : <Square size={12} />} S
                          </span>
                          <span className={`aii-star-check ${starStatus.t ? 'active' : ''}`}>
                            {starStatus.t ? <CheckSquare size={12} /> : <Square size={12} />} T
                          </span>
                          <span className={`aii-star-check ${starStatus.a ? 'active' : ''}`}>
                            {starStatus.a ? <CheckSquare size={12} /> : <Square size={12} />} A
                          </span>
                          <span className={`aii-star-check ${starStatus.r ? 'active' : ''}`}>
                            {starStatus.r ? <CheckSquare size={12} /> : <Square size={12} />} R
                          </span>
                        </div>
                      </div>

                      <div className="aii-char-counter">
                        <span>{userAnswer.length} characters</span>
                      </div>
                    </div>

                    {/* Quality Hints & Submission Footer */}
                    <div className="aii-workspace-footer">
                      <div className="aii-quality-hint">
                        <Info size={12} className="blue" />
                        <span>
                          {userAnswer.length === 0 ? "Include exact latency sizing or core data constraints." :
                           !starStatus.r ? "Pro Tip: Quantify your results or metric gains (STAR compliance)." :
                           "Response quality metrics are optimal. Ready to submit."}
                        </span>
                      </div>

                      <div className="aii-composer-triggers">
                        <button 
                          className={`aii-mic-trigger ${isRecording ? 'active' : ''}`}
                          onClick={handleVoiceToggle}
                          disabled={isTyping}
                          title="Toggle Voice Capture Input"
                        >
                          <Mic size={14} />
                        </button>
                        <button 
                          className="aii-submit-trigger"
                          onClick={submitAnswer}
                          disabled={!userAnswer.trim() || isTyping}
                        >
                          <Send size={12} /> <span>Submit Answer</span>
                        </button>
                      </div>
                    </div>
                  </section>

                </motion.main>

                {/* ZONE 3: LIVE RECRUITER INTELLIGENCE PANEL (Right Panel) */}
                <motion.aside 
                  className="aii-cockpit-sidebar right"
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                >
                  <div className="aii-cockpit-card intelligence-card">
                    <h4>Live Recruiter Intelligence</h4>
                    
                    {/* 5 Premium Metrics Cards */}
                    <div className="aii-intel-metrics-grid">
                      
                      <div className="aii-intel-metric-card">
                        <div className="aii-intel-metric-head">
                          <span>Recruiter Confidence</span>
                          <strong>{metrics.confidence}%</strong>
                        </div>
                        <div className="aii-mini-progress-bar">
                          <div className="aii-mini-progress-fill green" style={{ width: `${metrics.confidence}%` }} />
                        </div>
                      </div>

                      <div className="aii-intel-metric-card">
                        <div className="aii-intel-metric-head">
                          <span>Technical Signal Strength</span>
                          <strong>{metrics.technical}%</strong>
                        </div>
                        <div className="aii-mini-progress-bar">
                          <div className="aii-mini-progress-fill purple" style={{ width: `${metrics.technical}%` }} />
                        </div>
                      </div>

                      <div className="aii-intel-metric-card">
                        <div className="aii-intel-metric-head">
                          <span>Leadership Presence</span>
                          <strong>{metrics.leadership}%</strong>
                        </div>
                        <div className="aii-mini-progress-bar">
                          <div className="aii-mini-progress-fill gold" style={{ width: `${metrics.leadership}%` }} />
                        </div>
                      </div>

                      <div className="aii-intel-metric-card">
                        <div className="aii-intel-metric-head">
                          <span>Communication Quality</span>
                          <strong>{metrics.clarity}%</strong>
                        </div>
                        <div className="aii-mini-progress-bar">
                          <div className="aii-mini-progress-fill blue" style={{ width: `${metrics.clarity}%` }} />
                        </div>
                      </div>

                      <div className="aii-intel-metric-card">
                        <div className="aii-intel-metric-head">
                          <span>Problem Solving Index</span>
                          <strong>{metrics.problem_solving}%</strong>
                        </div>
                        <div className="aii-mini-progress-bar">
                          <div className="aii-mini-progress-fill violet" style={{ width: `${metrics.problem_solving}%` }} />
                        </div>
                      </div>

                    </div>

                    <div className="aii-divider" />

                    {/* Live Observer Critique Logs */}
                    <div className="aii-intel-critiques">
                      <h5>Observer Intelligence Logs</h5>
                      
                      <div className="aii-insights-feed-list">
                        <AnimatePresence mode="wait">
                          {getDynamicInsightsList().map((item, i) => (
                            <motion.div 
                              key={item.id + (evaluations.length)} 
                              className={`aii-critique-card insight-item-${item.colorClass}`}
                              initial={{ opacity: 0, y: 12, scale: 0.98 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.98 }}
                              transition={{ duration: 0.35, ease: "easeOut", delay: i * 0.08 }}
                            >
                              <div className="aii-critique-head">
                                <div className={`aii-critique-badge observation ${item.colorClass}`}>
                                  {item.icon} {item.title}
                                </div>
                                <span className="aii-critique-status-pill">{item.status}</span>
                              </div>
                              <p>{item.text}</p>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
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
              className="aii-stage-completed"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="aii-report-container">
                <div className="aii-report-header">
                  <div>
                    <span className="aii-badge-final">Assessment Stream Closed</span>
                    <h2>Simulation Intelligence Summary</h2>
                    <p>Strategic telemetry analytics of your target role capabilities, alignment scores, and responses.</p>
                  </div>
                  <button className="aii-btn-restart" onClick={handleResetWorkspace}>
                    <RotateCcw size={12} /> <span>Initialize New Session</span>
                  </button>
                </div>

                {/* Grid layout of 5 premium metrics in the final summary */}
                <div className="aii-report-metrics-grid">
                  
                  <div className="aii-report-metric-card">
                    <span className="aii-rep-metric-lbl">Recruiter Confidence</span>
                    <h3>{metrics.confidence > 0 ? `${metrics.confidence}%` : '--'}</h3>
                    <div className="aii-rep-metric-bar">
                      <div className="aii-rep-metric-fill green" style={{ width: `${metrics.confidence}%` }} />
                    </div>
                  </div>

                  <div className="aii-report-metric-card">
                    <span className="aii-rep-metric-lbl">Technical Signal Strength</span>
                    <h3>{metrics.technical > 0 ? `${metrics.technical}%` : '--'}</h3>
                    <div className="aii-rep-metric-bar">
                      <div className="aii-rep-metric-fill purple" style={{ width: `${metrics.technical}%` }} />
                    </div>
                  </div>

                  <div className="aii-report-metric-card">
                    <span className="aii-rep-metric-lbl">Leadership Presence</span>
                    <h3>{metrics.leadership > 0 ? `${metrics.leadership}%` : '--'}</h3>
                    <div className="aii-rep-metric-bar">
                      <div className="aii-rep-metric-fill gold" style={{ width: `${metrics.leadership}%` }} />
                    </div>
                  </div>

                  <div className="aii-report-metric-card">
                    <span className="aii-rep-metric-lbl">Communication Quality</span>
                    <h3>{metrics.clarity > 0 ? `${metrics.clarity}%` : '--'}</h3>
                    <div className="aii-rep-metric-bar">
                      <div className="aii-rep-metric-fill blue" style={{ width: `${metrics.clarity}%` }} />
                    </div>
                  </div>

                  <div className="aii-report-metric-card">
                    <span className="aii-rep-metric-lbl">Problem Solving Index</span>
                    <h3>{metrics.problem_solving > 0 ? `${metrics.problem_solving}%` : '--'}</h3>
                    <div className="aii-rep-metric-bar">
                      <div className="aii-rep-metric-fill violet" style={{ width: `${metrics.problem_solving}%` }} />
                    </div>
                  </div>

                </div>

                <h3 className="aii-report-transcript-heading">Exchange Telemetry & Observer Log Checkpoints</h3>
                
                {evaluations.length === 0 ? (
                  <div className="aii-empty-report">
                    <AlertCircle size={32} className="aii-empty-icon" />
                    <p>No active exchange dialogue turns were logged in this session run.</p>
                  </div>
                ) : (
                  <div className="aii-report-transcript-list">
                    {evaluations.map((ev, idx) => {
                      const aiIdx = idx * 2;
                      const userIdx = (idx * 2) + 1;
                      const question = chatHistory[aiIdx]?.content || "Evaluation Feeder Query";
                      const answer = chatHistory[userIdx]?.content || "Initial calibration response walkthrough";
                      const isOpen = expandedExchange === idx;

                      return (
                        <div key={idx} className={`aii-report-exchange-card ${isOpen ? 'open' : ''}`}>
                          <div 
                            className="aii-exchange-header"
                            onClick={() => setExpandedExchange(isOpen ? -1 : idx)}
                          >
                            <div className="aii-exch-left">
                              <span className="aii-exchange-badge">Exchange {idx + 1}</span>
                              <span className="aii-exchange-preview">{question}</span>
                            </div>
                            {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </div>

                          {isOpen ? (
                            <motion.div 
                              className="aii-exchange-body"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <div className="aii-exchange-block border-left-purple">
                                <label>PROBED QUESTION</label>
                                <p>"{question}"</p>
                              </div>

                              <div className="aii-exchange-block border-left-green">
                                <label>CANDIDATE RESPONSE</label>
                                <p>"{answer}"</p>
                              </div>

                              <div className="aii-exchange-block border-left-blue bg-dark">
                                <div className="aii-exchange-block-split">
                                  <div className="aii-critique-left">
                                    <label>RECRUITER FEEDBACK DETAIL</label>
                                    <p>"{ev.feedback}"</p>
                                  </div>
                                  <div className="aii-critique-right">
                                    <label>ROUND METRICS</label>
                                    <div className="aii-critique-scores-grid">
                                      <div className="aii-score-subitem">
                                        <span>Confidence</span>
                                        <strong className="green">{ev.confidence_score}%</strong>
                                      </div>
                                      <div className="aii-score-subitem">
                                        <span>Technical Depth</span>
                                        <strong className="purple">{ev.technical_depth_score || ev.confidence_score}%</strong>
                                      </div>
                                      <div className="aii-score-subitem">
                                        <span>Communication</span>
                                        <strong className="blue">{ev.clarity_score}%</strong>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
      
      <Toaster 
        position="bottom-center" 
        toastOptions={{ 
          style: { 
            background: 'rgba(10, 15, 25, 0.95)', 
            color: '#f8fafc', 
            border: '1px solid rgba(255, 255, 255, 0.08)',
            fontSize: '0.8rem',
            borderRadius: '8px'
          } 
        }} 
      />
    </div>
  );
}
