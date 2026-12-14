import { motion } from "framer-motion";
import { Award } from "lucide-react";

export default function CareerJourneyLedger({ career_journey }) {
  return (
    <>
      {/* ── Career Journey Ledger ── */}
      <motion.section 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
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
              <Award size={20} style={{ color: "#f59e0b" }} />
              <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Career Journey Ledger</h2>
            </div>
            <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>A unified historical ledger mapping your professional transitions and AI achievements.</p>
          </div>
        
          {/* Progress Badges */}
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {career_journey?.badges ? career_journey.badges.map((badge, idx) => (
              <span key={idx} style={{ 
                background: "rgba(245,158,11,0.08)", 
                border: "1px solid rgba(245,158,11,0.15)",
                color: "#f59e0b", 
                padding: "0.35rem 0.75rem", 
                borderRadius: "8px", 
                fontSize: "0.8rem", 
                fontWeight: "700",
                letterSpacing: "0.02em"
              }}>
                🏅 {badge}
              </span>
            )) : (
              <span style={{ color: "#71717a" }}>Explorer</span>
            )}
          </div>
        </div>

        {/* Growth Story Narrative Frame */}
        <div style={{ 
          background: "linear-gradient(90deg, rgba(99,102,241,0.04) 0%, rgba(16,185,129,0.02) 100%)",
          border: "1px solid rgba(255,255,255,0.03)", 
          padding: "1.5rem 1.75rem", 
          borderRadius: "16px", 
          marginBottom: "2.5rem"
        }}>
          <h4 style={{ color: "#818cf8", margin: "0 0 0.5rem", fontSize: "0.85rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Growth Story</h4>
          <p style={{ color: "#e2e8f0", fontSize: "1.1rem", lineHeight: "1.6", margin: 0, fontWeight: "500" }}>
            "{career_journey?.growth_story || "Initial mapping track established."}"
          </p>
        </div>

        {/* Milestones Stacked Timeline */}
        <div>
          <h3 style={{ color: "#fff", fontSize: "1.1rem", fontWeight: "600", marginBottom: "1.5rem" }}>Key Milestones Achieved</h3>
          <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
            {career_journey?.milestones && career_journey.milestones.map((milestone, idx) => (
              <div key={idx} style={{ 
                background: "rgba(255,255,255,0.01)", 
                border: "1px solid rgba(255,255,255,0.03)", 
                padding: "1.5rem", 
                borderRadius: "16px",
                position: "relative"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
                  <span style={{ color: "#fff", fontWeight: "600", fontSize: "1rem" }}>{milestone.title}</span>
                  <span style={{ color: "#71717a", fontSize: "0.8rem" }}>{milestone.date}</span>
                </div>
                <p style={{ color: "#9ca3af", fontSize: "0.85rem", lineHeight: "1.5", margin: 0 }}>{milestone.description}</p>
              </div>
            ))}
          </div>
        </div>
      </motion.section>
    </>
  );
}
