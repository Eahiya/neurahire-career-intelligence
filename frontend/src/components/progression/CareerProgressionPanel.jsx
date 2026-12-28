// Career health, the AI strategist report and suggested missions.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Activity, Target, Zap, Clock, ShieldCheck, CheckCircle2 } from "lucide-react";
import { fetchCareerHealth, fetchMissionsStream, fetchWeeklyReportStream } from "../../services/careerProgressionAiService";
import "./progression.css";

const rise = (delay = 0) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { delay } });

function Skeleton({ lines = 3 }) {
    return (
        <div className="pg-skeleton" aria-hidden>
            {Array.from({ length: lines }, (_, i) => <span key={i} style={{ width: `${90 - i * 10}%` }} />)}
        </div>
    );
}

export default function CareerProgressionPanel() {
    const [health, setHealth] = useState(null);
    const [missions, setMissions] = useState(null);
    const [report, setReport] = useState(null);
    const [loadingHealth, setLoadingHealth] = useState(true);
    const [streamingMissions, setStreamingMissions] = useState(true);
    const [streamingReport, setStreamingReport] = useState(true);

    useEffect(() => {
        fetchCareerHealth().then(data => {
            setHealth(data);
            setLoadingHealth(false);
        });

        // Wait for the final object so the missions list doesn't flash while streaming.
        fetchMissionsStream(
            () => {},
            (finalObj) => {
                setMissions(finalObj.missions || []);
                setStreamingMissions(false);
            },
            (err) => {
                console.error("Missions err", err);
                setStreamingMissions(false);
            }
        );

        fetchWeeklyReportStream(
            () => {},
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

    return (
        <div className="pg-stack">
            <div className="cp-top-row">
                <motion.section className="pg-card" {...rise(0)} aria-label="Career health">
                    <h3 className="pg-title"><Activity size={16} /> Career health</h3>
                    {loadingHealth ? (
                        <Skeleton lines={2} />
                    ) : (
                        <div className="pg-score">
                            <span className={`pg-score-num${hasScore ? "" : " is-empty"}`}>{hasScore ? health.health_score : "—"}</span>
                            <span className="pg-score-of">/100</span>
                        </div>
                    )}
                    {!loadingHealth && !health && (
                        <p className="pg-muted">Health score unavailable right now. Refresh to try again.</p>
                    )}
                    {!loadingHealth && needsAnalysis && (
                        <p className="pg-muted">Check a resume to see your career health.</p>
                    )}
                    {!loadingHealth && hasScore && (
                        <div className="pg-rows">
                            <div className="pg-row"><span>ATS score</span><strong>{health.breakdown?.ats}</strong></div>
                            <div className="pg-row"><span>Profile complete</span><strong>{health.breakdown?.completeness}%</strong></div>
                            <div className="pg-row"><span>Skill match</span><strong>{health.breakdown?.market_relevance}</strong></div>
                        </div>
                    )}
                </motion.section>

                <motion.section className="pg-card" {...rise(0.1)} aria-label="AI strategist report">
                    <h3 className="pg-title"><Zap size={16} /> AI strategist report</h3>
                    {streamingReport && !report ? (
                        <Skeleton />
                    ) : (
                        <>
                            <p className="pg-text">{report?.summary || "Career insights temporarily unavailable."}</p>
                            {report?.highlights?.length > 0 && (
                                <ul className="pg-list">
                                    {report.highlights.map((hl, idx) => (
                                        <li key={idx}><CheckCircle2 size={14} /> <span>{hl}</span></li>
                                    ))}
                                </ul>
                            )}
                            {report?.next_focus && (
                                <div className="pg-focus"><Target size={14} /> <span><strong>Focus:</strong> {report.next_focus}</span></div>
                            )}
                        </>
                    )}
                </motion.section>
            </div>

            <motion.section {...rise(0.2)} aria-label="Career missions">
                <h3 className="pg-title"><ShieldCheck size={16} /> Career missions</h3>
                <div className="pg-missions">
                    {streamingMissions && !missions ? (
                        [1, 2, 3].map(i => <div key={i} className="pg-skeleton-block" aria-hidden />)
                    ) : missions && missions.length > 0 ? (
                        missions.map((mission, idx) => (
                            <div key={idx} className="pg-card pg-mission">
                                <div className="pg-mission-head">
                                    <h4>{mission.title}</h4>
                                    {mission.impact && (
                                        <span className={`pg-tag${mission.impact === "High" ? " is-high" : ""}`}>{mission.impact} impact</span>
                                    )}
                                </div>
                                <p>{mission.reason}</p>
                                {mission.estimated_time && (
                                    <div className="pg-mission-time"><Clock size={12} /> About {mission.estimated_time}</div>
                                )}
                            </div>
                        ))
                    ) : (
                        <p className="pg-muted" style={{ gridColumn: "1 / -1", marginTop: 0 }}>
                            No missions right now. They appear once the AI has your latest resume check.
                        </p>
                    )}
                </div>
            </motion.section>
        </div>
    );
}
