import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Plus, Target } from "lucide-react";

export default function CareerGoals({ goals, goalsLoading, handleCreateGoal, newGoalDeadline, newGoalRole, newGoalScore, setNewGoalDeadline, setNewGoalRole, setNewGoalScore, setShowGoalForm, showGoalForm }) {
  return (
    <>
      {/* ── Career Goals Tracker ── */}
      <motion.section 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25 }}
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
              <Target size={20} style={{ color: "#10b981" }} />
              <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Career Goals Tracker</h2>
            </div>
            <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>Define specific role targets, compatibility scores, and deadlines to monitor automated roadmap health.</p>
          </div>

          <button 
            onClick={() => setShowGoalForm(!showGoalForm)}
            style={{ 
              background: "linear-gradient(90deg, #10b981, #059669)", 
              border: "none", 
              color: "#fff", 
              padding: "0.5rem 1.25rem", 
              borderRadius: "10px", 
              fontSize: "0.9rem", 
              fontWeight: "600",
              display: "flex",
              alignItems: "center",
              gap: "0.35rem",
              cursor: "pointer",
              boxShadow: "0 0 12px rgba(16,185,129,0.2)"
            }}
          >
            <Plus size={16} /> Define Goal
          </button>
        </div>

        {/* Goal Definition Form */}
        <AnimatePresence>
          {showGoalForm && (
            <motion.form 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={handleCreateGoal}
              style={{ 
                background: "rgba(255,255,255,0.01)", 
                border: "1px solid rgba(255,255,255,0.04)", 
                padding: "1.5rem", 
                borderRadius: "16px",
                marginBottom: "2rem",
                overflow: "hidden"
              }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", color: "#71717a", marginBottom: "0.35rem" }}>Target Role</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Senior Machine Learning Engineer" 
                    value={newGoalRole} 
                    onChange={e => setNewGoalRole(e.target.value)}
                    required
                    style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem", width: "100%", fontSize: "0.9rem" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", color: "#71717a", marginBottom: "0.35rem" }}>Target Score (80-99)</label>
                  <input 
                    type="number" 
                    min="80" 
                    max="99" 
                    value={newGoalScore} 
                    onChange={e => setNewGoalScore(Number(e.target.value))}
                    style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem", width: "100%", fontSize: "0.9rem" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", color: "#71717a", marginBottom: "0.35rem" }}>Target Deadline</label>
                  <input 
                    type="date" 
                    value={newGoalDeadline} 
                    onChange={e => setNewGoalDeadline(e.target.value)}
                    style={{ background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem", width: "100%", fontSize: "0.9rem" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1rem" }}>
                <button 
                  type="button" 
                  onClick={() => setShowGoalForm(false)}
                  style={{ background: "transparent", border: "none", color: "#71717a", fontSize: "0.9rem", cursor: "pointer" }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  style={{ background: "#10b981", border: "none", color: "#fff", padding: "0.4rem 1rem", borderRadius: "6px", fontSize: "0.9rem", fontWeight: "600", cursor: "pointer" }}
                >
                  Create Target
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {goalsLoading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#71717a" }}>Synchronizing target roadmap...</div>
        ) : goals.length > 0 ? (
          <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))" }}>
            {goals.map((goal, idx) => {
              const getHealthColor = (status) => {
                switch (status) {
                  case "Completed": return { bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)", text: "#34d399" };
                  case "Accelerating": return { bg: "rgba(99,102,241,0.1)", border: "rgba(99,102,241,0.2)", text: "#818cf8" };
                  case "Behind": return { bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.2)", text: "#f87171" };
                  default: return { bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.2)", text: "#fbbf24" };
                }
              };
              const hc = getHealthColor(goal.status);
              return (
                <div key={idx} style={{ 
                  background: "rgba(255,255,255,0.01)", 
                  border: "1px solid rgba(255,255,255,0.03)", 
                  padding: "1.75rem", 
                  borderRadius: "20px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between"
                }}>
                  <div>
                    {/* Card Header */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "1.25rem" }}>
                      <div>
                        <h4 style={{ color: "#fff", margin: 0, fontSize: "1.2rem", fontWeight: "700" }}>{goal.target_role}</h4>
                        <span style={{ color: "#71717a", fontSize: "0.75rem" }}>
                          Deadline: {goal.deadline ? new Date(goal.deadline).toLocaleDateString() : "TBD"}
                        </span>
                      </div>
                      <span style={{ 
                        background: hc.bg, 
                        border: `1px solid ${hc.border}`, 
                        color: hc.text, 
                        padding: "0.3rem 0.65rem", 
                        borderRadius: "999px", 
                        fontSize: "0.75rem", 
                        fontWeight: "bold" 
                      }}>
                        {goal.status}
                      </span>
                    </div>

                    {/* Progress Stats */}
                    <div className="cp-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                      <div style={{ background: "rgba(255,255,255,0.01)", padding: "0.75rem 1rem", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.02)" }}>
                        <span style={{ fontSize: "0.75rem", color: "#71717a" }}>Current Score</span>
                        <div style={{ fontSize: "1.3rem", fontWeight: "700", color: "#fff", marginTop: "0.15rem" }}>{Math.round(goal.current_score)}%</div>
                      </div>
                      <div style={{ background: "rgba(255,255,255,0.01)", padding: "0.75rem 1rem", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.02)" }}>
                        <span style={{ fontSize: "0.75rem", color: "#71717a" }}>Target Score</span>
                        <div style={{ fontSize: "1.3rem", fontWeight: "700", color: "#10b981", marginTop: "0.15rem" }}>{Math.round(goal.target_score)}%</div>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div style={{ marginBottom: "1.5rem" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "#a1a1aa", marginBottom: "0.35rem" }}>
                        <span>Target Progression</span>
                        <span>{goal.completion_pct}%</span>
                      </div>
                      <div style={{ width: "100%", height: "6px", background: "rgba(255,255,255,0.06)", borderRadius: "3px" }}>
                        <div style={{ width: `${goal.completion_pct}%`, height: "100%", background: "linear-gradient(90deg, #10b981, #059669)", borderRadius: "3px" }} />
                      </div>
                    </div>

                    {/* Remaining Gaps */}
                    <div style={{ marginBottom: "1.5rem" }}>
                      <h5 style={{ color: "#fff", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Remaining Technical Gaps</h5>
                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
                        {goal.remaining_gaps && goal.remaining_gaps.map((gap, gIdx) => (
                          <span key={gIdx} style={{ background: "rgba(255,255,255,0.04)", padding: "0.25rem 0.5rem", borderRadius: "6px", fontSize: "0.75rem", color: "#a1a1aa" }}>
                            {gap}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Milestones Bullets */}
                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: "1.25rem" }}>
                    <h5 style={{ color: "#fff", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>Roadmap Milestones</h5>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {goal.milestones && goal.milestones.map((m, mIdx) => (
                        <div key={mIdx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                            <CheckCircle2 size={14} style={{ color: m.status === "Completed" ? "#10b981" : "#71717a" }} />
                            <span style={{ fontSize: "0.8rem", color: m.status === "Completed" ? "#fff" : "#71717a" }}>{m.title}</span>
                          </div>
                          <span style={{ fontSize: "0.75rem", color: "#71717a" }}>{m.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "4rem 1rem", border: "1px dashed rgba(255,255,255,0.08)", borderRadius: "16px" }}>
            <Target size={36} style={{ color: "#71717a", marginBottom: "1rem" }} />
            <p style={{ color: "#71717a", margin: 0, fontSize: "0.95rem" }}>No active goals tracked yet. Click "Define Goal" to specify your target role!</p>
          </div>
        )}
      </motion.section>
    </>
  );
}
