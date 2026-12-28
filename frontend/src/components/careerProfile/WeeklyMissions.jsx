import { motion } from "framer-motion";
import { CheckCircle2, Target } from "lucide-react";

export default function WeeklyMissions({ adaptiveSignals, handleCompleteMission, missions, missionsLoading }) {
  return (
    <>
      {/* ── Weekly Mission Center (Day 25) ── */}
      <motion.section 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.14 }}
        style={{ 
          background: "rgba(255,255,255,0.02)", 
          border: "1px solid rgba(255,255,255,0.06)", 
          padding: "2.5rem 2rem", 
          borderRadius: "24px",
          marginBottom: "2.5rem"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Target size={20} style={{ color: "#818cf8" }} />
              <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Weekly Mission Center</h2>
            </div>
            <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>
              Time-boxed actionable achievements powered by your AI career coach to bridge target role gaps.
            </p>
          </div>
          {missions.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <span style={{ fontSize: "0.85rem", color: "#a1a1aa" }}>
                Weekly Progress: {missions.filter(m => m.completed).length} / {missions.length}
              </span>
              <div style={{ width: "120px", height: "8px", background: "rgba(255,255,255,0.06)", borderRadius: "99px", overflow: "hidden" }}>
                <div style={{ width: `${(missions.filter(m => m.completed).length / missions.length) * 100}%`, height: "100%", background: "#818cf8", transition: "width 0.4s ease" }} />
              </div>
            </div>
          )}
        </div>

        {/* Adaptive Learning Signals Header Bar (Day 26 Feature) */}
        {adaptiveSignals && (
          <div 
            style={{
              background: "rgba(129,140,248,0.03)",
              border: "1px solid rgba(129,140,248,0.15)",
              borderRadius: "16px",
              padding: "1.25rem 1.5rem",
              marginBottom: "2rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "1.5rem",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <div style={{ flex: "1 1 450px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
                <span style={{ background: "rgba(129,140,248,0.15)", color: "#a5b4fc", fontSize: "0.75rem", fontWeight: "700", padding: "0.25rem 0.5rem", borderRadius: "99px", textTransform: "uppercase" }}>
                  AI Adaptive Engine
                </span>
                <span style={{ color: "#fff", fontSize: "0.95rem", fontWeight: "600" }}>
                  Learning Persona: {adaptiveSignals.learning_style}
                </span>
              </div>
              <p style={{ color: "#a1a1aa", fontSize: "0.85rem", margin: 0, lineHeight: "1.4" }}>
                🧠 <strong style={{ color: "#d1d5db" }}>Coach Analysis:</strong> {adaptiveSignals.persona}
              </p>
            </div>

            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ textAlign: "right" }}>
                <span style={{ display: "block", fontSize: "0.75rem", color: "#71717a", textTransform: "uppercase", fontWeight: "700" }}>
                  Coaching Focus
                </span>
                <span style={{ fontSize: "0.9rem", color: "#f4f4f5", fontWeight: "600" }}>
                  {adaptiveSignals.engagement_focus}
                </span>
              </div>
              <div style={{ width: "1px", height: "30px", background: "rgba(255,255,255,0.08)" }} />
              <div style={{ textAlign: "right" }}>
                <span style={{ display: "block", fontSize: "0.75rem", color: "#71717a", textTransform: "uppercase", fontWeight: "700" }}>
                  Dynamic Adaptation
                </span>
                <span style={{ fontSize: "0.9rem", color: "#a5b4fc", fontWeight: "600" }}>
                  {adaptiveSignals.recommendation_adjustments}
                </span>
              </div>
            </div>
          </div>
        )}

        {missionsLoading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "#71717a" }}>Indexing weekly micro-targets...</div>
        ) : missions.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "#71717a", background: "rgba(255,255,255,0.01)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.03)" }}>
            No active weekly missions generated. Complete a target role goal to enable time-boxed training pathways.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {missions.map((mission) => {
              const isCompleted = mission.completed;
              const diffColor = mission.difficulty === "Easy" ? "#10b981" : mission.difficulty === "Medium" ? "#3b82f6" : "#818cf8";
              const diffBg = mission.difficulty === "Easy" ? "rgba(16,185,129,0.1)" : mission.difficulty === "Medium" ? "rgba(59,130,246,0.1)" : "rgba(129,140,248,0.1)";

              return (
                <div 
                  key={mission.id}
                  style={{ 
                    display: "flex", 
                    alignItems: "flex-start", 
                    justifyContent: "space-between", 
                    flexWrap: "wrap",
                    gap: "1.5rem", 
                    padding: "1.5rem", 
                    borderRadius: "16px", 
                    background: isCompleted ? "rgba(255,255,255,0.01)" : "rgba(255,255,255,0.02)", 
                    border: isCompleted ? "1px solid rgba(255,255,255,0.03)" : "1px solid rgba(255,255,255,0.07)",
                    opacity: isCompleted ? 0.75 : 1,
                    transition: "all 0.3s ease"
                  }}
                >
                  <div style={{ flex: "1 1 500px", display: "flex", gap: "1rem" }}>
                    <div style={{ marginTop: "0.2rem" }}>
                      {isCompleted ? (
                        <CheckCircle2 size={22} style={{ color: "#10b981" }} />
                      ) : (
                        <div style={{ width: "20px", height: "20px", borderRadius: "4px", border: "2px solid #71717a", cursor: "pointer" }} onClick={() => handleCompleteMission(mission.id)} />
                      )}
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                        <span style={{ 
                          fontSize: "1.1rem", 
                          fontWeight: "600", 
                          color: isCompleted ? "#a1a1aa" : "#fff",
                          textDecoration: isCompleted ? "line-through" : "none"
                        }}>
                          {mission.title}
                        </span>
                      
                        <span style={{ background: diffBg, border: `1px solid ${diffBg}`, color: diffColor, padding: "0.15rem 0.5rem", borderRadius: "6px", fontSize: "0.75rem", fontWeight: "700" }}>
                          {mission.difficulty}
                        </span>
                      
                        <span style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", color: "#d1d5db", padding: "0.15rem 0.5rem", borderRadius: "6px", fontSize: "0.75rem" }}>
                          ⏱️ {mission.estimated_time}
                        </span>

                        <span style={{ background: "rgba(129,140,248,0.1)", border: "1px solid rgba(129,140,248,0.2)", color: "#a5b4fc", padding: "0.15rem 0.5rem", borderRadius: "6px", fontSize: "0.75rem", fontWeight: "700" }}>
                          ⭐ Impact: {mission.mission_score}/100
                        </span>
                      </div>

                      <p style={{ color: "#a1a1aa", fontSize: "0.9rem", margin: 0, lineHeight: "1.4" }}>
                        <strong style={{ color: "#d1d5db" }}>Context:</strong> {mission.reason}
                      </p>
                    
                      <p style={{ color: "#818cf8", fontSize: "0.85rem", margin: 0, lineHeight: "1.4" }}>
                        🚀 <strong style={{ color: "#a5b4fc" }}>Impact Reward:</strong> {mission.impact}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center" }}>
                    {!isCompleted ? (
                      <button
                        onClick={() => handleCompleteMission(mission.id)}
                        style={{
                          background: "rgba(129,140,248,0.1)",
                          border: "1px solid rgba(129,140,248,0.3)",
                          color: "#a5b4fc",
                          padding: "0.5rem 1rem",
                          borderRadius: "8px",
                          fontWeight: "600",
                          fontSize: "0.85rem",
                          cursor: "pointer",
                          transition: "all 0.2s ease"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#818cf8";
                          e.currentTarget.style.color = "#fff";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "rgba(129,140,248,0.1)";
                          e.currentTarget.style.color = "#a5b4fc";
                        }}
                      >
                        Complete
                      </button>
                    ) : (
                      <span style={{ fontSize: "0.8rem", color: "#71717a", fontStyle: "italic" }}>
                        Completed on {mission.completed_at ? new Date(mission.completed_at).toLocaleDateString() : ""}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.section>
    </>
  );
}
