import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";

export default function ProfileHero({ heroSubtext, mainRole, user, userName, user_info }) {
  return (
    <>
      {/* ── Personalized Hero ── */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ 
          background: "linear-gradient(135deg, rgba(99,102,241,0.06) 0%, rgba(139,92,246,0.03) 100%)",
          border: "1px solid rgba(255,255,255,0.05)",
          padding: "3rem 2.5rem",
          borderRadius: "24px",
          marginBottom: "2.5rem",
          position: "relative",
          overflow: "hidden"
        }}
      >
        <div style={{
          position: "absolute",
          width: "300px",
          height: "300px",
          background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
          top: "-150px",
          right: "-50px",
          zIndex: 0
        }} />

        <div style={{ position: "relative", zIndex: 1 }}>
          <span style={{ 
            background: "linear-gradient(90deg, #8b5cf6, #6366f1)", 
            WebkitBackgroundClip: "text", 
            WebkitTextFillColor: "transparent",
            fontWeight: "800",
            fontSize: "0.95rem",
            letterSpacing: "0.15em",
            textTransform: "uppercase"
          }}>
            AI Career Coach
          </span>
          <h1 style={{ 
            fontSize: "2.8rem", 
            fontWeight: "800", 
            color: "#fff", 
            marginTop: "0.5rem", 
            marginBottom: "1rem",
            letterSpacing: "-0.02em",
            lineHeight: 1.1
          }}>
            {userName}, focus on {mainRole === "Get started by uploading your resume for career intelligence!" ? "your core skills" : mainRole} acceleration
          </h1>
          <p style={{ fontSize: "1.2rem", color: "#a1a1aa", maxWidth: "800px", lineHeight: "1.6" }}>
            {heroSubtext}
          </p>

          <div style={{ display: "flex", gap: "1.5rem", marginTop: "2rem", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", display: "flex", alignItems: "center", justifyCenter: "center", fontSize: "1.25rem", color: "#fff", fontWeight: "bold" }}>
                <span style={{ margin: "auto" }}>{user?.name ? user.name[0].toUpperCase() : "U"}</span>
              </div>
              <div>
                <div style={{ color: "#fff", fontWeight: "600" }}>{user?.name || "User Profile"}</div>
                <div style={{ color: "#71717a", fontSize: "0.85rem" }}>{user_info.bio}</div>
              </div>
            </div>

            {(user_info.linkedin || user_info.github) && <div style={{ height: "24px", width: "1px", background: "rgba(255,255,255,0.1)" }} />}

            <div style={{ display: "flex", gap: "1rem" }}>
              {user_info.linkedin && (
                <a href={user_info.linkedin} target="_blank" rel="noreferrer" style={{ 
                  color: "#a1a1aa", 
                  textDecoration: "none", 
                  fontSize: "0.9rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.25rem",
                  transition: "color 0.2s"
                }} onMouseOver={e => e.target.style.color = "#6366f1"} onMouseOut={e => e.target.style.color = "#a1a1aa"}>
                  LinkedIn <ExternalLink size={12} />
                </a>
              )}
              {user_info.github && (
                <a href={user_info.github} target="_blank" rel="noreferrer" style={{ 
                  color: "#a1a1aa", 
                  textDecoration: "none", 
                  fontSize: "0.9rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.25rem",
                  transition: "color 0.2s"
                }} onMouseOver={e => e.target.style.color = "#6366f1"} onMouseOut={e => e.target.style.color = "#a1a1aa"}>
                  GitHub <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
