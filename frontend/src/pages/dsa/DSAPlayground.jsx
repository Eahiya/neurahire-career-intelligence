// src/pages/dsa/DSAPlayground.jsx
// =====================================================
// Interview-Grade DSA Coding Workspace
// Split-screen: Problem Panel + Monaco Editor + Console
// =====================================================

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Editor from "@monaco-editor/react";
import { motion, AnimatePresence } from "framer-motion";
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from "react-resizable-panels";
import {
  Play, Send, Clock, ChevronLeft, Maximize2, Minimize2,
  Lightbulb, BookOpen, BarChart2, AlertTriangle, CheckCircle2,
  XCircle, Zap, Shield, Code2, Terminal, FileText, CheckSquare
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import CodingReportModal from "../../components/dsa/CodingReportModal";
import "../../styles/dsa.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const STARTER_TEMPLATES = {
  python: "",
  javascript: "",
  cpp: "",
  java: "",
  go: "",
};

const MONACO_LANG = { python: "python", javascript: "javascript", cpp: "cpp", java: "java", go: "go", typescript: "typescript", c: "c" };

export default function DSAPlayground() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Core state
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState("");
  const [activeTab, setActiveTab] = useState("problem");
  const [activeTestCase, setActiveTestCase] = useState(0);
  const consolePanelRef = useRef(null);

  // Execution state
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [overallStatus, setOverallStatus] = useState(null);
  const [consoleTab, setConsoleTab] = useState("testcase");

  // Interview mode
  const [interviewMode, setInterviewMode] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [violations, setViolations] = useState(0);
  const [violationMsg, setViolationMsg] = useState("");
  const timerRef = useRef(null);
  const sessionStartRef = useRef(null);

  // Post-session report
  const [report, setReport] = useState(null);
  const [showReport, setShowReport] = useState(false);

  // Hints
  const [revealedHints, setRevealedHints] = useState([]);

  const editorRef = useRef(null);

  // ── Load Problem ──
  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetch(`${API_BASE}/api/dsa/problems/${slug}`)
      .then(r => r.json())
      .then(data => {
        if (data.status === "success") {
          setProblem(data.problem);
          // Start completely blank
          setCode("");
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  // ── Language Change ──
  useEffect(() => {
    if (!problem) return;
    // Don't auto-fill code on language switch, just clear test results
    setTestResults(null);
    setOverallStatus(null);
  }, [language]);

  // ── Interview Mode Timer ──
  useEffect(() => {
    if (interviewMode && sessionStarted) {
      sessionStartRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setElapsedSeconds(s => s + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [interviewMode, sessionStarted]);

  // ── Anti-Cheat: Tab Visibility & Fullscreen ──
  useEffect(() => {
    if (!interviewMode || !sessionStarted) return;

    let lastViolationTime = 0;

    const recordViolation = (reason) => {
      const now = Date.now();
      // Debounce violations so tab switch (blur + hidden) doesn't double count
      if (now - lastViolationTime < 2000) return; 
      lastViolationTime = now;

      setViolations(prev => {
        const newV = prev + 1;
        if (newV >= 3) {
          setViolationMsg("⚠️ Session terminated — 3 integrity violations detected.");
          setInterviewMode(false);
          setSessionStarted(false);
          try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
        } else {
          setViolationMsg(`⚠️ ${reason} Violation ${newV}/3 recorded.`);
          setTimeout(() => setViolationMsg(""), 4000);
        }
        return newV;
      });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) recordViolation("Tab switched or minimized!");
    };

    const handleBlur = () => {
      recordViolation("Window focus lost!");
    };

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        recordViolation("Exited fullscreen!");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [interviewMode, sessionStarted]);

  // ── Format Timer ──
  const formatTime = useCallback((secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, []);

  const formatIO = useCallback((str) => {
    if (str === undefined || str === null) return "No Output";
    if (typeof str !== 'string') return JSON.stringify(str);
    try {
      const obj = JSON.parse(str);
      if (typeof obj === 'object' && obj !== null) {
        return Object.entries(obj).map(([k, v]) => `${k} =\n${JSON.stringify(v)}`).join('\n');
      }
      return str;
    } catch(e) {
      return str;
    }
  }, []);

  // ── Run Code (Public Tests) ──
  const handleRun = async () => {
    if (!user?.token) {
      alert("Please sign in to run code.");
      return;
    }
    setRunning(true);
    setTestResults(null);
    setOverallStatus(null);
    setConsoleTab("result");

    try {
      const resp = await fetch(`${API_BASE}/api/dsa/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ slug: problem.slug, language, code }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setTestResults([{ status: "System Error", test_index: 1, actual: data.detail || "Unknown error" }]);
        setOverallStatus("System Error");
        return;
      }
      if (data.status === "success" && data.execution) {
        setTestResults(data.execution.results);
        setOverallStatus(data.execution.overall_status);
      } else {
        setTestResults([{ status: "System Error", test_index: 1, actual: data.detail || data.error || "Execution failed." }]);
        setOverallStatus("System Error");
      }
    } catch (err) {
      setTestResults([{ status: "Network Error", test_index: 1, actual: "Could not connect to execution server." }]);
      setOverallStatus("Network Error");
    } finally {
      setRunning(false);
    }
  };

  // ── Submit Code (All Tests + AI Report) ──
  const handleSubmit = async () => {
    if (!user?.token) {
      alert("Please sign in to submit.");
      return;
    }
    setSubmitting(true);
    setTestResults(null);
    setOverallStatus(null);
    setConsoleTab("result");

    const sessionDuration = sessionStartRef.current
      ? Math.round((Date.now() - sessionStartRef.current) / 1000)
      : null;

    try {
      const resp = await fetch(`${API_BASE}/api/dsa/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({
          slug: problem.slug,
          language,
          code,
          interview_mode: interviewMode,
          session_duration_seconds: sessionDuration,
          violations,
        }),
      });
      const data = await resp.json();
      if (data.status === "success") {
        setTestResults(data.execution.results);
        setOverallStatus(data.execution.overall_status);
        setReport(data.intelligence_report);
        // Show report automatically after a short delay
        setTimeout(() => setShowReport(true), 800);
        // Exit interview mode on submission
        if (interviewMode) {
          setInterviewMode(false);
          setSessionStarted(false);
          try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
        }
      }
    } catch (err) {
      setOverallStatus("Runtime Error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartInterview = () => {
    setInterviewMode(true);
    setSessionStarted(true);
    setElapsedSeconds(0);
    setViolations(0);
    setTestResults(null);
    setOverallStatus(null);
    
    // Switch to full screen
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.warn("Fullscreen request failed:", err);
        });
      }
    } catch (e) {}
  };

  const handleStopInterview = () => {
    setInterviewMode(false);
    setSessionStarted(false);
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(err => {});
      }
    } catch (e) {}
  };

  const handleResetCode = () => {
    if (window.confirm("Are you sure you want to reset your code? This will erase your current code and start fresh.")) {
      setCode("");
    }
  };

  if (loading) {
    return (
      <div className="dsa-workspace">
        <div className="dsa-loading">
          <div className="dsa-spinner" />
          <p className="dsa-loading-text">Loading problem...</p>
        </div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="dsa-workspace">
        <div className="dsa-loading">
          <XCircle size={40} style={{ color: "#ef4444" }} />
          <p className="dsa-loading-text">Problem not found.</p>
          <button className="dsa-btn dsa-btn-ghost" onClick={() => navigate("/dsa")}>
            <ChevronLeft size={14} /> Back to Problems
          </button>
        </div>
      </div>
    );
  }

  const isWarning = elapsedSeconds > 25 * 60; // 25+ mins

  return (
    <div className="dsa-workspace">
      {/* ── VIOLATION TOAST ── */}
      <AnimatePresence>
        {violationMsg && (
          <motion.div
            className="dsa-violation-toast"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            {violationMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── TOP BAR ── */}
      <div className="dsa-topbar">
        <div className="dsa-topbar-left">
          <button
            className="dsa-btn dsa-btn-ghost"
            onClick={() => navigate("/dsa")}
            style={{ padding: "5px 10px", fontSize: "0.78rem" }}
          >
            <ChevronLeft size={14} /> Problems
          </button>
          <span className="dsa-topbar-problem">{problem.title}</span>
          <span className={`dsa-badge ${problem.difficulty}`}>{problem.difficulty}</span>
        </div>

        <div className="dsa-topbar-center">
          {interviewMode && sessionStarted && (
            <div className="dsa-interview-indicator">
              <div className="dot" />
              INTERVIEW MODE
            </div>
          )}
          {sessionStarted && (
            <div className={`dsa-timer ${isWarning ? "warning" : ""}`}>
              <Clock size={14} />
              {formatTime(elapsedSeconds)}
            </div>
          )}
          {violations > 0 && (
            <div style={{ fontSize: "0.75rem", color: "#ef4444", fontWeight: 700 }}>
              <AlertTriangle size={13} style={{ display: "inline", marginRight: 4 }} />
              {violations}/3 violations
            </div>
          )}
        </div>

        <div className="dsa-topbar-right">
          {!interviewMode ? (
            <button className="dsa-btn dsa-btn-interview" onClick={handleStartInterview}>
              <Shield size={13} /> Interview Mode
            </button>
          ) : (
            <button className="dsa-btn dsa-btn-ghost" onClick={handleStopInterview}
              style={{ borderColor: "rgba(239,68,68,0.4)", color: "#ef4444" }}
            >
              Stop Session
            </button>
          )}
          {report && (
            <button className="dsa-btn dsa-btn-ghost" onClick={() => setShowReport(true)}
              style={{ color: "#a78bfa", borderColor: "rgba(167,139,250,0.3)" }}
            >
              <BarChart2 size={13} /> View Report
            </button>
          )}
        </div>
      </div>

      {/* ── MAIN SPLIT ── */}
      <div className="dsa-main">
        <PanelGroup direction="horizontal">
          {/* ── LEFT: PROBLEM PANEL ── */}
          <Panel defaultSize={45} minSize={30}>
            <div className="dsa-problem-panel" style={{ height: '100%', borderRight: 'none', borderRadius: '8px 0 0 8px' }}>
              <div className="dsa-panel-tabs">
                {[
                  { id: "problem", label: "Description", icon: <FileText size={14} /> },
                  { id: "hints", label: "Hints", icon: <Lightbulb size={14} /> },
                  { id: "editorial", label: "Editorial", icon: <BookOpen size={14} /> }
                ].map(tab => (
                  <div
                    key={tab.id}
                    className={`dsa-tab ${activeTab === tab.id ? "active" : ""}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.icon} {tab.label}
                  </div>
                ))}
              </div>

              <div className="dsa-panel-content">
                {activeTab === "problem" && (
                  <>
                    <div className="dsa-problem-header">
                      <h1 className="dsa-problem-title">{problem.title}</h1>
                      <div className="dsa-badges">
                        <span className={`dsa-badge ${problem.difficulty}`}>{problem.difficulty}</span>
                        <span className="dsa-badge category">{problem.category}</span>
                      </div>
                      {problem.company_tags?.length > 0 && (
                        <div className="dsa-company-tags">
                          {problem.company_tags.map(c => (
                            <span key={c} className="dsa-company-tag">{c}</span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      className="dsa-description"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(problem.description) }}
                    />

                    {/* Examples */}
                    {problem.examples?.map((ex, i) => (
                      <div key={i} style={{ marginBottom: 20 }}>
                        <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: 8, color: "var(--dsa-text)" }}>Example {i + 1}:</div>
                        <div className="dsa-example-body">
                          <div><strong>Input:</strong> {ex.input}</div>
                          <div><strong>Output:</strong> {ex.output}</div>
                          {ex.explanation && <div><strong>Explanation:</strong> {ex.explanation}</div>}
                        </div>
                      </div>
                    ))}

                    {/* Constraints */}
                    {problem.constraints?.length > 0 && (
                      <div className="dsa-constraints">
                        <div style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: 8, color: "var(--dsa-text)" }}>Constraints:</div>
                        <ul>
                          {problem.constraints.map((c, i) => <li key={i}><code>{c}</code></li>)}
                        </ul>
                      </div>
                    )}

                    {/* Tags */}
                    {problem.tags?.length > 0 && (
                      <div style={{ marginTop: 16 }}>
                        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Topics</div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {problem.tags.map(t => (
                            <span key={t} className="dsa-problem-tag-chip">{t}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {activeTab === "hints" && (
                  <div>
                    <div style={{ marginBottom: 16, fontSize: "0.85rem", color: "#94a3b8" }}>
                      💡 Hints are progressively revealed. Hover to unlock.
                    </div>
                    {problem.hints?.map((hint, i) => (
                      <div
                        key={i}
                        className={`dsa-hint ${!revealedHints.includes(i) ? "locked" : ""}`}
                        onClick={() => setRevealedHints(prev => [...new Set([...prev, i])])}
                      >
                        <strong style={{ display: "block", marginBottom: 4, fontSize: "0.78rem", color: "#6366f1" }}>
                          Hint {i + 1}
                        </strong>
                        {hint}
                      </div>
                    ))}
                    {!problem.hints?.length && (
                      <p style={{ color: "#475569", fontSize: "0.875rem" }}>No hints available for this problem.</p>
                    )}
                  </div>
                )}

                {activeTab === "editorial" && (
                  <div>
                    {problem.editorial ? (
                      <div
                        className="dsa-description"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(problem.editorial) }}
                      />
                    ) : (
                      <div style={{ textAlign: "center", padding: "40px 0", color: "#475569" }}>
                        <BookOpen size={32} style={{ marginBottom: 12, opacity: 0.4 }} />
                        <p style={{ fontSize: "0.875rem" }}>Editorial available after submission.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Panel>

          <PanelResizeHandle className="dsa-resize-handle vertical" />

          {/* ── RIGHT: EDITOR + CONSOLE ── */}
          <Panel defaultSize={55} minSize={30}>
            <PanelGroup direction="vertical">
              {/* ── TOP RIGHT: EDITOR ── */}
              <Panel defaultSize={60} minSize={20}>
                <div className="dsa-editor-panel" style={{ height: '100%', borderRadius: '0 8px 0 0' }}>
                  <div className="dsa-editor-topbar">
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <div className="dsa-tab active" style={{ padding: "8px 12px", border: "none" }}>
                        <Code2 size={14} /> Code
                      </div>
                      <select
                        className="dsa-lang-select"
                        value={language}
                        onChange={e => setLanguage(e.target.value)}
                        style={{ background: "var(--dsa-surface-3)", border: "none", color: "var(--dsa-text)" }}
                      >
                        {Object.keys(STARTER_TEMPLATES).map(l => (
                          <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>
                        ))}
                      </select>
                    </div>
                    <div className="dsa-editor-actions">
                      <button
                        className="dsa-btn dsa-btn-ghost"
                        onClick={handleResetCode}
                        title="Reset code"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <div style={{ flex: 1, overflow: "hidden" }}>
                    <Editor
                      height="100%"
                      language={MONACO_LANG[language] || "plaintext"}
                      value={code}
                      onChange={val => setCode(val || "")}
                      beforeMount={(monaco) => {
                        monaco.editor.defineTheme('neurahire-dark', {
                          base: 'vs-dark',
                          inherit: true,
                          rules: [
                            { background: '13141c' },
                            { token: 'comment', foreground: '6272a4', fontStyle: 'italic' },
                            { token: 'keyword', foreground: 'cba6f7', fontStyle: 'bold' },
                            { token: 'string', foreground: 'a6e3a1' },
                            { token: 'number', foreground: 'fab387' },
                            { token: 'type', foreground: '89b4fa' },
                            { token: 'class', foreground: 'f9e2af' },
                            { token: 'function', foreground: '89b4fa' },
                            { token: 'variable', foreground: 'cdd6f4' },
                          ],
                          colors: {
                            'editor.background': '#262626',
                            'editor.foreground': '#eff1f6',
                            'editor.lineHighlightBackground': '#333333',
                            'editorLineNumber.foreground': '#8a8a8a',
                            'editor.selectionBackground': '#404040',
                            'editorIndentGuide.background': '#333333',
                            'editorIndentGuide.activeBackground': '#5c5c5c',
                            'editorWidget.background': '#333333',
                            'editorWidget.border': '#404040',
                          }
                        });
                      }}
                      onMount={editor => { editorRef.current = editor; }}
                      theme="neurahire-dark"
                      options={{
                        fontSize: 14,
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                        fontLigatures: true,
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        lineNumbers: "on",
                        roundedSelection: true,
                        automaticLayout: true,
                        tabSize: 4,
                        wordWrap: "on",
                        padding: { top: 16, bottom: 16 },
                        smoothScrolling: true,
                        cursorBlinking: "smooth",
                        cursorSmoothCaretAnimation: "on",
                        renderLineHighlight: "line",
                        bracketPairColorization: { enabled: true },
                        guides: { bracketPairs: true },
                      }}
                    />
                  </div>
                </div>
              </Panel>

              <PanelResizeHandle className="dsa-resize-handle horizontal" />

              {/* ── BOTTOM RIGHT: CONSOLE & TEST CASES ── */}
              <Panel defaultSize={40} minSize={20} ref={consolePanelRef}>
                <div className="dsa-console-panel" style={{ height: '100%', borderTop: 'none', borderRadius: '0 0 8px 0' }}>
                  <div className="dsa-console-header" style={{ padding: '8px 16px', background: 'var(--dsa-surface-1)', borderBottom: '1px solid var(--dsa-border)' }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <div 
                        className={`dsa-tab ${consoleTab === "testcase" ? "active" : ""}`} 
                        onClick={() => setConsoleTab("testcase")}
                        style={{ padding: "8px 12px", border: "none" }}
                      >
                        <CheckSquare size={14} style={{ color: consoleTab === "testcase" ? "var(--dsa-text)" : "var(--dsa-text-muted)" }} />
                        Testcase
                      </div>
                      <div 
                        className={`dsa-tab ${consoleTab === "result" ? "active" : ""}`} 
                        onClick={() => setConsoleTab("result")}
                        style={{ padding: "8px 12px", border: "none", color: consoleTab === "result" ? "var(--dsa-text)" : "var(--dsa-text-muted)" }}
                      >
                        <Terminal size={14} style={{ color: overallStatus === 'Accepted' ? '#2cbb5d' : overallStatus ? '#ef4743' : '' }} /> 
                        Test Result
                      </div>
                    </div>
                    {overallStatus && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ color: overallStatus === "Accepted" ? "#10b981" : "#ef4444", fontWeight: 700, fontSize: "0.8rem" }}>
                          {overallStatus}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="dsa-console-body" style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                    {(running || submitting) && (
                      <div style={{ textAlign: "center", padding: "40px 0" }}>
                        <div className="dsa-exec-label">
                          {submitting ? "⚡ Generating AI Intelligence Report..." : "▶ Executing code..."}
                        </div>
                      </div>
                    )}
                    
                    {!running && !submitting && consoleTab === "testcase" && (
                      <div className="dsa-testcase-input-view">
                        {/* Interactive UI for editing test cases can go here. For now, read-only. */}
                        <div style={{ color: "#475569", fontSize: "0.85rem", padding: "16px 0" }}>
                          Run your code to see the actual output for these public testcases.
                        </div>
                        {problem?.public_tests?.map((tc, idx) => (
                          <div key={idx} className="dsa-test-block" style={{ marginTop: idx > 0 ? 16 : 0 }}>
                            <div className="dsa-test-block-label">Case {idx + 1} Input</div>
                            <div className="dsa-test-block-value">{formatIO(JSON.stringify(tc.input))}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {!running && !submitting && consoleTab === "result" && !testResults && (
                      <div style={{ color: "#475569", fontSize: "0.85rem", textAlign: "center", padding: "40px 0" }}>
                        <Terminal size={32} style={{ opacity: 0.3, margin: '0 auto 12px' }} />
                        You must run your code first to see test results.
                      </div>
                    )}

                    {testResults && !running && !submitting && consoleTab === "result" && (
                      <div>
                        {/* Leetcode Style Test Case Navigation Pills */}
                        <div className="dsa-testcase-pills">
                          {testResults.map((r, i) => (
                            <button
                              key={i}
                              className={`dsa-testcase-pill ${activeTestCase === i ? 'active' : ''} ${r.status !== 'Accepted' ? 'fail' : ''}`}
                              onClick={() => setActiveTestCase(i)}
                            >
                              <div className={`dot ${r.status === 'Accepted' ? 'pass' : 'fail'}`} />
                              Case {r.test_index}
                            </button>
                          ))}
                        </div>

                        {/* Active Test Case Content */}
                        {testResults[activeTestCase] && (
                          <motion.div
                            key={activeTestCase}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="dsa-active-test-content"
                          >
                            {testResults[activeTestCase].input !== undefined && testResults[activeTestCase].status !== "Compilation Error" && (
                              <div className="dsa-test-block">
                                <div className="dsa-test-block-label">Input</div>
                                <div className="dsa-test-block-value">{formatIO(testResults[activeTestCase].input)}</div>
                              </div>
                            )}

                            {testResults[activeTestCase].status === "Compilation Error" && (
                              <div className="dsa-test-block" style={{ borderColor: "#ef4743", background: "rgba(239, 71, 67, 0.05)" }}>
                                <div className="dsa-test-block-label" style={{ color: "#ef4743" }}>Compilation Error</div>
                                <div className="dsa-test-block-value" style={{ color: "#ef4743", whiteSpace: "pre-wrap" }}>
                                  {testResults[activeTestCase].actual}
                                </div>
                              </div>
                            )}

                            {testResults[activeTestCase].expected !== undefined && testResults[activeTestCase].status !== "Accepted" && testResults[activeTestCase].status !== "Compilation Error" && (
                              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
                                <div className="dsa-test-block" style={{ marginTop: 0 }}>
                                  <div className="dsa-test-block-label">Output</div>
                                  <div className="dsa-test-block-value" style={{ color: "#ef4743" }}>{testResults[activeTestCase].actual || "No Output"}</div>
                                </div>
                                <div className="dsa-test-block" style={{ marginTop: 0 }}>
                                  <div className="dsa-test-block-label">Expected</div>
                                  <div className="dsa-test-block-value">{testResults[activeTestCase].expected}</div>
                                </div>
                              </div>
                            )}

                            {testResults[activeTestCase].expected !== undefined && testResults[activeTestCase].status === "Accepted" && (
                              <div className="dsa-test-block" style={{ marginTop: 8 }}>
                                <div className="dsa-test-block-label">Output</div>
                                <div className="dsa-test-block-value" style={{ color: "#2cbb5d" }}>{testResults[activeTestCase].actual}</div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Action Footer (Run / Submit) */}
                  <div className="dsa-action-footer">
                    <div style={{ display: 'flex', gap: 10, marginLeft: 'auto' }}>
                      <button
                        className="dsa-btn dsa-btn-run"
                        onClick={handleRun}
                        disabled={running || submitting}
                      >
                        {running ? <><div className="spinner" /> Running</> : <><Play size={13} /> Run</>}
                      </button>
                      <button
                        className="dsa-btn dsa-btn-submit"
                        onClick={handleSubmit}
                        disabled={running || submitting}
                      >
                        {submitting ? <><div className="spinner" /> Submitting</> : <><Send size={13} /> Submit</>}
                      </button>
                    </div>
                  </div>
                </div>
              </Panel>
            </PanelGroup>
          </Panel>
        </PanelGroup>
      </div>

      {/* AI Report Modal */}
      <AnimatePresence>
        {showReport && report && (
          <CodingReportModal
            report={report}
            problemTitle={problem.title}
            language={language}
            onClose={() => setShowReport(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Minimal markdown → HTML renderer (safe, no external deps)
function renderMarkdown(md) {
  if (!md) return "";
  return md
    .replace(/```(\w+)?\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre><code>${code.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</code></pre>`)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/^## (.+)$/gm, "<h2>$1</h2>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/^---$/gm, "<hr>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/^(.+)$/gm, (line) => line.startsWith("<") ? line : line)
    .replace(/&lt;/g, (m, offset, str) => str.slice(offset - 5, offset).includes("<pre") ? "&lt;" : "<")
    .replace(/&gt;/g, (m, offset, str) => str.slice(offset - 5, offset).includes("<pre") ? "&gt;" : ">");
}
