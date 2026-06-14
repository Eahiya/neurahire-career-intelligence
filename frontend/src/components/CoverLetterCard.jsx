import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles, Briefcase, Building2, Zap, Target,
    AlignLeft, CheckCircle2, Copy, RotateCw, PenTool,
    ShieldCheck, Activity, BrainCircuit, Play, X, Check
} from "lucide-react";
import { toast } from "react-hot-toast";
import { API_BASE } from "../config/api";

export default function CoverLetterCard({ resumeText, defaultRole = "" }) {
    const [role, setRole] = useState(defaultRole);
    const [company, setCompany] = useState("");
    const [tone, setTone] = useState("Executive & Strategic");
    
    // Core state
    const [content, setContent] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [atsData, setAtsData] = useState(null);
    const [copied, setCopied] = useState(false);

    // AI Rewrite State
    const [selection, setSelection] = useState({ start: 0, end: 0, text: "" });
    const [rewriteBox, setRewriteBox] = useState({ active: false, streaming: false, text: "", instruction: "" });
    const textareaRef = useRef(null);

    const TONES = [
        "Executive & Strategic",
        "Startup Agile & Hungry",
        "FAANG Technical Depth",
        "Creative & Story-Driven"
    ];

    const getAuthHeader = () => {
        try {
            const user = JSON.parse(localStorage.getItem("neura_user"));
            if (user && user.token) {
                return `Bearer ${user.token}`;
            }
        } catch (e) {}
        return "";
    };

    const handleGenerate = async () => {
        if (!role.trim() || !company.trim()) {
            toast.error("Please specify both target role and company parameters");
            return;
        }

        setIsGenerating(true);
        setContent("");
        setAtsData(null);
        setRewriteBox({ active: false, streaming: false, text: "", instruction: "" });

        try {
            const formData = new FormData();
            formData.append("resume_text", resumeText || "Resume text unavailable");
            formData.append("role", role);
            formData.append("company", company);
            formData.append("tone", tone);

            const res = await fetch(`${API_BASE}/api/cover-letter/stream`, {
                method: "POST",
                headers: { "Authorization": getAuthHeader() },
                body: formData,
            });

            if (!res.ok) throw new Error("Failed to initialize AI stream.");

            const reader = res.body.getReader();
            const decoder = new TextDecoder("utf-8");

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split("\n");

                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        const dataStr = line.slice(6);
                        if (!dataStr) continue;
                        try {
                            const data = JSON.parse(dataStr);
                            if (data.error) throw new Error(data.error);
                            if (data.chunk) {
                                setContent((prev) => prev + data.chunk);
                            }
                            if (data.ats_data) {
                                setAtsData(data.ats_data);
                            }
                        } catch (e) {
                            console.error("Stream parse error", e);
                        }
                    }
                }
            }
            toast.success("Draft synthesized successfully.");
        } catch (err) {
            toast.error(err.message || "Streaming connection failed.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleTextSelection = () => {
        if (!textareaRef.current) return;
        const start = textareaRef.current.selectionStart;
        const end = textareaRef.current.selectionEnd;
        if (start !== end) {
            setSelection({
                start,
                end,
                text: content.substring(start, end)
            });
        } else {
            setSelection({ start: 0, end: 0, text: "" });
        }
    };

    const executeRewrite = async (instruction) => {
        if (!selection.text) return;
        
        setRewriteBox({ active: true, streaming: true, text: "", instruction });
        
        try {
            const res = await fetch(`${API_BASE}/api/cover-letter/rewrite`, {
                method: "POST",
                headers: { 
                    "Authorization": getAuthHeader(),
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    text: selection.text,
                    instruction,
                    role,
                    company
                }),
            });

            if (!res.ok) throw new Error("Rewrite failed.");

            const reader = res.body.getReader();
            const decoder = new TextDecoder("utf-8");

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                const lines = chunk.split("\n");

                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        const dataStr = line.slice(6);
                        if (!dataStr) continue;
                        try {
                            const data = JSON.parse(dataStr);
                            if (data.error) throw new Error(data.error);
                            if (data.chunk) {
                                setRewriteBox((prev) => ({ ...prev, text: prev.text + data.chunk }));
                            }
                        } catch (e) { }
                    }
                }
            }
        } catch (err) {
            toast.error("AI Rewrite offline.");
            setRewriteBox({ active: false, streaming: false, text: "", instruction: "" });
        } finally {
            setRewriteBox((prev) => ({ ...prev, streaming: false }));
        }
    };

    const acceptRewrite = () => {
        const newContent = content.substring(0, selection.start) + rewriteBox.text + content.substring(selection.end);
        setContent(newContent);
        setRewriteBox({ active: false, streaming: false, text: "", instruction: "" });
        setSelection({ start: 0, end: 0, text: "" });
        toast.success("Rewrite applied.");
    };

    const rejectRewrite = () => {
        setRewriteBox({ active: false, streaming: false, text: "", instruction: "" });
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast.success("Letter copied to clipboard.");
    };

    return (
        <div className="ws-wrapper">
            <motion.div className="ws-container" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                
                {/* TOP CONFIGURATION STRATEGY CONSOLE */}
                <div className="ws-strategy-console">
                    <div className="ws-console-header">
                        <Sparkles className="text-indigo-400" size={20} />
                        <div>
                            <h2 className="ws-console-title">AI Career Writing Studio</h2>
                            <p className="ws-console-sub">Configure strategic parameters for ATS-optimized generation.</p>
                        </div>
                    </div>

                    <div className="ws-inputs-row">
                        <div className="ws-input-group">
                            <label><Briefcase size={14}/> Target Role</label>
                            <input type="text" value={role} onChange={(e)=>setRole(e.target.value)} placeholder="e.g. Senior Product Manager" />
                        </div>
                        <div className="ws-input-group">
                            <label><Building2 size={14}/> Company</label>
                            <input type="text" value={company} onChange={(e)=>setCompany(e.target.value)} placeholder="e.g. Stripe" />
                        </div>
                        <div className="ws-input-group">
                            <label><Target size={14}/> Narrative Tone</label>
                            <select value={tone} onChange={(e)=>setTone(e.target.value)}>
                                {TONES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <button className="ws-btn-ignite" onClick={handleGenerate} disabled={isGenerating}>
                            {isGenerating ? <RotateCw className="ws-spin" size={16} /> : <Zap size={16} />}
                            {isGenerating ? "Synthesizing..." : "Initialize Draft"}
                        </button>
                    </div>
                </div>

                {/* MAIN WORKSPACE GRID */}
                <div className="ws-grid">
                    
                    {/* LEFT COLUMN: EDITOR */}
                    <div className="ws-editor-col">
                        
                        {/* Editor Toolbar (Only active if text is selected) */}
                        <div className={`ws-editor-toolbar ${selection.text ? 'is-active' : ''}`}>
                            <span className="ws-toolbar-lbl">AI Assist:</span>
                            <button onClick={()=>executeRewrite("Make it more concise and punchy")}><PenTool size={12}/> Concise</button>
                            <button onClick={()=>executeRewrite("Make it highly professional and corporate")}><Briefcase size={12}/> Professional</button>
                            <button onClick={()=>executeRewrite("Add more quantifiable impact and metrics")}><Activity size={12}/> Impact</button>
                        </div>

                        {/* Rewrite Overlay Block */}
                        <AnimatePresence>
                            {rewriteBox.active && (
                                <motion.div className="ws-rewrite-box" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                                    <div className="ws-rewrite-header">
                                        <div className="ws-rewrite-lbl">
                                            <BrainCircuit size={14} className={rewriteBox.streaming ? "text-indigo-400 ws-pulse" : "text-emerald-400"} />
                                            <span>{rewriteBox.streaming ? "AI is rewriting..." : "Rewrite Complete"}</span>
                                        </div>
                                        {!rewriteBox.streaming && (
                                            <div className="ws-rewrite-actions">
                                                <button className="ws-btn-reject" onClick={rejectRewrite}><X size={14}/> Discard</button>
                                                <button className="ws-btn-accept" onClick={acceptRewrite}><Check size={14}/> Apply Changes</button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="ws-rewrite-content">{rewriteBox.text}</div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="ws-textarea-wrapper">
                            {!content && !isGenerating && (
                                <div className="ws-empty-state">
                                    <AlignLeft size={32} />
                                    <p>Your pristine canvas awaits. Configure parameters above and initialize.</p>
                                </div>
                            )}
                            <textarea
                                ref={textareaRef}
                                className="ws-textarea"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                onSelect={handleTextSelection}
                                placeholder={isGenerating ? "AI is synthesizing draft..." : ""}
                                spellCheck="false"
                            />
                            {isGenerating && <div className="ws-streaming-indicator" />}
                        </div>
                        
                        <div className="ws-editor-footer">
                            <span className="ws-word-count">{content.split(/\s+/).filter(Boolean).length} words</span>
                            <button className="ws-btn-copy" onClick={copyToClipboard} disabled={!content}>
                                {copied ? <CheckCircle2 size={14} className="text-emerald-400"/> : <Copy size={14}/>}
                                {copied ? "Copied" : "Copy Document"}
                            </button>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: INTELLIGENCE */}
                    <div className="ws-intel-col">
                        <div className="ws-intel-header">
                            <ShieldCheck size={16} className="text-indigo-400" />
                            <h3>Recruiter Intelligence</h3>
                        </div>

                        {atsData ? (
                            <motion.div className="ws-intel-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                <div className="ws-score-ring">
                                    <div className="ws-ring-val">{atsData.ats_score}</div>
                                    <div className="ws-ring-lbl">ATS Compatibility</div>
                                </div>

                                <div className="ws-intel-metrics">
                                    <div className="ws-metric">
                                        <span>Readability Index</span>
                                        <strong className="text-emerald-400">{atsData.readability}</strong>
                                    </div>
                                    <div className="ws-metric">
                                        <span>Keywords Matched</span>
                                        <strong className="text-indigo-400">{atsData.keywords_hit} Core Terms</strong>
                                    </div>
                                </div>

                                <div className="ws-coaching-box">
                                    <h4><Activity size={14}/> Strategic Analysis</h4>
                                    <p>{atsData.feedback}</p>
                                </div>
                            </motion.div>
                        ) : (
                            <div className="ws-intel-empty">
                                <div className="ws-radar-spinner" />
                                <p>Awaiting document synthesis to run ATS diagnostics.</p>
                            </div>
                        )}
                    </div>

                </div>
            </motion.div>

            <style>{`
                .ws-wrapper {
                    --ws-bg: rgba(15, 23, 42, 0.4);
                    --ws-panel: rgba(255, 255, 255, 0.02);
                    --ws-border: rgba(255, 255, 255, 0.08);
                    --ws-accent: #6366f1;
                    --ws-text: #f4f4f5;
                    --ws-muted: #8f8f9e;
                    
                    width: 100%; max-width: 1100px; margin: 2rem auto; padding: 0 1.5rem;
                }
                .ws-container {
                    background: var(--ws-bg);
                    backdrop-filter: blur(24px);
                    -webkit-backdrop-filter: blur(24px);
                    border: 1px solid var(--ws-border);
                    border-radius: 16px;
                    overflow: hidden;
                    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
                    display: flex; flex-direction: column;
                }

                /* Strategy Console */
                .ws-strategy-console { padding: 1.5rem 2rem; border-bottom: 1px solid var(--ws-border); background: linear-gradient(180deg, rgba(255,255,255,0.03) 0%, transparent 100%); }
                .ws-console-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
                .ws-console-title { margin: 0; font-size: 1.25rem; font-weight: 700; color: var(--ws-text); letter-spacing: -0.01em; }
                .ws-console-sub { margin: 0; font-size: 0.85rem; color: var(--ws-muted); }
                
                .ws-inputs-row { display: flex; gap: 1rem; align-items: flex-end; }
                .ws-input-group { display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
                .ws-input-group label { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; font-weight: 600; color: var(--ws-muted); text-transform: uppercase; }
                .ws-input-group input, .ws-input-group select {
                    background: var(--ws-panel); border: 1px solid var(--ws-border); color: var(--ws-text);
                    padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.9rem; outline: none; transition: border 0.2s;
                }
                .ws-input-group input:focus, .ws-input-group select:focus { border-color: var(--ws-accent); }
                
                .ws-btn-ignite {
                    background: var(--ws-accent); color: #fff; border: none; padding: 0.75rem 1.5rem; border-radius: 8px;
                    font-weight: 600; display: flex; align-items: center; gap: 8px; cursor: pointer; height: 42px; transition: all 0.2s;
                    box-shadow: 0 0 15px rgba(99, 102, 241, 0.3);
                }
                .ws-btn-ignite:hover:not(:disabled) { background: #4f46e5; box-shadow: 0 0 25px rgba(99, 102, 241, 0.5); }
                .ws-btn-ignite:disabled { opacity: 0.6; cursor: not-allowed; }

                /* Workspace Grid */
                .ws-grid { display: grid; grid-template-columns: 1fr 320px; min-height: 550px; }
                
                /* Editor Column */
                .ws-editor-col { border-right: 1px solid var(--ws-border); display: flex; flex-direction: column; position: relative; background: rgba(0, 0, 0, 0.15); }
                
                .ws-editor-toolbar {
                    position: absolute; top: 1rem; left: 50%; transform: translateX(-50%) translateY(-10px);
                    background: #1e1e24; border: 1px solid var(--ws-border); border-radius: 8px; padding: 0.5rem;
                    display: flex; gap: 0.5rem; align-items: center; box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                    opacity: 0; pointer-events: none; transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1); z-index: 10;
                }
                .ws-editor-toolbar.is-active { opacity: 1; pointer-events: all; transform: translateX(-50%) translateY(0); }
                .ws-toolbar-lbl { font-size: 0.75rem; color: var(--ws-muted); font-weight: 600; margin: 0 0.5rem; }
                .ws-editor-toolbar button {
                    background: transparent; border: none; color: var(--ws-text); font-size: 0.8rem; font-weight: 500;
                    padding: 0.4rem 0.75rem; border-radius: 4px; display: flex; align-items: center; gap: 6px; cursor: pointer; transition: background 0.2s;
                }
                .ws-editor-toolbar button:hover { background: rgba(255,255,255,0.05); color: #818cf8; }

                .ws-rewrite-box { background: rgba(99, 102, 241, 0.05); border-bottom: 1px solid rgba(99, 102, 241, 0.2); overflow: hidden; }
                .ws-rewrite-header { padding: 0.75rem 1.5rem; display: flex; justify-content: space-between; align-items: center; background: rgba(0,0,0,0.2); border-bottom: 1px solid rgba(255,255,255,0.05); }
                .ws-rewrite-lbl { display: flex; align-items: center; gap: 8px; font-size: 0.8rem; font-weight: 600; }
                .ws-rewrite-actions { display: flex; gap: 0.5rem; }
                .ws-rewrite-actions button { display: flex; align-items: center; gap: 4px; font-size: 0.75rem; font-weight: 600; padding: 0.4rem 0.75rem; border-radius: 4px; cursor: pointer; border: none; }
                .ws-btn-reject { background: transparent; color: var(--ws-muted); }
                .ws-btn-reject:hover { background: rgba(255,255,255,0.05); color: #fff; }
                .ws-btn-accept { background: var(--ws-accent); color: #fff; }
                .ws-btn-accept:hover { background: #4f46e5; }
                .ws-rewrite-content { padding: 1.5rem; font-size: 0.95rem; line-height: 1.7; color: #a5b4fc; font-style: italic; }

                .ws-textarea-wrapper { flex: 1; position: relative; display: flex; }
                .ws-empty-state { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem; color: var(--ws-muted); text-align: center; padding: 2rem; pointer-events: none; }
                .ws-textarea {
                    flex: 1; width: 100%; background: transparent; border: none; color: var(--ws-text);
                    padding: 2rem; font-size: 1rem; line-height: 1.8; resize: none; outline: none; font-family: 'Inter', sans-serif;
                }
                .ws-streaming-indicator { position: absolute; bottom: 0; left: 0; height: 2px; width: 100%; background: linear-gradient(90deg, transparent, #6366f1, transparent); animation: ws-scan 2s infinite linear; opacity: 0.5; }

                .ws-editor-footer { padding: 1rem 2rem; border-top: 1px solid var(--ws-border); display: flex; justify-content: space-between; align-items: center; background: var(--ws-panel); }
                .ws-word-count { font-size: 0.8rem; color: var(--ws-muted); font-variant-numeric: tabular-nums; }
                .ws-btn-copy { background: transparent; border: 1px solid var(--ws-border); color: var(--ws-text); padding: 0.5rem 1rem; border-radius: 6px; font-size: 0.8rem; font-weight: 600; display: flex; align-items: center; gap: 6px; cursor: pointer; transition: all 0.2s; }
                .ws-btn-copy:hover:not(:disabled) { background: rgba(255,255,255,0.05); }
                .ws-btn-copy:disabled { opacity: 0.5; cursor: not-allowed; }

                /* Intelligence Column */
                .ws-intel-col { background: var(--ws-panel); display: flex; flex-direction: column; }
                .ws-intel-header { padding: 1.5rem; border-bottom: 1px solid var(--ws-border); display: flex; align-items: center; gap: 8px; }
                .ws-intel-header h3 { margin: 0; font-size: 0.9rem; font-weight: 700; color: var(--ws-text); text-transform: uppercase; letter-spacing: 0.05em; }
                
                .ws-intel-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5rem; padding: 2rem; text-align: center; color: var(--ws-muted); font-size: 0.85rem; }
                .ws-radar-spinner { width: 40px; height: 40px; border: 2px solid rgba(255,255,255,0.1); border-top-color: var(--ws-accent); border-radius: 50%; animation: ws-spin 1s infinite linear; }
                
                .ws-intel-content { padding: 2rem 1.5rem; display: flex; flex-direction: column; gap: 2rem; }
                .ws-score-ring { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
                .ws-ring-val { width: 100px; height: 100px; border-radius: 50%; border: 4px solid #10b981; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 800; color: #10b981; box-shadow: 0 0 20px rgba(16, 185, 129, 0.2); }
                .ws-ring-lbl { font-size: 0.8rem; font-weight: 600; color: var(--ws-muted); text-transform: uppercase; letter-spacing: 0.05em; }
                
                .ws-intel-metrics { display: flex; flex-direction: column; gap: 1rem; }
                .ws-metric { display: flex; justify-content: space-between; align-items: center; padding-bottom: 0.75rem; border-bottom: 1px dashed rgba(255,255,255,0.05); font-size: 0.85rem; }
                .ws-metric span { color: var(--ws-muted); }
                
                .ws-coaching-box { background: rgba(99, 102, 241, 0.05); border: 1px solid rgba(99, 102, 241, 0.15); border-radius: 8px; padding: 1.25rem; }
                .ws-coaching-box h4 { margin: 0 0 0.5rem 0; font-size: 0.85rem; font-weight: 700; color: #818cf8; display: flex; align-items: center; gap: 6px; }
                .ws-coaching-box p { margin: 0; font-size: 0.85rem; color: var(--ws-text); line-height: 1.5; }

                /* Animations */
                .ws-spin { animation: ws-spin 1s infinite linear; }
                .ws-pulse { animation: ws-pulse 1.5s infinite; }
                @keyframes ws-spin { 100% { transform: rotate(360deg); } }
                @keyframes ws-scan { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
                @keyframes ws-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

                /* Responsive */
                @media (max-width: 900px) {
                    .ws-grid { grid-template-columns: 1fr; }
                    .ws-intel-col { border-left: none; border-top: 1px solid var(--ws-border); }
                    .ws-inputs-row { flex-direction: column; align-items: stretch; }
                }
            `}</style>
        </div>
    );
}