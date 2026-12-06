import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ArrowRight, Check, Plus, Target, Sparkles, Layers, ShieldCheck } from "lucide-react";
import "./HeroSection.css";

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const fadeUp = (delay = 0, y = 20) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE_SMOOTH },
});

/** Scroll to the resume upload, which sits right below the hero. */
function goToAnalyzer(e) {
  const target = document.getElementById("analyzer");
  if (!target) return;
  e.preventDefault();
  target.scrollIntoView({ behavior: "smooth", block: "start" });
}

// A sample of what an analysis shows. Labelled as an example on screen: these
// numbers are for a made-up resume, not a result or a statistic.
const EXAMPLE = {
  role: "Backend engineer → Senior Backend Engineer",
  score: 72,
  parts: [
    { label: "ATS keywords", value: 81 },
    { label: "Job match", value: 68 },
    { label: "Readability", value: 74 },
  ],
  found: ["Python", "FastAPI", "PostgreSQL", "Docker"],
  missing: ["Kubernetes", "Terraform", "Kafka"],
  changes: [
    "Add a number to 3 of your 5 experience bullets",
    "Mention Kubernetes, if you have used it",
    "Lead with your API work, not your coursework",
  ],
};

function ExampleReport() {
  return (
    <div className="nh-example" aria-label="Example analysis report for a sample resume">
      <div className="nh-example-head">
        <span className="nh-example-tag">Example report</span>
        <span className="nh-example-note">Sample resume, not real data</span>
      </div>
      <div className="nh-example-role">{EXAMPLE.role}</div>

      <div className="nh-example-score-row">
        <div className="nh-example-score">
          <span className="nh-example-score-num">{EXAMPLE.score}</span>
          <span className="nh-example-score-of">/100</span>
        </div>
        <div className="nh-example-parts">
          {EXAMPLE.parts.map((p) => (
            <div key={p.label} className="nh-example-part">
              <span>{p.label}</span>
              <div className="nh-example-bar" role="img" aria-label={`${p.label} ${p.value} out of 100`}>
                <div style={{ width: `${p.value}%` }} />
              </div>
              <span className="nh-example-part-val">{p.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="nh-example-label">Skills the job asks for</div>
      <div className="nh-example-chips">
        {EXAMPLE.found.map((s) => <span key={s} className="nh-chip nh-chip-found"><Check size={11} /> {s}</span>)}
        {EXAMPLE.missing.map((s) => <span key={s} className="nh-chip nh-chip-missing"><Plus size={11} /> {s}</span>)}
      </div>

      <div className="nh-example-label">Changes worth making first</div>
      <ol className="nh-example-changes">
        {EXAMPLE.changes.map((c) => <li key={c}>{c}</li>)}
      </ol>
    </div>
  );
}

export default function HeroSection() {
  const { user } = useAuth();

  return (
    <section id="hero-content" className="nh-hero-section">
      <div className="nh-hero-container">
        <div className="nh-hero-left">
          <motion.div {...fadeUp(0.1, 20)} className="nh-hero-eyebrow">
            <Sparkles size={12} />
            Free resume check · no sign-up needed
          </motion.div>

          <motion.h1 {...fadeUp(0.2, 30)} className="nh-hero-title">
            See your resume <span className="nh-hero-title-accent">the way a recruiter does.</span>
          </motion.h1>

          <motion.p {...fadeUp(0.3, 30)} className="nh-hero-sub">
            Upload your resume for an ATS score, the skills a job wants that you&apos;re missing,
            and the changes worth making first. Then practise with an AI interviewer.
          </motion.p>

          <motion.div className="nh-hero-ctas" {...fadeUp(0.4, 30)}>
            <a href="#analyzer" onClick={goToAnalyzer} className="nh7-cta-primary nh-hero-cta-primary">
              Check my resume
              <ArrowRight size={18} />
            </a>
            <Link to={user ? "/ai-interview" : "/register"} className="nh7-cta-ghost nh-hero-cta-ghost">
              {user ? "Practise an interview" : "Create a free account"}
            </Link>
          </motion.div>

          <motion.ul className="nh-hero-points" {...fadeUp(0.5, 30)}>
            <li><Target size={14} /> ATS score and job match</li>
            <li><Layers size={14} /> Missing skills for a role</li>
            <li><ShieldCheck size={14} /> Works without an account</li>
          </motion.ul>
        </div>

        <motion.div
          className="nh-hero-right"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: EASE_SMOOTH }}
        >
          <ExampleReport />
        </motion.div>
      </div>
    </section>
  );
}
