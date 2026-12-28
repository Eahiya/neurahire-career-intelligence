import { motion } from "framer-motion";
import { Activity } from "lucide-react";

export default function MarketIntelligence({ marketIntel, marketLoading }) {
  return (
    <>
      {/* ── Market Intelligence Section (Day 24) ── */}
      <motion.section 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.12 }}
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
              <Activity size={20} style={{ color: "#3b82f6" }} />
              <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Market Intelligence Tracker</h2>
            </div>
            <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>
              Your verified competencies mapped against a curated market-demand snapshot for your target role.
            </p>
          </div>
          {marketIntel && (
            <span style={{ 
              background: "rgba(59,130,246,0.1)", 
              border: "1px solid rgba(59,130,246,0.3)", 
              color: "#60a5fa", 
              padding: "0.35rem 0.8rem", 
              borderRadius: "8px", 
              fontSize: "0.8rem", 
              fontWeight: "700" 
            }}>
              📈 {marketIntel.demand_signal} Demand
              <span style={{ display: "block", fontSize: "0.62rem", fontWeight: "500", color: "#64748b", marginTop: "2px" }}>
                Curated snapshot — not live data
              </span>
            </span>
          )}
        </div>

        {marketLoading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "#71717a" }}>Loading market snapshot...</div>
        ) : !marketIntel ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "#71717a", background: "rgba(255,255,255,0.01)", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.03)" }}>
            Define your career goals or upload your resume to enable competitive market intelligence tracking.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
            {/* Left Column: Match Score & Signals */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", background: "rgba(255,255,255,0.01)", border: "1px solid rgba(255,255,255,0.03)", padding: "1.5rem", borderRadius: "16px" }}>
              <h3 style={{ color: "#fff", fontSize: "1.1rem", fontWeight: "600", margin: 0 }}>Matching Opportunity Score</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
                <div style={{ position: "relative", width: "80px", height: "80px", borderRadius: "50%", background: "conic-gradient(#3b82f6 0%, #3b82f6 " + marketIntel.opportunity_score + "%, rgba(255,255,255,0.06) " + marketIntel.opportunity_score + "%, rgba(255,255,255,0.06) 100%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: "68px", height: "68px", borderRadius: "50%", background: "#0f0f15", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "bold", fontSize: "1.25rem" }}>
                    {marketIntel.opportunity_score}%
                  </div>
                </div>
                <div>
                  <span style={{ fontSize: "0.85rem", color: "#71717a", display: "block" }}>Target Role</span>
                  <span style={{ fontSize: "1.1rem", fontWeight: "bold", color: "#fff" }}>{marketIntel.target_role}</span>
                </div>
              </div>
            
              <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "1rem" }}>
                <span style={{ fontSize: "0.75rem", textTransform: "uppercase", fontWeight: "700", color: "#3b82f6", display: "block", letterSpacing: "0.05em" }}>Market Career Signal</span>
                <p style={{ fontSize: "0.88rem", color: "#d1d5db", margin: "0.25rem 0 0", lineHeight: "1.4" }}>
                  "{marketIntel.career_signal}"
                </p>
              </div>
            </div>

            {/* Right Column: Comparative Grid */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <h4 style={{ color: "#fff", fontSize: "0.95rem", fontWeight: "600", marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#10b981" }} />
                  Verified Market Strengths ({marketIntel.strong_skills.length})
                </h4>
                {marketIntel.strong_skills.length === 0 ? (
                  <p style={{ fontSize: "0.85rem", color: "#71717a", margin: 0 }}>No verified matching market skills detected yet.</p>
                ) : (
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {marketIntel.strong_skills.map((s, idx) => (
                      <span key={idx} style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.25)", color: "#34d399", padding: "0.25rem 0.6rem", borderRadius: "6px", fontSize: "0.8rem", fontWeight: "600" }}>
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 style={{ color: "#fff", fontSize: "0.95rem", fontWeight: "600", marginBottom: "0.75rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ef4444" }} />
                  Identified Market Gaps to Bridge ({marketIntel.market_gaps.length})
                </h4>
                {marketIntel.market_gaps.length === 0 ? (
                  <p style={{ fontSize: "0.85rem", color: "#71717a", margin: 0 }}>Outstanding! You have bridged all monitored market tech gaps.</p>
                ) : (
                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {marketIntel.market_gaps.map((s, idx) => (
                      <span key={idx} style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171", padding: "0.25rem 0.6rem", borderRadius: "6px", fontSize: "0.8rem", fontWeight: "600" }}>
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.section>
    </>
  );
}
