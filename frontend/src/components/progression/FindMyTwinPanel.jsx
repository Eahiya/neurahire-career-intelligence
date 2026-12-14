// Suggested skills and steps toward the user's next role. These are AI
// suggestions, not statistics about real people, and the panel says so.
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Compass, ArrowRight } from "lucide-react";
import { fetchTwinData } from "../../services/careerProgressionAiService";
import "./progression.css";

export default function FindMyTwinPanel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTwinData().then(res => {
      setData(res || null);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="pg-card" aria-busy="true">
        <div className="pg-skeleton" aria-hidden><span style={{ width: "40%" }} /><span /><span style={{ width: "70%" }} /></div>
      </div>
    );
  }

  if (data?.needs_analysis) {
    return (
      <p className="db-notice" role="status">
        <Compass size={14} aria-hidden /> Check a resume to get suggestions for your next role.
      </p>
    );
  }

  if (!data || (!data.skills?.length && !data.steps?.length)) {
    return (
      <p className="db-notice" role="status">
        <Compass size={14} aria-hidden /> Next-role suggestions are unavailable right now. Refresh to try again.
      </p>
    );
  }

  return (
    <motion.section className="pg-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} aria-label="Path to your next role">
      <h3 className="pg-title"><Compass size={16} /> Path to {data.targetRole}</h3>
      <p className="pg-sub">AI suggestions based on your latest resume check, not data about other people.</p>

      {data.skills?.length > 0 && (
        <>
          <div className="pg-label">Skills worth adding</div>
          <div className="pg-chips">
            {data.skills.map((skill) => <span key={skill} className="pg-chip">{skill}</span>)}
          </div>
        </>
      )}

      {data.steps?.length > 0 && (
        <>
          <div className="pg-label">Next steps</div>
          <ul className="pg-list">
            {data.steps.map((step) => (
              <li key={step}><ArrowRight size={14} /> <span>{step}</span></li>
            ))}
          </ul>
        </>
      )}
    </motion.section>
  );
}
