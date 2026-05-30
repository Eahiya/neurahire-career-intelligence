import React from "react";
import { motion } from "framer-motion";

const stats = [
  { value: "100+", label: "Resumes Analyzed" },
  { value: "95%", label: "User Satisfaction" },
  { value: "200+", label: "Students Using" },
  { value: "15s", label: "Avg. Analysis Time" },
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
