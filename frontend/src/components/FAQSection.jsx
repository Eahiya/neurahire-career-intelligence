import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "How accurate is the AI ATS scoring?",
    answer: "Our AI engine uses large language models to analyze your resume against common ATS parsing rules and keyword-matching patterns, giving you practical feedback on how to improve your resume's compatibility with automated screening systems."
  },
  {
    question: "Is my resume data and personal information secure?",
    answer: "Absolutely. We do not store your raw resume files after analysis. Any extracted data is encrypted, strictly confidential, and never sold to third parties or used for external model training."
  },
  {
    question: "What resume file formats are supported?",
    answer: "Currently, we fully support PDF uploads. PDF is the universal industry standard for maintaining consistent formatting, parsing integrity, and avoiding word processor rendering issues."
  },
  {
    question: "Can I optimize my resume for specific job roles?",
    answer: "Yes. By pasting a specific Job Description during the upload process, NeuraHire will calibrate its analysis against those exact requirements, identifying critical skill gaps and keyword mirroring opportunities."
  },
  {
    question: "How does NeuraHire identify skill gaps?",
    answer: "The AI deeply compares your extracted skills and experience context against the baseline requirements of the target role, highlighting missing core competencies and suggesting executive-level phrasing."
  },
  {
    question: "Does the platform help with formatting issues?",
    answer: "Yes. The analysis engine flags complex tables, multi-column layouts, and unreadable fonts that traditionally break ATS parsers, guiding you toward a clean, machine-readable structure."
  }
];

const FAQItem = ({ faq, isOpen, onClick }) => {
  return (
    <div className={`faq-item ${isOpen ? "open" : ""}`}>
      <button className="faq-question-btn" onClick={onClick} aria-expanded={isOpen}>
        <span className="faq-question-text">{faq.question}</span>
        <motion.div
          className="faq-icon-wrap"
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <ChevronDown size={20} />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="faq-answer-wrap"
          >
            <div className="faq-answer-content">
              {faq.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0); // First one open by default

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <section className="faq-section-wrapper" id="faq">
      <motion.div 
        className="section-header-uni"
        initial={{ opacity: 0, y: 20 }} 
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} 
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <h2 className="section-title-uni">
          Frequently Asked <span className="title-gradient-uni">Questions</span>
        </h2>
        <p className="section-sub-uni">
          Everything you need to know about NeuraHire and AI resume optimization.
        </p>
      </motion.div>

      <div className="faq-list-container">
        {faqs.map((faq, index) => (
          <FAQItem 
            key={index} 
            faq={faq} 
            isOpen={openIndex === index} 
            onClick={() => handleToggle(index)} 
          />
        ))}
      </div>
    </section>
  );
}
