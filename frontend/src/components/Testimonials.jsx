import { motion } from "framer-motion";
import { Zap, Brain, Target } from "lucide-react";

const highlights = [
  {
    icon: Brain,
    title: "AI-Powered Resume Intelligence",
    description:
      "Get instant ATS scoring, keyword analysis, and recruiter-perspective feedback powered by advanced language models.",
  },
  {
    icon: Target,
    title: "Live Mock Interview Practice",
    description:
      "Practice with AI interviewers that adapt to your role, track eye contact and posture, and generate detailed performance reports.",
  },
  {
    icon: Zap,
    title: "Career Intelligence Suite",
    description:
      "From cover letter generation to DSA practice to job discovery, every tool works together to accelerate your career trajectory.",
  },
];

export default function Testimonials() {
  return (
    <section className="testimonials-section">
      <motion.div
        className="section-header-uni"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <h2 className="section-title-uni">
          Why <span className="title-gradient-uni">NeuraHire</span>
        </h2>
        <p className="section-sub-uni">
          A unified career intelligence platform built to give you a real edge.
        </p>
      </motion.div>

      <div className="premium-testimonial-grid">
        {highlights.map((h, i) => {
          const Icon = h.icon;
          return (
            <motion.div
              key={i}
              className="premium-testimonial-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: i * 0.15, ease: "easeOut" }}
            >
              <div className="card-content-top">
                <div style={{ marginBottom: "1rem" }}>
                  <Icon size={28} style={{ color: "#818cf8" }} />
                </div>
                <h4 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#f1f5f9", marginBottom: "0.75rem" }}>{h.title}</h4>
                <p className="premium-feedback">{h.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
