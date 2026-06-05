// ============================================
// Footer.jsx — Industry-Grade v2.0
// ============================================
import React from "react";
import { Link } from "react-router-dom";
import { Zap } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="nh-footer">
      <div className="nh-footer__inner">
        {/* Brand */}
        <div className="nh-footer__brand">
          <div className="nh-footer__logo">
            <Zap size={16} color="#6366f1" fill="#6366f1" />
            <span>NeuraHire</span>
          </div>
          <p className="nh-footer__tagline">
            AI-powered Career Intelligence Engine for modern job seekers.
          </p>
        </div>

        {/* Links */}
        <div className="nh-footer__links">
          <div className="nh-footer__col">
            <h4>Product</h4>
            <Link to="/career-profile">Analyze Career Profile</Link>
            <Link to="/">How It Works</Link>
            <Link to="/resume-studio">AI Studio</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
          <div className="nh-footer__col">
            <h4>Account</h4>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Create Account</Link>
            <Link to="/my-reports">My Reports</Link>
          </div>
        </div>
      </div>

      <div className="nh-footer__bottom">
        <span>© {year} NeuraHire. All rights reserved.</span>
        <Link to="/terms" style={{ color: "var(--text-3)", textDecoration: "none", fontSize: "0.8rem", transition: "color 0.15s" }} onMouseEnter={(e) => e.target.style.color = "var(--text-1)"} onMouseLeave={(e) => e.target.style.color = "var(--text-3)"}>
          Terms & Conditions
        </Link>
      </div>

      <style>{`
        .nh-footer {
          border-top: 1px solid var(--border);
          background: var(--bg-base);
          padding: 3.5rem 1.5rem 1.5rem;
          margin-top: 4rem;
        }
        .nh-footer__inner {
          max-width: 1100px; margin: 0 auto;
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 3rem; flex-wrap: wrap;
          padding-bottom: 2.5rem; border-bottom: 1px solid var(--border);
        }
        .nh-footer__brand { max-width: 260px; }
        .nh-footer__logo {
          display: flex; align-items: center; gap: 7px;
          font-family: 'DM Sans',sans-serif; font-weight: 700; font-size: 1rem;
          color: var(--text-1); margin-bottom: 0.75rem;
        }
        .nh-footer__tagline { font-size: 0.85rem; color: var(--text-3); line-height: 1.6; margin-bottom: 0; }
        /* Links */
        .nh-footer__links { display: flex; gap: 3.5rem; flex-wrap: wrap; }
        .nh-footer__col { display: flex; flex-direction: column; gap: 0.65rem; }
        .nh-footer__col h4 { font-size: 0.78rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-1); margin-bottom: 0.25rem; }
        .nh-footer__col a { font-size: 0.875rem; color: var(--text-3); text-decoration: none; transition: color 0.15s; }
        .nh-footer__col a:hover { color: var(--text-1); }
        /* Bottom */
        .nh-footer__bottom {
          max-width: 1100px; margin: 1.5rem auto 0;
          display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem;
          font-size: 0.8rem; color: var(--text-3);
        }
        .nh-footer__made { color: var(--text-3); font-style: italic; }
      `}</style>
    </footer>
  );
}
