import React from "react";
import { motion } from "framer-motion";

export default function RiskTrend({ trend = [] }) {
  if (!trend.length) return null;

  const latest = trend[trend.length - 1];
  const first = trend[0];

  const delta = Math.round(first.risk_score - latest.risk_score);

  return (
    <motion.div
      className="rf-risk-trend"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h3>📉 Resume Risk Trend</h3>

      <div className="rf-risk-line">
        {trend.map((t, i) => (
          <div key={i} className="rf-risk-point">
            <span
              className={`dot ${t.risk_level.toLowerCase()}`}
              title={`Version ${t.version}`}
            />
          </div>
        ))}
      </div>

      <p className="rf-risk-summary">
        {delta > 0 ? (
          <>✅ Risk reduced by <strong>{delta}%</strong> over time</>
        ) : (
          <>⚠️ Risk increased by <strong>{Math.abs(delta)}%</strong></>
        )}
      </p>
    </motion.div>
  );
}
