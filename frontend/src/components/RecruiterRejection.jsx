import React from "react";
import { motion } from "framer-motion";

export default function RecruiterRejection({ data }) {
  if (!data) return null;

  const { risk_score, risk_level, rejection_reasons } = data;

  return (
    <motion.div
      className={`rf-rejection rf-${risk_level.toLowerCase()}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h3>🚫 Why Recruiter Might Reject</h3>

      <div className="rf-risk-badge">
        Risk Score: <strong>{risk_score}%</strong> ({risk_level})
      </div>

      <ul>
        {rejection_reasons.map((r, i) => (
          <li key={i}>• {r}</li>
        ))}
      </ul>
    </motion.div>
  );
}
