import { motion } from "framer-motion";
import { Briefcase, Flame, TrendingUp } from "lucide-react";

const getConsistencyAdvice = (currentStreak) => {
  if (currentStreak === 0) {
    return "Unlock your career habit loop! Upload a resume for career intelligence or complete a mission to activate your trajectory.";
  }
  if (currentStreak < 3) {
    return "Habit loop activated! Perform another consistent action tomorrow to lock in the Catalyst badge.";
  }
  if (currentStreak < 7) {
    return "Exceptional consistency! Your career trajectory is building beautiful, unstoppable momentum.";
  }
  return "Legendary streak! NeuraHire Coach predicts an exponential readiness leap. You are a career champion!";
};
export default function SnapshotMomentum({ growth_insights, isImproving, snapshot, streak, streakLoading }) {
  return (
    <>
      {/* ── GRID: CAREER SNAPSHOT & MOMENTUM / PROJECTION ── */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", 
        gap: "2rem",
        marginBottom: "2.5rem"
      }}>
      
        {/* Career Snapshot */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{ 
            background: "rgba(255,255,255,0.02)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            padding: "2rem", 
            borderRadius: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between"
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
              <Briefcase size={18} style={{ color: "#6366f1" }} />
              <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Career Snapshot</h2>
            </div>
          
            <div className="cp-snapshot-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
              <div style={{ background: "rgba(255,255,255,0.02)", padding: "1.25rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.03)" }}>
                <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#6366f1" }}>{snapshot.career_readiness}/100</div>
                <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "0.25rem" }}>Career Readiness</div>
              </div>
              <div style={{ background: "rgba(255,255,255,0.02)", padding: "1.25rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.03)" }}>
                <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#10b981" }}>{snapshot.avg_smart_match}%</div>
                <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "0.25rem" }}>Avg. Smart Match</div>
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ color: "#a1a1aa", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Target Roles Identified</h3>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {snapshot.top_roles.length > 0 && snapshot.top_roles[0] !== "Get started by uploading your resume!" ? (
                snapshot.top_roles.map((role, idx) => (
                  <span key={idx} style={{ 
                    background: "rgba(99,102,241,0.08)", 
                    border: "1px solid rgba(99,102,241,0.15)",
                    color: "#c7d2fe", 
                    padding: "0.3rem 0.8rem", 
                    borderRadius: "999px", 
                    fontSize: "0.8rem",
                    fontWeight: "500"
                  }}>
                    {role}
                  </span>
                ))
              ) : (
                <span style={{ color: "#71717a", fontSize: "0.9rem" }}>No roles tracked yet. Upload a resume.</span>
              )}
            </div>
          </div>
        </motion.section>

        {/* AI Career Coach Insights (Momentum & Projection) */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{ 
            background: "rgba(255,255,255,0.02)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            padding: "2rem", 
            borderRadius: "20px"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.5rem" }}>
            <TrendingUp size={18} style={{ color: "#10b981" }} />
            <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Career Projection</h2>
          </div>

          <div style={{ display: "grid", gap: "1.25rem" }}>
            {/* Momentum Card */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.25rem", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "14px" }}>
              <div>
                <div style={{ fontSize: "0.8rem", color: "#71717a" }}>Momentum Profile</div>
                <div style={{ color: "#fff", fontWeight: "600", fontSize: "1.1rem", marginTop: "0.25rem" }}>
                  {growth_insights?.career_momentum?.reason || "Awaiting secondary uploads"}
                </div>
              </div>
              <span style={{ 
                background: isImproving ? "rgba(16, 185, 129, 0.1)" : "rgba(245, 158, 11, 0.1)",
                border: isImproving ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(245, 158, 11, 0.2)",
                color: isImproving ? "#34d399" : "#fbbf24",
                padding: "0.3rem 0.75rem",
                borderRadius: "999px",
                fontSize: "0.8rem",
                fontWeight: "bold"
              }}>
                {growth_insights?.career_momentum?.status || "Stable"}
              </span>
            </div>

            {/* Projection Card */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.25rem", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "14px" }}>
              <div>
                <div style={{ fontSize: "0.8rem", color: "#71717a" }}>Readiness Projection</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "0.25rem" }}>
                  <span style={{ fontSize: "1.5rem", fontWeight: "800", color: "#6366f1" }}>{growth_insights?.readiness_projection?.current || 0}%</span>
                  <span style={{ color: "#71717a", fontSize: "0.9rem" }}>→</span>
                  <span style={{ fontSize: "1.5rem", fontWeight: "800", color: "#10b981" }}>{growth_insights?.readiness_projection?.projected || 0}%</span>
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "0.85rem", color: "#a1a1aa", fontWeight: "500" }}>
                  Confidence: <span style={{ color: "#6366f1", fontWeight: "bold" }}>{growth_insights?.readiness_projection?.confidence || "Low"}</span>
                </div>
                <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.1rem" }}>timeline confidence</div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Day 29: Career Streak Card */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          style={{ 
            background: "linear-gradient(135deg, rgba(239,108,0,0.03) 0%, rgba(139,92,246,0.01) 100%)",
            border: "1px solid rgba(249,115,22,0.15)", 
            padding: "2rem", 
            borderRadius: "20px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            boxShadow: "0 4px 20px rgba(249,115,22,0.05)",
            position: "relative",
            overflow: "hidden"
          }}
        >
          <div style={{
            position: "absolute",
            width: "150px",
            height: "150px",
            background: "radial-gradient(circle, rgba(249,115,22,0.1) 0%, transparent 70%)",
            top: "-50px",
            right: "-50px",
            zIndex: 0
          }} />

          <div style={{ position: "relative", zIndex: 1 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Flame size={20} style={{ color: "#f97316" }} />
                <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Career Streak</h2>
              </div>
            
              {/* Floating flame animation */}
              <motion.div
                animate={{ 
                  scale: [1, 1.15, 1],
                  rotate: [0, 5, -5, 0],
                  filter: ["drop-shadow(0 0 2px #f97316)", "drop-shadow(0 0 10px #ea580c)", "drop-shadow(0 0 2px #f97316)"]
                }}
                transition={{ 
                  duration: 3, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <Flame size={32} style={{ color: "#ea580c", fill: "#ea580c" }} />
              </motion.div>
            </div>

            {streakLoading ? (
              <div style={{ padding: "1rem 0", color: "#71717a", fontSize: "0.9rem" }}>Syncing consistency habits...</div>
            ) : streak ? (
              <>
                <div className="cp-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
                  <div style={{ background: "rgba(249,115,22,0.03)", padding: "1.25rem", borderRadius: "14px", border: "1px solid rgba(249,115,22,0.08)", textAlign: "center" }}>
                    <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#ea580c" }}>{streak.current_streak} days</div>
                    <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "0.25rem" }}>Current Streak</div>
                  </div>
                  <div style={{ background: "rgba(255,255,255,0.01)", padding: "1.25rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.03)", textAlign: "center" }}>
                    <div style={{ fontSize: "1.75rem", fontWeight: "800", color: "#f59e0b" }}>{streak.longest_streak} days</div>
                    <div style={{ fontSize: "0.8rem", color: "#71717a", marginTop: "0.25rem" }}>Longest Streak</div>
                  </div>
                </div>

                {/* Upcoming milestone progress bar */}
                <div style={{ marginBottom: "1.25rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#a1a1aa", marginBottom: "0.35rem" }}>
                    <span>Next Milestone: {streak.upcoming_milestone} Days</span>
                    <span>{streak.current_streak} / {streak.upcoming_milestone}</span>
                  </div>
                  <div style={{ width: "100%", height: "6px", background: "rgba(255,255,255,0.06)", borderRadius: "3px", overflow: "hidden" }}>
                    <div 
                      style={{ 
                        width: `${Math.min((streak.current_streak / (streak.upcoming_milestone || 3)) * 100, 100)}%`, 
                        height: "100%", 
                        background: "linear-gradient(90deg, #ea580c, #f59e0b)", 
                        borderRadius: "3px",
                        transition: "width 0.4s ease"
                      }} 
                    />
                  </div>
                </div>

                <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: "1rem" }}>
                  <span style={{ display: "block", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "#f97316", letterSpacing: "0.05em", marginBottom: "0.35rem" }}>
                    Coach Advice
                  </span>
                  <p style={{ fontSize: "0.85rem", color: "#d1d5db", margin: 0, lineHeight: "1.4" }}>
                    "{getConsistencyAdvice(streak.current_streak)}"
                  </p>
                </div>
              </>
            ) : (
              <div style={{ padding: "1rem 0", color: "#71717a", fontSize: "0.9rem" }}>No consistency data loaded.</div>
            )}
          </div>
        </motion.section>
      </div>
    </>
  );
}
