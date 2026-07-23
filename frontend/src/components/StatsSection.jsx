import React from "react";
import { motion } from "framer-motion";

const stats = [
  { value: "7+", label: "AI-Powered Tools" },
  { value: "PDF", label: "Upload & Analyze" },
  { value: "<60s", label: "To First Insights" },
  { value: "Free", label: "To Get Started" },
];

export default function StatsSection() {
  return (
    <section className="stats-section">
      <div className="stats-grid">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            className="stat-card"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.15 }}
          >
            <h3>{s.value}</h3>
            <p>{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
