//components/AISuggestions.jsx

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function AISuggestions({ result }) {
  const [tips, setTips] = useState([]);
  const [summary, setSummary] = useState("");

  useEffect(() => {
    if (!result) return;

    const suggestions = [];

    // 🔍 Keyword Match Feedback
    if (result.similarity_score < 60) {
      suggestions.push({
        text: "Your keyword match is low — align resume wording with the job description’s language.",
        level: "critical",
        icon: "⚠️",
      });
    } else if (result.similarity_score < 80) {
      suggestions.push({
        text: "Good start! You can still improve match score by adding specific tools or technologies from the JD.",
        level: "moderate",
        icon: "🧩",
      });
    } else {
      suggestions.push({
        text: "Excellent match! Your resume aligns strongly with the job description’s keywords.",
        level: "positive",
        icon: "✅",
      });
    }

    // 🧠 AI Relevance Feedback
    if (result.ai_score < 65) {
      suggestions.push({
        text: "Your resume might lack contextual relevance — focus on results and achievements, not just skill lists.",
        level: "critical",
        icon: "📉",
      });
    } else if (result.ai_score < 85) {
      suggestions.push({
        text: "Nice work! You can improve further by quantifying your achievements (e.g., 'Increased efficiency by 25%').",
        level: "moderate",
        icon: "📊",
      });
    } else {
      suggestions.push({
        text: "Your resume shows strong contextual relevance — great storytelling balance!",
        level: "positive",
        icon: "🚀",
      });
    }

    // 🧩 Missing Skills
    if ((result.missing_skills || []).length > 0) {
      const topMissing = result.missing_skills.slice(0, 3).join(", ");
      suggestions.push({
        text: `Consider adding these missing skills: ${topMissing}.`,
        level: "moderate",
        icon: "🧠",
      });
    } else {
      suggestions.push({
        text: "No critical skills missing — your resume is well-optimized!",
        level: "positive",
        icon: "🎯",
      });
    }

    // 💡 General Tip
    suggestions.push({
      text: "Pro Tip 💡: Tailor your resume summary for each role. Recruiters love concise, role-specific intros!",
      level: "info",
      icon: "💬",
    });

    // 🧮 Overall Summary
    if (result.ai_score >= 85 && result.similarity_score >= 80) {
      setSummary("🌟 Excellent — Your resume is AI-optimized and job-ready!");
    } else if (result.ai_score >= 70 && result.similarity_score >= 65) {
      setSummary("⚙️ Good foundation — a few tweaks can boost your match score further.");
    } else {
      setSummary("🚨 Needs attention — improve keyword and contextual alignment for better results.");
    }

    // Sort critical suggestions first
    const priorityOrder = { critical: 1, moderate: 2, info: 3, positive: 4 };
    suggestions.sort((a, b) => priorityOrder[a.level] - priorityOrder[b.level]);

    setTips(suggestions);
  }, [result]);

  return (
    <motion.section
      className="ai-suggestions"
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* Header */}
      <motion.h2
        className="ai-suggestions-title bg-gradient-to-r from-blue-500 via-purple-500 to-yellow-400 bg-clip-text text-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        🧠 Smart AI Suggestions
      </motion.h2>

      {/* Summary Banner */}
      <motion.div
        className="ai-summary-banner"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        {summary}
      </motion.div>

      {/* Suggestions List */}
      <div className="ai-suggestions-box">
        {tips.map((tip, i) => (
          <motion.div
            key={i}
            className={`ai-tip ai-${tip.level}`}
            initial={{ opacity: 0, x: 25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
            whileHover={{
              scale: 1.03,
              boxShadow: "0 0 12px rgba(255,255,255,0.1)",
            }}
          >
            <span className="ai-tip-icon">{tip.icon}</span> {tip.text}
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
