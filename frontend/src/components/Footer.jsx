// ============================================
// Footer.jsx — Premium SaaS 3-Column System
// ============================================
import { Link } from "react-router-dom";
import logo from "../assets/neurahire-logo.png";
import { triggerDevelopmentModal } from "./UnderDevelopmentModal";

export default function Footer() {
  const year = new Date().getFullYear();
  
  return (
    <footer className="nh-premium-footer">
      {/* Top Border Glow */}
      <div className="nh-footer-glow-line" />
      
      <div className="nh-footer-container">
        
        {/* ─── TOP GRID ─── */}
        <div className="nh-footer-grid">
          
          {/* COL 1: BRAND */}
          <div className="nh-footer-brand-col">
            <Link to="/" className="nh-footer-logo-link">
              <div className="nh-footer-logo-icon">
                <img src={logo} alt="NeuraHire Logo" width="18" height="18" style={{ objectFit: 'contain' }} />
              </div>
              <span className="nh-footer-logo-text">NeuraHire</span>
            </Link>
            <p className="nh-footer-mission">
              Building the intelligence layer for modern careers. Navigate your professional trajectory with profound clarity.
            </p>
          </div>

          {/* COL 2: PLATFORM */}
          <div className="nh-footer-links-col">
            <h4>Platform</h4>
            <Link to="/resume-studio" onClick={(e) => { e.preventDefault(); triggerDevelopmentModal(); }}>Resume Studio</Link>
            <Link to="/career-profile">Career Intelligence</Link>
            <Link to="/ai-interview">AI Interviews</Link>
            <Link to="/opportunities">Opportunities</Link>
            <Link to="/pricing">Pricing</Link>
          </div>

          {/* COL 3: COMPANY */}
          <div className="nh-footer-links-col">
            <h4>Company</h4>
            <Link to="/about">About Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/security">Security</Link>
            <Link to="/ai-transparency">AI Transparency</Link>
          </div>
          
        </div>

        {/* ─── BOTTOM BAR ─── */}
        <div className="nh-footer-bottom">
          <div className="nh-footer-copyright">
            © {year} NeuraHire. All rights reserved.
          </div>
          <div className="nh-footer-crafted">
            AI can make mistakes.
          </div>
          <div className="nh-footer-legal-mini">
            <Link to="/privacy">Privacy</Link>
            <span className="dot">•</span>
            <Link to="/terms">Terms</Link>
          </div>
        </div>

      </div>

      <style>{`
        .nh-premium-footer {
          position: relative;
          background: var(--slate-950);
          border-top: 1px solid rgba(255,255,255,0.03);
          padding-top: 5rem;
          color: var(--slate-400);
          font-family: 'Inter', sans-serif;
          overflow: hidden;
        }
        
        .nh-footer-glow-line {
          position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgb(var(--indigo-500-rgb) / 0.5), transparent);
          opacity: 0.5;
        }

        .nh-footer-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }

        /* Grid Layout */
        .nh-footer-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 3rem;
          padding-bottom: 4rem;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }

        @media (max-width: 768px) {
          .nh-footer-grid {
            grid-template-columns: 1fr;
            gap: 2.5rem;
          }
          .nh-footer-brand-col { max-width: 100%; }
        }

        /* Col 1: Brand */
        .nh-footer-brand-col {
          text-align: left;
        }
        .nh-footer-logo-link {
          display: flex; align-items: center; gap: 10px;
          text-decoration: none; margin-bottom: 1.25rem;
          justify-content: flex-start;
        }
        .nh-footer-logo-icon {
          width: 32px; height: 32px; border-radius: 8px;
          background: rgb(var(--indigo-500-rgb) / 0.1); border: 1px solid rgb(var(--indigo-500-rgb) / 0.2);
          display: flex; align-items: center; justify-content: center;
        }
        .nh-footer-logo-text {
          font-family: 'DM Sans', sans-serif; font-size: 1.2rem;
          font-weight: 700; color: var(--slate-50); letter-spacing: -0.02em;
        }
        .nh-footer-mission {
          font-size: 0.95rem; line-height: 1.6; color: var(--slate-400);
          margin-bottom: 1.5rem; max-width: 320px;
        }

        /* Links Cols */
        .nh-footer-links-col {
          text-align: left;
        }
        .nh-footer-links-col h4 {
          font-size: 0.8rem; font-weight: 600; color: var(--slate-50);
          text-transform: uppercase; letter-spacing: 0.05em;
          margin-bottom: 1.25rem;
        }
        .nh-footer-links-col a {
          display: block; font-size: 0.9rem; color: var(--slate-400);
          text-decoration: none; margin-bottom: 0.85rem;
          transition: color 0.2s ease;
        }
        .nh-footer-links-col a:hover {
          color: var(--slate-50);
        }

        /* Bottom Bar */
        .nh-footer-bottom {
          display: flex; align-items: center; justify-content: space-between;
          padding: 2rem 0; font-size: 0.85rem; flex-wrap: wrap; gap: 1rem;
        }
        .nh-footer-crafted {
          color: var(--slate-500);
        }
        .nh-footer-legal-mini {
          display: flex; align-items: center; gap: 0.75rem;
        }
        .nh-footer-legal-mini a {
          color: var(--slate-400); text-decoration: none; transition: color 0.2s;
        }
        .nh-footer-legal-mini a:hover { color: var(--slate-50); }
        .nh-footer-legal-mini .dot { color: var(--slate-600); }
        
        @media (max-width: 768px) {
          .nh-footer-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 2.5rem 1.5rem;
          }
          .nh-footer-brand-col { 
            grid-column: span 2; 
            max-width: 100%; 
          }
          .nh-footer-bottom { 
            flex-direction: column; 
            align-items: flex-start; 
            gap: 1rem;
          }
          /* Explicitly ensuring left-alignment per request */
          .nh-footer-brand-col, .nh-footer-links-col { text-align: left; }
          .nh-footer-logo-link { justify-content: flex-start; }
          .nh-footer-mission { margin: 0 0 1.5rem 0; }
        }
      `}</style>
    </footer>
  );
}
