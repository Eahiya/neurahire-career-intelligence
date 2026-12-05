import { motion } from "framer-motion";
import { Activity, AlertCircle, ArrowRight, FileText } from "lucide-react";

export default function ResumeEvolution({ compLoading, compMessage, compStatus, compareCurrId, comparePrevId, comparison, resume_timeline, setCompareCurrId, setComparePrevId }) {
  return (
    <>
      {/* ── RESUME EVOLUTION INSIGHTS ── */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
          padding: "2.5rem 2rem",
          borderRadius: "24px",
          marginBottom: "2.5rem"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Activity size={20} style={{ color: "#6366f1" }} />
              <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Resume Evolution Insights</h2>
            </div>
            <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>Compare different versions of your resume to isolate skills growth and alignment improvements.</p>
          </div>

          {/* Version Selectors */}
          {resume_timeline.length >= 2 && (
            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <div>
                <label style={{ fontSize: "0.75rem", color: "#71717a", display: "block", marginBottom: "0.25rem" }}>Base Version</label>
                <select 
                  value={comparePrevId} 
                  onChange={e => setComparePrevId(e.target.value)}
                  style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}
                >
                  {resume_timeline.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>
              <span style={{ color: "#71717a", fontSize: "0.85rem", marginTop: "1rem" }}>vs</span>
              <div>
                <label style={{ fontSize: "0.75rem", color: "#71717a", display: "block", marginBottom: "0.25rem" }}>Active Version</label>
                <select 
                  value={compareCurrId} 
                  onChange={e => setCompareCurrId(e.target.value)}
                  style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}
                >
                  {resume_timeline.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {compLoading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#71717a" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
              <Activity size={24} style={{ color: "#6366f1" }} />
              <span>Analyzing version evolution...</span>
            </div>
          </div>
        ) : compStatus === "no_history" || resume_timeline.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem 1.5rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
            <FileText size={32} style={{ color: "#71717a", marginBottom: "1rem" }} />
            <p style={{ color: "#a1a1aa", fontSize: "0.95rem", margin: "0 0 0.5rem" }}>No resume history detected.</p>
            <p style={{ color: "#71717a", fontSize: "0.85rem", margin: 0 }}>Upload your first resume to enable smart comparative insights!</p>
          </div>
        ) : compStatus === "single_version" || resume_timeline.length === 1 ? (
          <div style={{ textAlign: "center", padding: "3rem 1.5rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
            <FileText size={32} style={{ color: "#6366f1", marginBottom: "1rem" }} />
            <p style={{ color: "#a1a1aa", fontSize: "0.95rem", margin: "0 0 0.5rem" }}>
              You have uploaded 1 resume version: <strong style={{ color: "#fff" }}>{resume_timeline[0]?.name}</strong>
            </p>
            <p style={{ color: "#71717a", fontSize: "0.85rem", margin: 0 }}>
              Upload another version in the Analyzer to trace your skills evolution and ATS growth over time!
            </p>
          </div>
        ) : compStatus === "identical_versions" ? (
          <div style={{ textAlign: "center", padding: "3rem 1.5rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
            <AlertCircle size={32} style={{ color: "#f59e0b", marginBottom: "1rem" }} />
            <p style={{ color: "#a1a1aa", fontSize: "0.95rem", margin: "0 0 0.5rem" }}>Comparing Identical Versions</p>
            <p style={{ color: "#71717a", fontSize: "0.85rem", margin: 0 }}>
              {compMessage || "Select two different resume versions to compare. (Comparing identical versions yields no progress changes)."}
            </p>
          </div>
        ) : comparison ? (
          <div>
            {/* Score Delta & Growth Stat Row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
              <div style={{ background: "rgba(99,102,241,0.03)", border: "1px solid rgba(99,102,241,0.1)", padding: "1.5rem", borderRadius: "16px", textAlign: "center" }}>
                <div style={{ fontSize: "2rem", fontWeight: "800", color: comparison.growth_delta >= 0 ? "#10b981" : "#ef4444" }}>
                  {comparison.growth_delta >= 0 ? `+${comparison.growth_delta}%` : `${comparison.growth_delta}%`}
                </div>
                <div style={{ fontSize: "0.85rem", color: "#71717a", marginTop: "0.25rem" }}>Career Readiness Growth</div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", padding: "1.5rem", borderRadius: "16px" }}>
                <div style={{ color: "#71717a", fontSize: "0.8rem", textTransform: "uppercase" }}>ATS Score Change</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginTop: "0.5rem" }}>
                  <span style={{ fontSize: "1.5rem", fontWeight: "700", color: "#a1a1aa" }}>{Math.round(comparison.previous_ats)}%</span>
                  <span style={{ color: "#71717a" }}>→</span>
                  <span style={{ fontSize: "1.75rem", fontWeight: "800", color: "#fff" }}>{Math.round(comparison.current_ats)}%</span>
                </div>
              </div>

              <div style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", padding: "1.5rem", borderRadius: "16px" }}>
                <div style={{ color: "#71717a", fontSize: "0.8rem", textTransform: "uppercase" }}>Primary Role Transition</div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
                  <span style={{ background: "rgba(255,255,255,0.05)", padding: "0.25rem 0.5rem", borderRadius: "6px", fontSize: "0.85rem" }}>
                    {comparison.previous_role}
                  </span>
                  <ArrowRight size={14} style={{ color: "#6366f1" }} />
                  <span style={{ background: "rgba(99,102,241,0.1)", color: "#a5b4fc", padding: "0.25rem 0.5rem", borderRadius: "6px", fontSize: "0.85rem", fontWeight: "600" }}>
                    {comparison.current_role}
                  </span>
                </div>
              </div>
            </div>

            {/* Skills Delta grid */}
            <div className="cp-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", marginBottom: "2rem" }}>
              <div>
                <h4 style={{ color: "#10b981", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                  ✅ New Skills Added
                </h4>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {comparison.added_skills && comparison.added_skills.length > 0 ? (
                    comparison.added_skills.map((skill, idx) => (
                      <span key={idx} style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#a7f3d0", padding: "0.3rem 0.75rem", borderRadius: "8px", fontSize: "0.8rem" }}>
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: "#71717a", fontSize: "0.85rem" }}>No brand new skills identified.</span>
                  )}
                </div>
              </div>

              <div>
                <h4 style={{ color: "#6366f1", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                  🎯 Target Gaps Resolved
                </h4>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {comparison.resolved_gaps && comparison.resolved_gaps.length > 0 ? (
                    comparison.resolved_gaps.map((gap, idx) => (
                      <span key={idx} style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", color: "#c7d2fe", padding: "0.3rem 0.75rem", borderRadius: "8px", fontSize: "0.8rem" }}>
                        {gap}
                      </span>
                    ))
                  ) : (
                    <span style={{ color: "#71717a", fontSize: "0.85rem" }}>No gaps resolved yet. Complete recommended actions to resolve gaps.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Version Improvement Cards */}
            <div>
              <h4 style={{ color: "#fff", fontSize: "1rem", fontWeight: "600", marginBottom: "1rem" }}>Structural Version Improvements</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {comparison.improvements && comparison.improvements.map((imp, idx) => (
                  <div key={idx} style={{ background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", padding: "1rem 1.25rem", borderRadius: "12px", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#6366f1" }} />
                    <p style={{ color: "#d1d5db", fontSize: "0.9rem", margin: 0 }}>{imp}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "3rem 1rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
            <FileText size={32} style={{ color: "#71717a", marginBottom: "1rem" }} />
            <p style={{ color: "#71717a", margin: 0 }}>Upload more resume versions to unlock comparison insights automatically.</p>
          </div>
        )}
      </motion.section>
    </>
  );
}
