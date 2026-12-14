import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

export default function HeroAurora() {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    // Smooth mouse movement for subtle interaction
    const smoothX = useSpring(mouseX, { damping: 50, stiffness: 100 });
    const smoothY = useSpring(mouseY, { damping: 50, stiffness: 100 });

    useEffect(() => {
        const handleMouseMove = (e) => {
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;

            // Calculate normalized mouse position from -1 to 1
            const x = (clientX / innerWidth) * 2 - 1;
            const y = (clientY / innerHeight) * 2 - 1;

            mouseX.set(x);
            mouseY.set(y);
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    }, [mouseX, mouseY]);

    // Subtle background shift based on mouse
    const bgX = useTransform(smoothX, [-1, 1], ["-1%", "1%"]);
    const bgY = useTransform(smoothY, [-1, 1], ["-1%", "1%"]);

    // Generate elegant floating particles
    const particles = Array.from({ length: 12 }, (_, i) => ({
        id: i,
        size: Math.random() * 2 + 1,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        duration: Math.random() * 5 + 4, // perceptible but smooth
        delay: Math.random() * 3,
    }));

    return (
        <div className="hero-aurora-wrapper">
            <motion.div
                className="hero-aurora-interactive"
                style={{ x: bgX, y: bgY }}
            >
                <div className="aurora-blob aurora-blob-1" />
                <div className="aurora-blob aurora-blob-2" />
                <div className="aurora-blob aurora-blob-3" />
            </motion.div>

            {/* Simplified Floating Particles */}
            <div className="floating-particles">
                {particles.map(p => (
                    <div
                        key={p.id}
                        className="particle"
                        style={{
                            width: p.size,
                            height: p.size,
                            left: p.left,
                            top: p.top,
                            animationDuration: `${p.duration}s`,
                            animationDelay: `${p.delay}s`,
                        }}
                    />
                ))}
            </div>

            {/* Simple gradient overlay */}
            <div className="aurora-pulse"></div>

            <style>{`
        .hero-aurora-wrapper {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          width: 100vw; height: 100vh;
          overflow: hidden;
          background: linear-gradient(135deg, var(--gray-950) 0%, var(--slate-900) 50%, var(--gray-950) 100%);
          z-index: -1;
          pointer-events: none;
          isolation: isolate;
        }

        .hero-aurora-interactive {
          position: absolute;
          inset: -5%;
          width: 110%;
          height: 110%;
          filter: blur(20px);
          opacity: 0.65;
          transform-style: preserve-3d;
        }

        .aurora-blob {
          position: absolute;
          border-radius: 50%;
          mix-blend-mode: screen;
          will-change: transform;
        }

        .aurora-blob-1 {
          width: 45vw;
          height: 45vw;
          top: -5%;
          left: -5%;
          background: radial-gradient(circle, rgb(var(--indigo-500-rgb) / 0.4) 0%, transparent 70%);
          animation: blob1 18s ease-in-out infinite alternate;
        }

        .aurora-blob-2 {
          width: 55vw;
          height: 55vw;
          bottom: -10%;
          right: -5%;
          background: radial-gradient(circle, rgb(var(--violet-500-rgb) / 0.35) 0%, transparent 70%);
          animation: blob2 22s ease-in-out infinite alternate;
        }

        .aurora-blob-3 {
          width: 40vw;
          height: 40vw;
          top: 20%;
          left: 30%;
          background: radial-gradient(circle, rgb(var(--cyan-500-rgb) / 0.3) 0%, transparent 70%);
          animation: blob3 20s ease-in-out infinite alternate;
        }

        @keyframes blob1 {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(4vw, 3vh) scale(1.1); }
          100% { transform: translate(0, 0) scale(1); }
        }

        @keyframes blob2 {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-4vw, -3vh) scale(1.15); }
          100% { transform: translate(0, 0) scale(1); }
        }

        @keyframes blob3 {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(3vw, -4vh) scale(0.95); }
          100% { transform: translate(0, 0) scale(1); }
        }

        /* Simplified Floating Particles */
        .floating-particles {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 1;
        }

        .particle {
          position: absolute;
          background: rgba(255,255,255,0.3);
          border-radius: 50%;
          animation: floatUp linear infinite;
          box-shadow: 0 0 4px rgba(255,255,255,0.25);
        }

        @keyframes floatUp {
          0% {
            transform: translateY(100vh) scale(0);
            opacity: 0;
          }
          10% {
            opacity: 0.8;
            transform: scale(1);
          }
          90% {
            opacity: 0.8;
          }
          100% {
            transform: translateY(-20px) scale(0.3);
            opacity: 0;
          }
        }

        /* Simple gradient pulse overlay */
        .aurora-pulse {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 50% 50%, transparent 0%, rgb(var(--indigo-500-rgb) / 0.02) 40%, transparent 70%);
          animation: pulseScale 16s ease-in-out infinite;
          pointer-events: none;
          z-index: 0;
        }

        @keyframes pulseScale {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.05); opacity: 0.4; }
        }
      `}</style>
        </div>
    );
}
