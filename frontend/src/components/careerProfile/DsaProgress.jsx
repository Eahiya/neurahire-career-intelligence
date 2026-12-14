import { motion } from "framer-motion";
import { ArrowRight, Code, Flame } from "lucide-react";
import { Link } from "react-router-dom";

export default function DsaProgress({ dsaLoading, dsaProfile }) {
  return (
    <>
      {/* ── DSA CODING PROGRESS ── */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(99,102,241,0.12)",
          padding: "2.5rem 2rem",
          borderRadius: "24px",
          marginBottom: "2.5rem"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Code size={20} style={{ color: "#818cf8" }} />
            <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>DSA Coding Progress</h2>
          </div>
          <Link to="/dsa" style={{ fontSize: "0.8rem", color: "#818cf8", fontWeight: "600", textDecoration: "none", display: "flex", alignItems: "center", gap: "0.3rem" }}>
            Practice <ArrowRight size={14} />
          </Link>
        </div>

        {dsaLoading ? (
          <div style={{ padding: "1rem 0", color: "#71717a", fontSize: "0.9rem" }}>Loading coding stats...</div>
        ) : dsaProfile && dsaProfile.total_solved > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div className="cp-dsa-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.75rem" }}>
              <div style={{ background: "rgba(255,255,255,0.03)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.04)", textAlign: "center" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#f8fafc" }}>{dsaProfile.total_solved}</div>
                <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Solved</div>
              </div>
              <div style={{ background: "rgba(52,211,153,0.04)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(52,211,153,0.1)", textAlign: "center" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#34d399" }}>{dsaProfile.easy_solved}</div>
                <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Easy</div>
              </div>
              <div style={{ background: "rgba(251,191,36,0.04)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(251,191,36,0.1)", textAlign: "center" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#fbbf24" }}>{dsaProfile.medium_solved}</div>
                <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Medium</div>
              </div>
              <div style={{ background: "rgba(248,113,113,0.04)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(248,113,113,0.1)", textAlign: "center" }}>
                <div style={{ fontSize: "1.5rem", fontWeight: "800", color: "#f87171" }}>{dsaProfile.hard_solved}</div>
                <div style={{ fontSize: "0.75rem", color: "#71717a", marginTop: "0.15rem" }}>Hard</div>
              </div>
            </div>

            <div className="cp-2col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div style={{ background: "rgba(249,115,22,0.03)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(249,115,22,0.08)", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <Flame size={18} style={{ color: "#f97316" }} />
                <div>
                  <div style={{ fontSize: "1.1rem", fontWeight: "700", color: "#f97316" }}>{dsaProfile.current_streak} day{dsaProfile.current_streak !== 1 ? "s" : ""}</div>
                  <div style={{ fontSize: "0.75rem", color: "#71717a" }}>DSA Streak (best: {dsaProfile.longest_streak})</div>
                </div>
              </div>
              {dsaProfile.language_stats && Object.keys(dsaProfile.language_stats).length > 0 && (
                <div style={{ background: "rgba(255,255,255,0.02)", padding: "1rem", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div style={{ fontSize: "0.75rem", color: "#71717a", marginBottom: "0.5rem", fontWeight: "600" }}>Languages</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
                    {Object.entries(dsaProfile.language_stats).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([lang, count]) => (
                      <span key={lang} style={{ fontSize: "0.72rem", background: "rgba(99,102,241,0.1)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.2)", padding: "0.2rem 0.5rem", borderRadius: "6px" }}>
                        {lang}: {count}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
            <p style={{ color: "#71717a", fontSize: "0.9rem", marginBottom: "1rem" }}>No coding submissions yet. Start solving to track your progress here.</p>
            <Link to="/dsa" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff", padding: "0.6rem 1.2rem", borderRadius: "9999px", fontSize: "0.85rem", fontWeight: "600", textDecoration: "none" }}>
              <Code size={16} /> Start Coding
            </Link>
          </div>
        )}
      </motion.section>
    </>
  );
}
