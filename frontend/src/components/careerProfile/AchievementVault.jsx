import { motion } from "framer-motion";
import { CheckCircle2, Code, Flame, Lock, Rocket, Shield, Target, Trophy, Zap } from "lucide-react";

export default function AchievementVault({ achievements, achievementsLoading }) {
  return (
    <>
      {/* ── Day 27: Career Achievement Vault ── */}
      <motion.section 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        style={{ 
          background: "linear-gradient(135deg, rgba(245,158,11,0.02) 0%, rgba(139,92,246,0.01) 100%)",
          border: "1px solid rgba(245,158,11,0.15)",
          padding: "2.5rem 2rem", 
          borderRadius: "24px",
          marginBottom: "2.5rem",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)"
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1.5rem", marginBottom: "2rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Trophy size={22} style={{ color: "#f59e0b" }} />
              <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: "700", margin: 0, letterSpacing: "-0.01em" }}>Career Achievement Vault</h2>
            </div>
            <p style={{ color: "#71717a", fontSize: "0.95rem", marginTop: "0.25rem" }}>
              Earn badges and unlock career progression medals by reaching major professional milestones.
            </p>
          </div>

          {achievements.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem" }}>
              <span style={{ 
                background: "rgba(245,158,11,0.1)", 
                border: "1px solid rgba(245,158,11,0.3)", 
                color: "#f59e0b", 
                padding: "0.35rem 0.8rem", 
                borderRadius: "8px", 
                fontSize: "0.8rem", 
                fontWeight: "700" 
              }}>
                🏆 {achievements.length} / 7 Badges Unlocked
              </span>
              <span style={{ fontSize: "0.75rem", color: "#a1a1aa" }}>
                Level: {achievements.length === 7 ? "Grandmaster" : achievements.length >= 5 ? "Elite Accelerator" : achievements.length >= 3 ? "Consistent Specialist" : "Explorer"}
              </span>
            </div>
          )}
        </div>

        {achievementsLoading ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "#71717a" }}>Opening achievement vault...</div>
        ) : (
          <div>
            {/* Grandmaster Progress Bar */}
            <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "16px", padding: "1rem 1.5rem", marginBottom: "2rem", display: "flex", alignItems: "center", justifySpaceBetween: "space-between", flexWrap: "wrap", gap: "1rem" }}>
              <div style={{ flex: "1 1 300px" }}>
                <span style={{ fontSize: "0.8rem", textTransform: "uppercase", fontWeight: "700", color: "#a1a1aa", display: "block", letterSpacing: "0.05em", marginBottom: "0.35rem" }}>
                  Grandmaster Roadmap Progress
                </span>
                <div style={{ width: "100%", height: "10px", background: "rgba(255,255,255,0.06)", borderRadius: "99px", overflow: "hidden" }}>
                  <div style={{ width: `${(achievements.length / 7) * 100}%`, height: "100%", background: "linear-gradient(90deg, #f59e0b, #e0a96d)", transition: "width 0.6s ease" }} />
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={{ fontSize: "0.75rem", color: "#71717a", display: "block", textTransform: "uppercase" }}>Completion</span>
                <span style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#f59e0b" }}>{Math.round((achievements.length / 7) * 100)}%</span>
              </div>
            </div>

            {/* Grid of achievements */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.5rem" }}>
              {[
                {
                  type: "first_upload",
                  title: "Launch Sequence Initiated",
                  description: "Uploaded your first resume and established your career launchpad.",
                  rarity: "Common",
                  badge_icon: "rocket",
                  hint: "Upload your first resume in the analyzer to unlock."
                },
                {
                  type: "smart_match_80",
                  title: "Elite Target Alignment",
                  description: "Achieved a compatibility match score above 80% for a target role.",
                  rarity: "Rare",
                  badge_icon: "target",
                  hint: "Reach a Smart Match score of 80% or higher in any goal or analysis."
                },
                {
                  type: "missions_completed",
                  title: "Execution Specialist",
                  description: "Completed 3 or more weekly career accelerator micro-missions.",
                  rarity: "Rare",
                  badge_icon: "check-circle",
                  hint: "Mark 3 weekly missions as completed in the Mission Center."
                },
                {
                  type: "momentum_improving",
                  title: "Career Hyperdrive",
                  description: "Unlocked an improving or accelerating career growth momentum trajectory.",
                  rarity: "Epic",
                  badge_icon: "zap",
                  hint: "Increase your match scores or trigger positive growth momentum."
                },
                {
                  type: "sql_added",
                  title: "Structured Query Commander",
                  description: "Successfully added SQL or data querying proficiencies to your resume inventory.",
                  rarity: "Common",
                  badge_icon: "database",
                  hint: "Include SQL in your parsed skills summary or resume."
                },
                {
                  type: "goal_completed",
                  title: "Summit Conquered",
                  description: "Fully met or exceeded the requirements of a defined career target goal.",
                  rarity: "Legendary",
                  badge_icon: "trophy",
                  hint: "Meet the target score for any defined career goal."
                },
                {
                  type: "streak_10",
                  title: "Unstoppable Learner",
                  description: "Maintained a high-frequency learning or profile iteration streak.",
                  rarity: "Legendary",
                  badge_icon: "flame",
                  hint: "Complete 3 uploads or 3 weekly missions to prove your consistency."
                }
              ].map((item) => {
                const unlockedData = achievements.find(a => a.type === item.type);
                const isUnlocked = !!unlockedData;

                // Dynamic Badge Render mapping
                const renderIcon = (iconName, unlockedColor) => {
                  const iconStyle = { color: isUnlocked ? unlockedColor : "#4b5563", width: "24px", height: "24px" };
                  if (iconName === "rocket") return <Rocket {...iconStyle} />;
                  if (iconName === "target") return <Target {...iconStyle} />;
                  if (iconName === "check-circle") return <CheckCircle2 {...iconStyle} />;
                  if (iconName === "zap") return <Zap {...iconStyle} />;
                  if (iconName === "database") return <Code {...iconStyle} />;
                  if (iconName === "trophy") return <Trophy {...iconStyle} />;
                  if (iconName === "flame") return <Flame {...iconStyle} />;
                  return <Shield {...iconStyle} />;
                };

                const getRarityColors = (rarity) => {
                  switch (rarity) {
                    case "Legendary":
                      return { text: "#f59e0b", border: "rgba(245,158,11,0.25)", bg: "rgba(245,158,11,0.06)", glow: "0 0 15px rgba(245,158,11,0.1)" };
                    case "Epic":
                      return { text: "#a78bfa", border: "rgba(139,92,246,0.25)", bg: "rgba(139,92,246,0.06)", glow: "0 0 15px rgba(139,92,246,0.1)" };
                    case "Rare":
                      return { text: "#60a5fa", border: "rgba(59,130,246,0.25)", bg: "rgba(59,130,246,0.06)", glow: "0 0 15px rgba(59,130,246,0.1)" };
                    default: // Common
                      return { text: "#34d399", border: "rgba(16,185,129,0.25)", bg: "rgba(16,185,129,0.06)", glow: "0 0 15px rgba(16,185,129,0.1)" };
                  }
                };

                const styleMeta = getRarityColors(item.rarity);

                return (
                  <motion.div
                    key={item.type}
                    whileHover={{ scale: 1.02 }}
                    style={{
                      background: isUnlocked ? styleMeta.bg : "rgba(255,255,255,0.01)",
                      border: isUnlocked ? `1px solid ${styleMeta.border}` : "1px solid rgba(255,255,255,0.03)",
                      boxShadow: isUnlocked ? styleMeta.glow : "none",
                      padding: "1.5rem",
                      borderRadius: "16px",
                      opacity: isUnlocked ? 1 : 0.45,
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.75rem",
                      position: "relative",
                      overflow: "hidden",
                      transition: "all 0.3s ease"
                    }}
                  >
                    {/* Badge and Lock Icon Header */}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ 
                        width: "48px", 
                        height: "48px", 
                        borderRadius: "12px", 
                        background: isUnlocked ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)", 
                        display: "flex", 
                        alignItems: "center", 
                        justifyContent: "center",
                        border: isUnlocked ? `1px solid ${styleMeta.border}` : "1px solid transparent"
                      }}>
                        {renderIcon(item.badge_icon, styleMeta.text)}
                      </div>
                    
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ 
                          fontSize: "0.7rem", 
                          fontWeight: "800", 
                          textTransform: "uppercase", 
                          letterSpacing: "0.05em",
                          color: styleMeta.text,
                          background: isUnlocked ? "rgba(255,255,255,0.04)" : "transparent",
                          padding: "0.15rem 0.4rem",
                          borderRadius: "4px"
                        }}>
                          {item.rarity}
                        </span>
                        {!isUnlocked && <Lock size={14} style={{ color: "#4b5563" }} />}
                      </div>
                    </div>

                    {/* Content block */}
                    <div>
                      <h3 style={{ 
                        color: isUnlocked ? "#fff" : "#9ca3af", 
                        fontSize: "1.05rem", 
                        fontWeight: "600",
                        margin: 0
                      }}>
                        {item.title}
                      </h3>
                      <p style={{ 
                        color: isUnlocked ? "#a1a1aa" : "#4b5563", 
                        fontSize: "0.85rem", 
                        margin: "0.25rem 0 0",
                        lineHeight: "1.4"
                      }}>
                        {isUnlocked ? item.description : item.hint}
                      </p>
                    </div>

                    {/* Footer block: unlock time or status */}
                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.03)", paddingTop: "0.5rem", marginTop: "auto" }}>
                      {isUnlocked ? (
                        <span style={{ fontSize: "0.75rem", color: styleMeta.text, fontWeight: "600" }}>
                          Unlocked on {new Date(unlockedData.unlocked_at).toLocaleDateString()}
                        </span>
                      ) : (
                        <span style={{ fontSize: "0.75rem", color: "#4b5563", fontStyle: "italic" }}>
                          Locked
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}
      </motion.section>
    </>
  );
}
