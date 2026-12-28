import { motion } from "framer-motion";
import { AlertCircle, ArrowRight, Flame, Rocket, Target, Zap } from "lucide-react";

export default function DailyBriefCard({ dailyBrief }) {
  return (
    <>
      {/* ── Day 30: AI Daily Brief Card (Dashboard Overload Reduction) ── */}
      {dailyBrief && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            background: "linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(168, 85, 247, 0.05) 100%)",
            border: "1px solid rgba(99, 102, 241, 0.25)",
            boxShadow: "0 8px 32px rgba(99, 102, 241, 0.1)",
            borderRadius: "24px",
            padding: "2.5rem",
            marginBottom: "2.5rem",
            position: "relative",
            overflow: "hidden"
          }}
        >
          {/* Header / Meta */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "2rem", borderBottom: "1px solid rgba(255, 255, 255, 0.05)", paddingBottom: "1.5rem" }}>
            <div>
              <span style={{ 
                background: "rgba(99, 102, 241, 0.15)",
                color: "#a5b4fc",
                padding: "0.35rem 0.85rem",
                borderRadius: "50px",
                fontSize: "0.8rem",
                fontWeight: "600",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem"
              }}>
                <Zap size={12} /> AI Copilot Daily Brief
              </span>
              <h2 style={{ fontSize: "2.2rem", fontWeight: "800", color: "#fff", marginTop: "0.75rem", marginBottom: 0, letterSpacing: "-0.02em" }}>
                {dailyBrief.greeting}
              </h2>
            </div>
          
            {/* Streak Pill */}
            <div style={{
              background: "rgba(249, 115, 22, 0.08)",
              border: "1px solid rgba(249, 115, 22, 0.25)",
              borderRadius: "16px",
              padding: "0.75rem 1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem"
            }}>
              <Flame size={24} style={{ color: "#f97316", filter: "drop-shadow(0 0 8px rgba(249,115,22,0.5))" }} />
              <div>
                <div style={{ fontSize: "0.75rem", color: "#a1a1aa", textTransform: "uppercase", fontWeight: "600", letterSpacing: "0.05em" }}>Current Streak</div>
                <div style={{ fontSize: "1.2rem", fontWeight: "800", color: "#fff" }}>
                  {dailyBrief.current_streak} Days <span style={{ fontSize: "0.85rem", color: "#71717a", fontWeight: "normal" }}>(Max: {dailyBrief.longest_streak})</span>
                </div>
              </div>
            </div>
          </div>

          {/* Aggregated Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
            {/* Focus */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", padding: "1.5rem", borderRadius: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <Target size={18} style={{ color: "#6366f1" }} />
                <span style={{ fontSize: "0.85rem", color: "#a1a1aa", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Today's Focus</span>
              </div>
              <div style={{ fontSize: "1.05rem", fontWeight: "700", color: "#fff", lineHeight: "1.4" }}>
                {dailyBrief.current_focus}
              </div>
            </div>

            {/* Opportunity */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", padding: "1.5rem", borderRadius: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <Rocket size={18} style={{ color: "#8b5cf6" }} />
                <span style={{ fontSize: "0.85rem", color: "#a1a1aa", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Top Opportunity</span>
              </div>
              <div style={{ fontSize: "1.05rem", fontWeight: "700", color: "#fff", lineHeight: "1.4" }}>
                {dailyBrief.biggest_opportunity}
              </div>
            </div>

            {/* Next Action */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", padding: "1.5rem", borderRadius: "18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                <ArrowRight size={18} style={{ color: "#10b981" }} />
                <span style={{ fontSize: "0.85rem", color: "#a1a1aa", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>Next Best Action</span>
              </div>
              <div style={{ fontSize: "1.05rem", fontWeight: "700", color: "#fff", lineHeight: "1.4" }}>
                {dailyBrief.next_action}
              </div>
            </div>
          </div>

          {/* Streak & Coach Updates */}
          <div style={{ background: "rgba(249,115,22,0.03)", border: "1px solid rgba(249,115,22,0.12)", padding: "1.25rem 1.5rem", borderRadius: "16px", display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: dailyBrief.priority_alerts && dailyBrief.priority_alerts.length > 0 ? "2rem" : 0 }}>
            <Flame size={20} style={{ color: "#f97316" }} />
            <div style={{ fontSize: "0.95rem", color: "#ffd8be", lineHeight: "1.5" }}>
              {dailyBrief.streak_update}
            </div>
          </div>

          {/* Critical High Priority Alerts */}
          {dailyBrief.priority_alerts && dailyBrief.priority_alerts.length > 0 && (
            <div style={{ marginTop: "1.5rem" }}>
              <h4 style={{ fontSize: "0.9rem", color: "#fda4af", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <AlertCircle size={16} /> Urgent Attention Needed ({dailyBrief.priority_alerts.length})
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {dailyBrief.priority_alerts.map((alert, idx) => (
                  <div key={idx} style={{ background: "rgba(244,63,94,0.04)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: "14px", padding: "1.25rem" }}>
                    <div style={{ fontSize: "1rem", fontWeight: "700", color: "#fff", marginBottom: "0.25rem" }}>
                      {alert.title}
                    </div>
                    <div style={{ fontSize: "0.9rem", color: "#e2e8f0", marginBottom: "0.75rem", lineHeight: "1.4" }}>
                      {alert.message}
                    </div>
                    <div style={{ fontSize: "0.85rem", color: "#a5b4fc", display: "flex", gap: "0.25rem", alignItems: "center", fontWeight: "600" }}>
                      <Zap size={12} /> <span style={{ textTransform: "uppercase", letterSpacing: "0.03em" }}>Why this matters:</span> {alert.why_this_matters}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </>
  );
}
