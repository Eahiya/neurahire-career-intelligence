import { motion } from "framer-motion";
import { BookOpen, Calendar, TrendingUp } from "lucide-react";

const getActionBadges = (action) => {
  const actLower = action.toLowerCase();
  if (actLower.includes("python") || actLower.includes("ml") || actLower.includes("machine learning")) {
    return { impact: "+8%", difficulty: "High", time: "4 weeks", color: "#8b5cf6" };
  } else if (actLower.includes("sql") || actLower.includes("tableau") || actLower.includes("power bi") || actLower.includes("dashboard")) {
    return { impact: "+6%", difficulty: "Medium", time: "2 weeks", color: "#6366f1" };
  } else {
    return { impact: "+3%", difficulty: "Low", time: "1 week", color: "#10b981" };
  }
};

export default function NextBestActions({ growth_insights }) {
  return (
    <>
      {/* ── NEXT BEST ACTIONS ── */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        style={{ 
          background: "rgba(255,255,255,0.02)", 
          border: "1px solid rgba(255,255,255,0.06)", 
          padding: "2.5rem 2rem", 
          borderRadius: "24px",
          marginBottom: "2.5rem"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <div>
            <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Next Best Actions</h2>
            <p style={{ color: "#71717a", fontSize: "0.9rem", marginTop: "0.25rem" }}>High-impact, curated milestones designed to quickly elevate your market value.</p>
          </div>
          <span style={{ 
            background: "rgba(99,102,241,0.08)", 
            border: "1px solid rgba(99,102,241,0.15)",
            color: "#c7d2fe", 
            padding: "0.4rem 0.8rem", 
            borderRadius: "8px", 
            fontSize: "0.8rem", 
            fontWeight: "600" 
          }}>
            Coached Roadmap
          </span>
        </div>

        {growth_insights?.next_best_actions && growth_insights.next_best_actions.length > 0 ? (
          <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))" }}>
            {growth_insights.next_best_actions.map((act, idx) => {
              const badges = getActionBadges(act.action);
              return (
                <motion.div 
                  whileHover={{ scale: 1.02 }}
                  key={idx} 
                  style={{ 
                    background: "rgba(255,255,255,0.02)", 
                    border: "1px solid rgba(255,255,255,0.04)", 
                    padding: "1.75rem", 
                    borderRadius: "16px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    transition: "border-color 0.2s",
                    cursor: "default"
                  }}
                  onMouseOver={e => e.currentTarget.style.borderColor = "rgba(99,102,241,0.2)"}
                  onMouseOut={e => e.currentTarget.style.borderColor = "rgba(255,255,255,0.04)"}
                >
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", marginBottom: "1rem" }}>
                      <h4 style={{ color: "#fff", margin: 0, fontSize: "1.15rem", fontWeight: "600", letterSpacing: "-0.01em" }}>{act.action}</h4>
                      <span style={{ 
                        background: `rgba(${badges.difficulty === "High" ? "139,92,246" : "99,102,241"}, 0.1)`, 
                        color: badges.difficulty === "High" ? "#c084fc" : "#a5b4fc", 
                        padding: "0.25rem 0.5rem", 
                        borderRadius: "6px", 
                        fontSize: "0.75rem", 
                        fontWeight: "bold",
                        whiteSpace: "nowrap"
                      }}>
                        {badges.difficulty}
                      </span>
                    </div>
                    <p style={{ fontSize: "0.9rem", color: "#a1a1aa", lineHeight: "1.5", margin: 0 }}>{act.reasoning}</p>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid rgba(255,255,255,0.04)", fontSize: "0.8rem", color: "#71717a" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                      <Calendar size={12} />
                      <span>Est: {badges.time}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "#10b981", fontWeight: "600" }}>
                      <TrendingUp size={12} />
                      <span>Projection: {badges.impact}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div style={{ 
            textAlign: "center", 
            padding: "3rem 1.5rem", 
            background: "rgba(255,255,255,0.01)", 
            border: "1px dashed rgba(255,255,255,0.08)",
            borderRadius: "16px" 
          }}>
            <BookOpen size={32} style={{ color: "#71717a", marginBottom: "1rem" }} />
            <p style={{ color: "#71717a", margin: 0 }}>Upload a detailed resume to generate automated Career Coach actions.</p>
          </div>
        )}
      </motion.section>
    </>
  );
}
