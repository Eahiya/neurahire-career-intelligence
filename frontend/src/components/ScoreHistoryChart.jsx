import React, { useState, useEffect } from "react";
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";
import { TrendingUp, Sparkles } from "lucide-react";

// Custom tooltip bubble
function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={{
            background: "rgba(15,15,26,0.92)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px",
            padding: "0.8rem 1rem",
            fontSize: "0.82rem",
            backdropFilter: "blur(12px)",
            fontFamily: "'Inter', sans-serif",
            display: "flex",
            flexDirection: "column",
            gap: "4px"
        }}>
            <p style={{ color: "rgba(255,255,255,0.45)", margin: 0, marginBottom: "4px", fontWeight: "600" }}>{label}</p>
            {payload.map((item, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "8px", justifyContent: "space-between" }}>
                    <span style={{ color: item.color, fontWeight: "500" }}>{item.name}:</span>
                    <span style={{ color: "#fff", fontWeight: "700" }}>{item.value}%</span>
                </div>
            ))}
        </div>
    );
}

export default function ScoreHistoryChart({ records = [] }) {
    const [range, setRange] = useState("Weekly");
    // Render the chart only after mount so ResponsiveContainer measures a
    // laid-out (non-zero) container — avoids recharts' width(-1)/height(-1) warning.
    const [mounted, setMounted] = useState(false);
    useEffect(() => { setMounted(true); }, []);

    // Build base chart data mapping multiple metrics — real values only,
    // no fabricated substitutes for missing scores.
    const baseData = records.map((r, i) => {
        const atsVal = Math.round(Number(r.ats_score) || 0);
        const matchVal = Math.round(Number(r.ai_score) || 0);
        const relVal = Math.round((atsVal + matchVal) / 2);
        
        return {
            name: r.resume_name
                ? r.resume_name.replace(".pdf", "").slice(0, 12)
                : `#${i + 1}`,
            "ATS Relevance": atsVal,
            "Job-Match Accuracy": matchVal,
            "AI Relevance": relVal,
            date: r.created_at
                ? new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
                : "",
        };
    });

    // Simulated/Real range filtering
    let data = [...baseData];
    if (range === "Weekly") {
        data = baseData.slice(-5);
    } else if (range === "Monthly") {
        data = baseData.slice(-10);
    } else {
        data = baseData; // All-Time
    }

    // Not enough data — show empty state
    if (baseData.length < 2) {
        return (
            <div className="sch-empty" style={{ padding: "4rem 2rem", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px" }}>
                <TrendingUp size={32} style={{ color: "#71717a" }} />
                <p style={{ color: "#71717a", fontSize: "0.85rem" }}>Upload at least 2 profile analyses to generate score trend maps.</p>
            </div>
        );
    }

    // Delta calculations for narrative — real values, no invented baselines.
    const firstAts = data[0]?.["ATS Relevance"] ?? 0;
    const lastAts = data[data.length - 1]?.["ATS Relevance"] ?? 0;
    const deltaATS = lastAts - firstAts;

    const firstMatch = data[0]?.["Job-Match Accuracy"] ?? 0;
    const lastMatch = data[data.length - 1]?.["Job-Match Accuracy"] ?? 0;
    const deltaMatch = lastMatch - firstMatch;

    return (
        <div className="sch-wrap" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            
            {/* Header controls inside chart */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                <div style={{ display: "flex", gap: "1.5rem" }}>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ fontSize: "0.68rem", textTransform: "uppercase", color: "#71717a", fontWeight: "600" }}>Latest ATS</span>
                        <strong style={{ fontSize: "1.25rem", color: "#6366f1", fontWeight: "800" }}>{lastAts}%</strong>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column" }}>
                        <span style={{ fontSize: "0.68rem", textTransform: "uppercase", color: "#71717a", fontWeight: "600" }}>Job-Match</span>
                        <strong style={{ fontSize: "1.25rem", color: "#10b981", fontWeight: "800" }}>{lastMatch}%</strong>
                    </div>
                </div>

                {/* Range selectors */}
                <div style={{ display: "flex", gap: "4px", background: "rgba(255,255,255,0.02)", padding: "2px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.05)" }}>
                    {["Weekly", "Monthly", "All-Time"].map((r) => (
                        <button
                          key={r}
                          onClick={() => setRange(r)}
                          style={{
                            background: range === r ? "rgba(255,255,255,0.05)" : "transparent",
                            border: "none",
                            color: range === r ? "#fff" : "#71717a",
                            fontSize: "0.72rem",
                            fontWeight: "600",
                            padding: "4px 10px",
                            borderRadius: "6px",
                            cursor: "pointer"
                          }}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>

            {/* Recharts Area/Line graph - 420px height */}
            <div style={{ height: "420px", width: "100%", position: "relative" }}>
                {mounted && (
                <ResponsiveContainer width="99%" height="100%" minWidth={1} minHeight={1}>
                    <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                            <linearGradient id="atsGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="matchGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="aiGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.1}/>
                                <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                        <XAxis 
                            dataKey="name" 
                            tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)" }} 
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis 
                            domain={[0, 100]} 
                            tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)" }} 
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(v) => `${v}%`}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend 
                            verticalAlign="top" 
                            height={36} 
                            iconType="circle"
                            iconSize={6}
                            wrapperStyle={{ fontSize: "0.75rem", paddingBottom: "10px" }}
                        />
                        <Area 
                            type="monotone" 
                            dataKey="ATS Relevance" 
                            stroke="#6366f1" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#atsGrad)" 
                        />
                        <Area 
                            type="monotone" 
                            dataKey="Job-Match Accuracy" 
                            stroke="#10b981" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#matchGrad)" 
                        />
                        <Area 
                            type="monotone" 
                            dataKey="AI Relevance" 
                            stroke="#a855f7" 
                            strokeWidth={2}
                            fillOpacity={1} 
                            fill="url(#aiGrad)" 
                        />
                    </AreaChart>
                </ResponsiveContainer>
                )}
            </div>

            {/* Narrative Growth Insight Block — direction-aware, no fake positivity */}
            <div style={{ background: "rgba(99,102,241,0.04)", border: "1px solid rgba(99,102,241,0.1)", borderRadius: "16px", padding: "1.25rem", display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <span style={{ fontSize: "1.25rem" }}>{deltaATS > 0 ? "📈" : deltaATS < 0 ? "📉" : "📊"}</span>
                <div>
                    <h4 style={{ fontSize: "0.85rem", fontWeight: "700", color: "#fff", margin: "0 0 4px 0" }}>Narrative Growth Insight</h4>
                    <p style={{ margin: 0, fontSize: "0.78rem", color: "#a1a1aa", lineHeight: "1.45" }}>
                        {deltaATS > 0 ? (
                            <>Your career profile is trending upward. <strong>ATS Relevance</strong> grew by +{deltaATS}% over the selected timeframe — keep the optimizations that got you here active.</>
                        ) : deltaATS < 0 ? (
                            <>Your <strong>ATS Relevance</strong> dropped by {deltaATS}% over the selected timeframe. Revisit your most recent resume changes — the earlier versions scored higher.</>
                        ) : (
                            <>Your <strong>ATS Relevance</strong> held steady over the selected timeframe. Try targeted keyword and impact-metric optimizations to push the score higher.</>
                        )}
                    </p>
                </div>
            </div>

        </div>
    );
}
