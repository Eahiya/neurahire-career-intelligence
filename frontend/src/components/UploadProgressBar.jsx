// ============================================
// UploadProgressBar.jsx — Glassmorphic Status Ticker
// Premium step-by-step progress tracking
// ============================================
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2 } from "lucide-react";

const STEPS = [
    { id: "parse", label: "Resume Parsed", duration: 1000 },
    { id: "skills", label: "Skill Matching", duration: 1200 },
    { id: "role", label: "Role Intelligence", duration: 1200 },
    { id: "career", label: "Career Analysis", duration: 1000 },
    { id: "recommendations", label: "Recommendations Syncing", duration: 800 },
];

export default function UploadProgressBar({ active }) {
    const [currentStep, setCurrentStep] = useState(0);

    useEffect(() => {
        if (!active) { setCurrentStep(0); return; }

        let step = 0;
        const advance = () => {
            if (step >= STEPS.length - 1) return;
            step += 1;
            setCurrentStep(step);
            setTimeout(advance, STEPS[step].duration);
        };

        setCurrentStep(0);
        const t = setTimeout(advance, STEPS[0].duration);
        return () => clearTimeout(t);
    }, [active]);

    if (!active) return null;

    const pct = Math.min(100, Math.round(((currentStep + 1) / STEPS.length) * 100));

    return (
        <AnimatePresence>
            {active && (
                <motion.div
                    className="upb-container"
                    initial={{ opacity: 0, scale: 0.98, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98, y: -8 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                >
                    {/* Header Details */}
                    <div className="upb-header">
                        <div className="upb-header__meta">
                            <span className="upb-badge">Synthesizing Profile Vectors</span>
                            <h4 className="upb-title">
                                {STEPS[Math.min(currentStep, STEPS.length - 1)].label}
                            </h4>
                        </div>
                        <div className="upb-counter">
                            <span className="upb-counter__value">{pct}</span>
                            <span className="upb-counter__unit">%</span>
                        </div>
                    </div>

                    {/* Progress Track */}
                    <div className="upb-track-wrapper">
                        <div className="upb-track">
                            <motion.div
                                className="upb-fill"
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.4, ease: "circOut" }}
                            />
                        </div>
                    </div>

                    <hr className="upb-divider" />

                    {/* Dynamic List */}
                    <div className="upb-steps-grid">
                        {STEPS.map((step, i) => {
                            const isDone = i < currentStep;
                            const isActive = i === currentStep;

                            return (
                                <div
                                    key={step.id}
                                    className={`upb-step-row ${isDone ? "is-done" : isActive ? "is-active" : ""}`}
                                >
                                    <div className="upb-indicator">
                                        {isDone ? (
                                            <motion.div
                                                initial={{ scale: 0.6, opacity: 0 }}
                                                animate={{ scale: 1, opacity: 1 }}
                                                className="upb-icon__done"
                                            >
                                                <Check size={11} strokeWidth={3} />
                                            </motion.div>
                                        ) : isActive ? (
                                            <div className="upb-icon__active">
                                                <Loader2 className="upb-spinner" size={11} />
                                            </div>
                                        ) : (
                                            <div className="upb-icon__pending" />
                                        )}
                                    </div>
                                    <span className="upb-step-label">{step.label}</span>
                                </div>
                            );
                        })}
                    </div>

                    <style>{`
                        .upb-container {
                            background: rgba(255, 255, 255, 0.03);
                            backdrop-filter: blur(12px);
                            border: 1px solid rgba(255, 255, 255, 0.08);
                            border-radius: 16px;
                            padding: 1.5rem;
                            box-shadow: 0 10px 35px rgba(0, 0, 0, 0.25);
                            display: flex;
                            flex-direction: column;
                            gap: 1.25rem;
                            max-width: 580px;
                            width: 100%;
                            margin: 1.5rem auto;
                            font-family: system-ui, -apple-system, sans-serif;
                            text-align: left;
                        }

                        .upb-header {
                            display: flex;
                            justify-content: space-between;
                            align-items: flex-end;
                        }
                        
                        .upb-badge {
                            font-size: 0.7rem;
                            text-transform: uppercase;
                            letter-spacing: 0.05em;
                            font-weight: 700;
                            color: var(--indigo-400);
                            background: rgb(var(--indigo-400-rgb) / 0.12);
                            border: 1px solid rgb(var(--indigo-400-rgb) / 0.2);
                            padding: 0.25rem 0.6rem;
                            border-radius: 99px;
                            display: inline-block;
                            margin-bottom: 0.4rem;
                        }
                        
                        .upb-title {
                            margin: 0;
                            font-size: 1.05rem;
                            font-weight: 700;
                            color: #ffffff;
                        }
                        
                        .upb-counter {
                            display: flex;
                            align-items: baseline;
                            line-height: 1;
                        }
                        
                        .upb-counter__value {
                            font-size: 2rem;
                            font-weight: 800;
                            color: #ffffff;
                            font-variant-numeric: tabular-nums;
                        }
                        
                        .upb-counter__unit {
                            font-size: 0.9rem;
                            font-weight: 500;
                            color: var(--zinc-500);
                            margin-left: 2px;
                        }

                        .upb-track-wrapper {
                            padding: 2px 0;
                        }
                        
                        .upb-track {
                            height: 6px;
                            background: rgba(255, 255, 255, 0.04);
                            border-radius: 99px;
                            overflow: hidden;
                        }
                        
                        .upb-fill {
                            height: 100%;
                            background: linear-gradient(90deg, var(--indigo-500), var(--emerald-500));
                            border-radius: 99px;
                        }

                        .upb-divider {
                            border: 0;
                            border-top: 1px solid rgba(255, 255, 255, 0.06);
                            margin: 0;
                        }

                        .upb-steps-grid {
                            display: grid;
                            grid-template-columns: repeat(2, 1fr);
                            gap: 0.75rem 1.5rem;
                        }
                        
                        .upb-step-row {
                            display: flex;
                            align-items: center;
                            gap: 0.65rem;
                            opacity: 0.35;
                            transition: opacity 0.3s ease;
                        }
                        
                        .upb-step-row.is-active {
                            opacity: 1;
                        }
                        
                        .upb-step-row.is-done {
                            opacity: 0.8;
                        }

                        .upb-indicator {
                            width: 18px;
                            height: 18px;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            flex-shrink: 0;
                            position: relative;
                        }
                        
                        .upb-icon__done {
                            width: 100%;
                            height: 100%;
                            border-radius: 50%;
                            background: var(--emerald-400);
                            color: #121214;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            font-weight: bold;
                        }
                        
                        .upb-icon__active {
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            width: 100%;
                            height: 100%;
                        }

                        .upb-spinner {
                            color: var(--indigo-400);
                            animation: upb-spinning 1s linear infinite;
                        }

                        @keyframes upb-spinning {
                            from { transform: rotate(0deg); }
                            to { transform: rotate(360deg); }
                        }

                        .upb-icon__pending {
                            width: 6px;
                            height: 6px;
                            border-radius: 50%;
                            background: rgba(255, 255, 255, 0.2);
                        }
                        
                        .upb-step-label {
                            font-size: 0.8rem;
                            color: var(--zinc-400);
                            font-weight: 500;
                            transition: color 0.25s;
                        }
                        
                        .upb-step-row.is-active .upb-step-label {
                            color: #ffffff;
                            font-weight: 600;
                        }
                        
                        .upb-step-row.is-done .upb-step-label {
                            color: #ffffff;
                        }

                        @media (max-width: 480px) {
                            .upb-container { padding: 1.25rem; }
                            .upb-steps-grid { grid-template-columns: 1fr; gap: 0.65rem; }
                            .upb-counter__value { font-size: 1.75rem; }
                        }
                    `}</style>
                </motion.div>
            )}
        </AnimatePresence>
    );
}