// frontend/src/components/progression/CareerProgressionPanel.jsx
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Activity, Target, Zap, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { fetchCareerHealth, fetchMissionsStream, fetchWeeklyReportStream } from "../../services/careerProgressionAiService";

export default function CareerProgressionPanel() {
    const [health, setHealth] = useState(null);
    const [missions, setMissions] = useState(null);
    const [report, setReport] = useState(null);
    const [loadingHealth, setLoadingHealth] = useState(true);
    const [streamingMissions, setStreamingMissions] = useState(true);
    const [streamingReport, setStreamingReport] = useState(true);

    useEffect(() => {
        // Fetch Health Score
        fetchCareerHealth().then(data => {
            setHealth(data);
            setLoadingHealth(false);
        });

        // Fetch Missions Stream
        fetchMissionsStream(
            () => {}, // ignore chunk for now, wait for final obj for missions to avoid weird list flashing
            (finalObj) => {
                setMissions(finalObj.missions || []);
                setStreamingMissions(false);
            },
            (err) => {
                console.error("Missions err", err);
                setStreamingMissions(false);
            }
        );

        // Fetch Weekly Report Stream
        fetchWeeklyReportStream(
            () => {}, // ignore chunk
            (finalObj) => {
                setReport(finalObj);
                setStreamingReport(false);
            },
            (err) => {
                console.error("Report err", err);
                setStreamingReport(false);
            }
        );
    }, []);

    // needs_analysis: no resume checked yet, so there is no score to show.
    const needsAnalysis = Boolean(health?.needs_analysis);
    const hasScore = Boolean(health) && !needsAnalysis && health.health_score != null;
    const healthScore = hasScore ? health.health_score : 0;
    const isExcellent = healthScore >= 80;

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem", marginBottom: "2rem" }}>
            
            {/* Top Row: Health & Report */}
            <div className="cp-top-row">
                
                {/* Health Score Widget */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ background: "rgba(15, 23, 42, 0.6)", borderRadius: "16px", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.05)", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: "-50%", right: "-50%", width: "200%", height: "200%", background: isExcellent ? "radial-gradient(circle at 80% 20%, rgba(16, 185, 129, 0.05), transparent 50%)" : "radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.05), transparent 50%)", pointerEvents: "none" }} />
                    <h3 style={{ color: "#f8fafc", fontSize: "0.9rem", fontWeight: "600", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <Activity size={16} color="#818cf8" /> Career Health
                    </h3>
                    <div style={{ marginTop: "1rem", display: "flex", alignItems: "baseline", gap: "0.5rem" }}>
                        {loadingHealth ? (
                            <div style={{ width: "80px", height: "48px", background: "rgba(255,255,255,0.05)", borderRadius: "8px", animation: "pulse 2s infinite" }} />
                        ) : (
                            <span style={{ fontSize: "3rem", fontWeight: "800", color: hasScore ? "#fff" : "#64748b", letterSpacing: "-0.05em", lineHeight: "1" }}>{hasScore ? healthScore : "—"}</span>
                        )}
                        <span style={{ color: "#94a3b8", fontSize: "0.9rem" }}>/ 100</span>
                    </div>
                    {!loadingHealth && !health && (
                        <p style={{ marginTop: "0.75rem", fontSize: "0.75rem", color: "#94a3b8" }}>
                            Health score unavailable right now — refresh to retry.
                        </p>
                    )}
                    {!loadingHealth && needsAnalysis && (
                        <p style={{ marginTop: "0.75rem", fontSize: "0.75rem", color: "#94a3b8" }}>
                            Check a resume to see your career health.
                        </p>
                    )}
                    {!loadingHealth && hasScore && (
                        <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#cbd5e1" }}>
                                <span>Market Relevance</span>
                                <span style={{ fontWeight: "600" }}>{health?.breakdown?.market_relevance}%</span>
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#cbd5e1" }}>
                                <span>ATS Alignment</span>
                                <span style={{ fontWeight: "600" }}>{health?.breakdown?.ats}%</span>
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Weekly Report Widget */}
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: "rgba(15, 23, 42, 0.6)", borderRadius: "16px", padding: "1.5rem", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <h3 style={{ color: "#f8fafc", fontSize: "0.9rem", fontWeight: "600", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                        <Zap size={16} color="#fbbf24" /> AI Strategist Report
                    </h3>
                    {streamingReport && !report ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                            <div style={{ height: "12px", width: "90%", background: "rgba(255,255,255,0.05)", borderRadius: "4px", animation: "pulse 2s infinite" }} />
                            <div style={{ height: "12px", width: "70%", background: "rgba(255,255,255,0.05)", borderRadius: "4px", animation: "pulse 2s infinite" }} />
                            <div style={{ height: "12px", width: "80%", background: "rgba(255,255,255,0.05)", borderRadius: "4px", animation: "pulse 2s infinite" }} />
                        </div>
                    ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                            <p style={{ margin: 0, fontSize: "0.85rem", color: "#e2e8f0", lineHeight: "1.6" }}>
                                {report?.summary || "Career insights temporarily unavailable."}
                            </p>
                            {report?.highlights && report.highlights.length > 0 && (
                                <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                                    {report.highlights.map((hl, idx) => (
                                        <li key={idx} style={{ fontSize: "0.8rem", color: "#cbd5e1", display: "flex", gap: "0.5rem", alignItems: "flex-start" }}>
                                            <CheckCircle2 size={14} color="#34d399" style={{ marginTop: "2px", flexShrink: 0 }} />
                                            <span>{hl}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {report?.next_focus && (
                                <div style={{ background: "rgba(99, 102, 241, 0.1)", border: "1px solid rgba(99, 102, 241, 0.2)", padding: "0.75rem", borderRadius: "8px", fontSize: "0.8rem", color: "#e0e7ff", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                    <Target size={14} /> <span style={{ fontWeight: "600" }}>Focus:</span> {report.next_focus}
                                </div>
                            )}
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Missions Row */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <h3 style={{ color: "#f8fafc", fontSize: "0.9rem", fontWeight: "600", margin: "0 0 1rem 0", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <ShieldCheck size={16} color="#38bdf8" /> Active Career Missions
                </h3>
                
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
                    {streamingMissions && !missions ? (
                        [1, 2, 3].map(i => (
                            <div key={i} style={{ background: "rgba(15, 23, 42, 0.4)", borderRadius: "12px", padding: "1.25rem", border: "1px solid rgba(255,255,255,0.02)", height: "120px", animation: "pulse 2s infinite" }} />
                        ))
                    ) : missions && missions.length > 0 ? (
                        missions.map((mission, idx) => (
                            <div key={idx} style={{ background: "rgba(15, 23, 42, 0.6)", borderRadius: "12px", padding: "1.25rem", border: "1px solid rgba(255,255,255,0.05)", display: "flex", flexDirection: "column", gap: "0.75rem", transition: "transform 0.2s, border-color 0.2s", cursor: "pointer" }} onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(56, 189, 248, 0.3)"} onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                    <h4 style={{ color: "#e0e7ff", fontSize: "0.85rem", fontWeight: "600", margin: 0, lineHeight: "1.4" }}>{mission.title}</h4>
                                    <span style={{ fontSize: "0.65rem", padding: "0.15rem 0.4rem", background: mission.impact === 'High' ? "rgba(251, 191, 36, 0.1)" : "rgba(255,255,255,0.05)", color: mission.impact === 'High' ? "#fbbf24" : "#94a3b8", borderRadius: "4px", border: "1px solid rgba(255,255,255,0.05)", whiteSpace: "nowrap" }}>
                                        {mission.impact} Impact
                                    </span>
                                </div>
                                <p style={{ color: "#94a3b8", fontSize: "0.75rem", margin: 0, lineHeight: "1.5" }}>
                                    {mission.reason}
                                </p>
                                <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: "0.4rem", color: "#64748b", fontSize: "0.7rem" }}>
                                    <Clock size={12} /> Est. {mission.estimated_time}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p style={{ color: "#64748b", fontSize: "0.85rem", gridColumn: "1 / -1" }}>No active missions currently.</p>
                    )}
                </div>
            </motion.div>
        </div>
    );
}
