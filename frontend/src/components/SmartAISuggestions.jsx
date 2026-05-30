// components/SmartAISuggestions.jsx

import React from "react";
import { motion } from "framer-motion";

export default function SmartAISuggestions({ data }) {
  if (!data) return null;

  const {
    similarity_score = data.similarity_score ?? data.keyword_match ?? 0,
    ai_score = data.ai_score ?? data.ai_relevance ?? 0,
    ats_score = data.ats_score ?? data.ats_compatibility ?? 0,
  } = data;


  // 🧠 Dynamic suggestions based on score insights
  const dynamicSuggestions = [];

  if (similarity_score < 60)
    dynamicSuggestions.push("Improve keyword alignment — mirror key phrases from the job description.");
  if (ai_score < 70)
    dynamicSuggestions.push("Add contextual depth: describe impact, teamwork, and domain knowledge.");
  if (ats_score < 65)
    dynamicSuggestions.push("Optimize formatting for ATS: avoid tables, graphics, and use standard headings.");
  if (similarity_score >= 75 && ai_score >= 80)
    dynamicSuggestions.push("Excellent content alignment! Consider refining tone and narrative for clarity.");
  if (ai_score >= 85 && ats_score >= 85)
    dynamicSuggestions.push("Your resume is nearly perfect — fine-tune achievements with metrics and results.");

  // 🗂️ Fallback general suggestions
  const defaultSuggestions = [
    "Add more measurable achievements (use numbers & results).",
    "Use action verbs like 'Led', 'Implemented', or 'Optimized'.",
    "Highlight your tech stack and relevant certifications.",
    "Write a concise 2-line summary tailored to your target role.",
    "Ensure formatting consistency — font, spacing, and alignment.",
  ];

  const finalSuggestions = dynamicSuggestions.length
    ? dynamicSuggestions
    : defaultSuggestions;

  // 📊 Confidence message
  let summaryMessage = "Your resume has a strong foundation — great work!";
  if (ai_score < 60 || ats_score < 60) summaryMessage = "Significant improvements needed for better AI & ATS match.";
  else if (ai_score < 75) summaryMessage = "Good start — refine your structure and keyword balance.";
  else if (ai_score >= 85 && ats_score >= 85) summaryMessage = "Excellent! You’re almost job-ready.";

  return (
    <motion.section
      className="smart-ai-suggestions"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7 }}
    >
      {/* Header */}
      <motion.div
        className="smart-ai-header"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="smart-ai-title bg-gradient-to-r from-blue-500 via-purple-500 to-yellow-400 bg-clip-text text-transparent">
          🧠 Smart AI Suggestions
        </h2>
        <p className="smart-ai-desc">
          Personalized insights to refine your resume and maximize recruiter impact.
        </p>
        <div className="ai-summary-pill">{summaryMessage}</div>
      </motion.div>

      {/* Suggestions List */}
      <ul className="smart-ai-list">
        {finalSuggestions.map((tip, i) => (
          <motion.li
            key={i}
            className="smart-ai-item"
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.03, x: 6 }}
            transition={{ delay: i * 0.12, duration: 0.5 }}
          >
            <span className="smart-ai-icon">💡</span> {tip}
          </motion.li>
        ))}
      </ul>
    </motion.section>
  );
}
