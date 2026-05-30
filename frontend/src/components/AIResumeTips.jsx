import React from "react";
import { motion } from "framer-motion";
import { Brain, Target, BarChart, FileText, Wrench, FolderOpen } from "lucide-react";

const tips = [
  {
    icon: <Target className="tip-icon" />,
    title: "Tailor Your Resume for Every Role",
    text: "Use relevant keywords from the job description to boost ATS visibility and show your alignment with the company’s goals.",
  },
  {
    icon: <BarChart className="tip-icon" />,
    title: "Show Measurable Impact",
    text: "Replace generic lines with data-driven outcomes — e.g., 'Increased engagement by 22%' instead of 'Helped improve engagement'.",
  },
  {
    icon: <FileText className="tip-icon" />,
    title: "Keep Your Format Simple",
    text: "Avoid design-heavy layouts. Clean, structured resumes are easier for recruiters and ATS systems to scan effectively.",
  },
  {
    icon: <Wrench className="tip-icon" />,
    title: "Highlight Technical Keywords",
    text: "Include essential tools and frameworks like Python, React, TensorFlow, or Power BI to showcase relevant expertise.",
  },
  {
    icon: <FolderOpen className="tip-icon" />,
    title: "Add a Projects Section",
    text: "Show hands-on experience through real-world projects — recruiters value practical application over theory.",
  },
  {
    icon: <Brain className="tip-icon" />,
    title: "Use Professional File Names",
    text: "Save your resume as ‘Firstname_Lastname_Resume.pdf’. Small detail, big difference for professionalism.",
  },
];

export default function AIResumeTips() {
  return (
    <section className="ai-tips-section" id="ai-tips">
      <motion.h2
        className="ai-tips-title"
        initial={{ opacity: 0, y: -20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        ✨ Smart Resume Tips
      </motion.h2>

      <div className="ai-tips-grid">
        {tips.map((tip, index) => (
          <motion.div
            key={index}
            className="ai-tip-card-pro"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{
              scale: 1.02,
              boxShadow: "0 6px 22px rgba(124, 58, 237, 0.25)",
              transition: { duration: 0.25, ease: "easeOut" },
            }}


          >
            <div className="ai-tip-icon">{tip.icon}</div>
            <h3>{tip.title}</h3>
            <p>{tip.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
