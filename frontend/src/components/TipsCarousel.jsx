import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, TrendingUp, Target, Zap, Award, ChevronLeft, ChevronRight } from "lucide-react";

const STRATEGIES = [
  {
    id: 1,
    icon: <Target size={20} color="#60a5fa" />,
    title: "Keyword Mirroring",
    insight: "Align specific terms with the job description to bypass ATS filters effortlessly.",
    badge: "ATS Optimized"
  },
  {
    id: 2,
    icon: <Brain size={20} color="#a78bfa" />,
    title: "AI Tone Refinement",
    insight: "Calibrate your professional tone for a modern, confident executive presentation.",
    badge: "High Impact"
  },
  {
    id: 3,
    icon: <TrendingUp size={20} color="#34d399" />,
    title: "Metric Injection",
    insight: "Quantify achievements. Hard numbers immediately build deep recruiter trust.",
    badge: "Essential"
  },
  {
    id: 4,
    icon: <Zap size={20} color="#fbbf24" />,
    title: "Format Simplification",
    insight: "Remove complex layouts. Clean, structured designs scan perfectly.",
    badge: "ATS Friendly"
  },
  {
    id: 5,
    icon: <Award size={20} color="#fb7185" />,
    title: "Authority Positioning",
    insight: "Move specialized credentials higher to immediately establish dominance.",
    badge: "Executive Presence"
  }
];

export default function TipsCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0); // 1 for right, -1 for left
  const [isHovered, setIsHovered] = useState(false);
  const total = STRATEGIES.length;

  // Slow, calm autoplay
  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setDirection(1);
      setCurrentIndex((prev) => (prev + 1) % total);
    }, 12000); // 12s - very calm
    return () => clearInterval(interval);
  }, [isHovered, total]);

  const handleNext = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  };

  const slideVariants = {
    hidden: (dir) => ({
      x: dir > 0 ? 50 : -50,
      opacity: 0,
    }),
    visible: {
      x: 0,
      opacity: 1,
      transition: { duration: 0.4, ease: "easeOut" }
    },
    exit: (dir) => ({
      x: dir > 0 ? -50 : 50,
      opacity: 0,
      transition: { duration: 0.3, ease: "easeIn" }
    })
  };

  return (
    <section 
      className="tips-carousel-pro" 
      onMouseEnter={() => setIsHovered(true)} 
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div 
        className="section-header-uni"
        initial={{ opacity: 0, y: 20 }} 
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} 
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <h2 className="section-title-uni">
          Precision Resume <span className="title-gradient-uni">Strategies</span>
        </h2>
        <p className="section-sub-uni">
          Recruiter-calibrated optimization signals designed to improve ATS visibility and hiring impact.
        </p>
      </motion.div>

      <div className="minimal-slider-wrap">
        <div className="minimal-track">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="minimal-card"
            >
              <div className="minimal-card-header">
                <div className="minimal-icon-wrap">
                  {STRATEGIES[currentIndex].icon}
                </div>
                <span className="minimal-badge">{STRATEGIES[currentIndex].badge}</span>
              </div>
              
              <div>
                <h3 className="minimal-title">{STRATEGIES[currentIndex].title}</h3>
                <p className="minimal-insight">{STRATEGIES[currentIndex].insight}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="minimal-controls">
          <button className="minimal-arrow" onClick={handlePrev} aria-label="Previous strategy">
            <ChevronLeft size={20} />
          </button>
          
          <div className="minimal-dots">
            {STRATEGIES.map((_, i) => (
              <span 
                key={i} 
                className={`minimal-dot ${i === currentIndex ? "active" : ""}`} 
                onClick={() => {
                  setDirection(i > currentIndex ? 1 : -1);
                  setCurrentIndex(i);
                }}
              />
            ))}
          </div>

          <button className="minimal-arrow" onClick={handleNext} aria-label="Next strategy">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
