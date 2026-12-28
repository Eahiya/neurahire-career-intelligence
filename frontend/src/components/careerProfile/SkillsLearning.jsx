import RecruiterSimulation from "../progression/RecruiterSimulation";
import { motion } from "framer-motion";
import { Code } from "lucide-react";

export default function SkillsLearning({ mainRole, safeData, skills_intelligence }) {
  return (
    <>
      {/* ── GRID: SKILLS INTELLIGENCE & LEARNING RECOMMENDATIONS ── */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", 
        gap: "2rem",
        marginBottom: "2.5rem"
      }}>
      
        {/* Skills Intelligence */}
        <motion.section 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          style={{ 
            background: "rgba(255,255,255,0.02)", 
            border: "1px solid rgba(255,255,255,0.06)", 
            padding: "2rem", 
            borderRadius: "20px"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Code size={18} style={{ color: "#8b5cf6" }} />
              <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Skills Intelligence</h2>
            </div>
            <span style={{ 
              color: "#10b981", 
              background: "rgba(16, 185, 129, 0.1)", 
              padding: "0.25rem 0.5rem", 
              borderRadius: "6px", 
              fontSize: "0.75rem", 
              fontWeight: "bold" 
            }}>
              Growth: {skills_intelligence.growth_estimate}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {skills_intelligence.top_skills.length > 0 ? (
              skills_intelligence.top_skills.map((skill, idx) => {
                const maxFrequency = Math.max(...Object.values(skills_intelligence.skill_frequency));
                const frequency = skills_intelligence.skill_frequency[skill];
                const barWidth = `${(frequency / (maxFrequency || 1)) * 100}%`;
              
                return (
                  <div key={idx} style={{ background: "rgba(255,255,255,0.01)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.03)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem", fontSize: "0.9rem" }}>
                      <span style={{ color: "#fff", fontWeight: "500" }}>{skill}</span>
                      <span style={{ color: "#a1a1aa" }}>Verified {frequency}x</span>
                    </div>
                    {/* Micro Progress Bar */}
                    <div style={{ width: "100%", height: "4px", background: "rgba(255,255,255,0.06)", borderRadius: "2px" }}>
                      <div style={{ width: barWidth, height: "100%", background: "linear-gradient(90deg, #6366f1, #8b5cf6)", borderRadius: "2px" }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ color: "#71717a", textAlign: "center", padding: "2rem 0" }}>No skills parsed yet.</div>
            )}
          </div>
        </motion.section>




        {/* ── Recruiter Simulation (Track 3) ── */}
        <RecruiterSimulation 
          resumeText={safeData.user_info?.bio || 'No resume data available. Upload your resume first.'} 
          targetRole={mainRole} 
        />
      </div>
    </>
  );
}
