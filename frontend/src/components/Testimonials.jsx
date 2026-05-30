import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";

const testimonials = [
  {
    name: "Hritick Jain",
    role: "Senior Analyst",
    company: "LatentView Analytics",
    initials: "HJ",
    feedback:
      "Accurate keyword analysis and compatibility with a highly intuitive user experience. It immediately elevated my resume structure.",
  },
  {
    name: "Abuzar A",
    role: "AIML Specialist",
    company: "SKCT",
    initials: "AA",
    feedback:
      "A beautiful design, intuitive UI, and incredibly practical suggestions. The ATS parsing simulation gave me exactly what I needed to bypass filters.",
  },
  {
    name: "Vividhan L",
    role: "IT Engineering",
    company: "SKCT",
    initials: "VL",
    feedback:
      "The platform is extremely professional with clear, actionable guidance. It serves as an essential companion for modern job applications.",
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
          What Our Users <span className="title-gradient-uni">Say</span>
        </h2>
        <p className="section-sub-uni">
          Discover how our career intelligence platform is transforming professional trajectories.
        </p>
      </motion.div>

      <div className="premium-testimonial-grid">
        {testimonials.map((t, i) => (
          <motion.div
            key={i}
            className="premium-testimonial-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: i * 0.15, ease: "easeOut" }}
          >
            <div className="quote-icon-bg">
              <Quote size={60} strokeWidth={1} />
            </div>
            
            <div className="card-content-top">
              <div className="stars-wrap">
                {[...Array(5)].map((_, idx) => (
                  <Star key={idx} size={14} className="star-icon" fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <p className="premium-feedback">"{t.feedback}"</p>
            </div>

            <div className="card-identity-block">
              <div className="avatar-circle">
                {t.initials}
              </div>
              <div className="identity-text">
                <h4 className="user-name">{t.name}</h4>
                <p className="user-role">{t.role} <span className="user-company">• {t.company}</span></p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
