// ============================================
// HowItWorks.jsx — Premium Enhanced v3.0
// Interactive timeline with advanced animations
// ============================================
import React from "react";
import { motion } from "framer-motion";
import { UploadCloud, ScanSearch, Lightbulb, Rocket, ArrowRight, Sparkles } from "lucide-react";

const STEPS = [
  {
    icon: <UploadCloud size={20} />,
    num: "01",
    title: "Upload Resume",
    desc: "Drop your PDF for instant AI analysis",
    accent: "#6366f1"
  },
  {
    icon: <ScanSearch size={20} />,
    num: "02",
    title: "Add Job",
    desc: "Paste job description for ATS scoring",
    accent: "#8b5cf6"
  },
  {
    icon: <Lightbulb size={20} />,
    num: "03",
    title: "Get Insights",
    desc: "Receive ATS score and improvement tips",
    accent: "#10b981"
  },
  {
    icon: <Rocket size={20} />,
    num: "04",
    title: "Apply Confidently",
    desc: "Submit your optimized resume",
    accent: "#f59e0b"
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="hiw">
      <div className="hiw__container">
        <motion.div className="section-header-uni"
          initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.6, ease: "easeOut" }}>
          <h2 className="section-title-uni">
            How It <span className="title-gradient-uni">Works</span>
          </h2>
          <p className="section-sub-uni">
            4 simple steps to optimize your resume
          </p>
        </motion.div>

        <div className="hiw__steps">
          {STEPS.map((step, i) => (
            <motion.div key={step.num} className="hiw__step"
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}>
              
              <motion.div className="hiw__step-number"
                style={{ background: step.accent }}
                whileHover={{ scale: 1.1 }}>
                {step.num}
              </motion.div>
              
              <motion.div className="hiw__step-icon"
                style={{ background: `${step.accent}15`, color: step.accent }}
                whileHover={{ scale: 1.05 }}>
                {step.icon}
              </motion.div>
              
              <div className="hiw__step-content">
                <h3 className="hiw__step-title">{step.title}</h3>
                <p className="hiw__step-desc">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{`
        .hiw {
          padding: 4rem 1.5rem;
          background: transparent;
          position: relative;
          z-index: 1;
          border-top: none;
        }
        
        .hiw__container {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .hiw__header {
          text-align: center;
          margin-bottom: 3rem;
        }
        
        .hiw__title {
          font-family: 'Inter', sans-serif;
          font-size: clamp(2rem, 4vw, 2.5rem);
          font-weight: 800;
          color: #ffffff;
          margin-bottom: 0.5rem;
        }
        
        .hiw__title-gradient {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .hiw__sub {
          color: #9ca3af;
          font-size: 1rem;
          margin: 0;
        }
        
        .hiw__steps {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
        }
        
        .hiw__step {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          backdrop-filter: blur(10px);
          transition: all 0.3s ease;
        }
        
        .hiw__step:hover {
          background: rgba(255, 255, 255, 0.08);
          transform: translateY(-4px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        
        .hiw__step-number {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 700;
          font-size: 0.875rem;
          flex-shrink: 0;
        }
        
        .hiw__step-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .hiw__step-content {
          flex: 1;
        }
        
        .hiw__step-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: #ffffff;
          margin: 0 0 0.25rem 0;
        }
        
        .hiw__step-desc {
          color: #9ca3af;
          font-size: 0.875rem;
          margin: 0;
          line-height: 1.4;
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
          .hiw {
            padding: 2.5rem 1rem;
          }
          
          .hiw__header {
            margin-bottom: 2rem;
          }
          
          .hiw__title {
            font-size: clamp(1.5rem, 6vw, 2rem);
            margin-bottom: 0.75rem;
          }
          
          .hiw__sub {
            font-size: 0.9rem;
          }
          
          .hiw__steps {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          
          .hiw__step {
            padding: 1.25rem;
            gap: 0.875rem;
            border-radius: 12px;
          }
          
          .hiw__step-number {
            width: 36px;
            height: 36px;
            font-size: 0.8rem;
          }
          
          .hiw__step-icon {
            width: 32px;
            height: 32px;
            border-radius: 8px;
          }
          
          .hiw__step-icon svg {
            width: 16px;
            height: 16px;
          }
          
          .hiw__step-title {
            font-size: 1rem;
            margin-bottom: 0.5rem;
          }
          
          .hiw__step-desc {
            font-size: 0.8rem;
            line-height: 1.5;
          }
        }

        @media (max-width: 480px) {
          .hiw {
            padding: 2rem 0.75rem;
          }
          
          .hiw__header {
            margin-bottom: 1.5rem;
          }
          
          .hiw__title {
            font-size: clamp(1.3rem, 8vw, 1.75rem);
          }
          
          .hiw__sub {
            font-size: 0.85rem;
          }
          
          .hiw__steps {
            gap: 0.875rem;
          }
          
          .hiw__step {
            padding: 1rem;
            gap: 0.75rem;
            border-radius: 10px;
          }
          
          .hiw__step-number {
            width: 32px;
            height: 32px;
            font-size: 0.75rem;
          }
          
          .hiw__step-icon {
            width: 28px;
            height: 28px;
            border-radius: 6px;
          }
          
          .hiw__step-icon svg {
            width: 14px;
            height: 14px;
          }
          
          .hiw__step-title {
            font-size: 0.95rem;
          }
          
          .hiw__step-desc {
            font-size: 0.75rem;
          }
        }
      `}</style>
    </section>
  );
}
