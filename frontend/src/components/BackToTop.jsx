// ============================================
// BackToTop.jsx — Smooth Scroll to Top Button
// ============================================
import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility, { passive: true });
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  return (
    <>
      <style>{`
        .back-to-top {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, var(--indigo-500), var(--violet-500));
          color: white;
          border: none;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 20px rgb(var(--indigo-500-rgb) / 0.3);
          z-index: 1000;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .back-to-top:hover {
          background: linear-gradient(135deg, #4f52d9, var(--violet-600));
          box-shadow: 0 6px 30px rgb(var(--indigo-500-rgb) / 0.4);
          transform: translateY(-2px);
        }

        .back-to-top:active {
          transform: translateY(0) scale(0.95);
        }

        .back-to-top__tooltip {
          position: absolute;
          right: 100%;
          top: 50%;
          transform: translateY(-50%);
          margin-right: 0.75rem;
          background: rgba(0, 0, 0, 0.9);
          color: white;
          padding: 0.5rem 0.75rem;
          border-radius: 6px;
          font-size: 0.75rem;
          font-weight: 500;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s ease;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .back-to-top:hover .back-to-top__tooltip {
          opacity: 1;
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .back-to-top {
            bottom: 1.5rem;
            right: 1.5rem;
            width: 44px;
            height: 44px;
          }

          .back-to-top__tooltip {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .back-to-top {
            bottom: 1rem;
            right: 1rem;
            width: 40px;
            height: 40px;
          }

          .back-to-top svg {
            width: 16px;
            height: 16px;
          }
        }
      `}</style>
      
      <AnimatePresence>
        {isVisible && (
          <motion.button
            className="back-to-top"
            onClick={scrollToTop}
            aria-label="Back to top"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowUp size={18} />
            <span className="back-to-top__tooltip">Back to top</span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
