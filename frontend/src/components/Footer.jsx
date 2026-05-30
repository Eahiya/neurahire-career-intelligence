// ============================================
// Footer.jsx — Industry-Grade v2.0
// ============================================
import React from "react";
import { Link } from "react-router-dom";
import { Zap, Github, Linkedin, Twitter } from "lucide-react";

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
          <div className="nh-footer__socials">
            <a href="#" aria-label="GitHub" className="nh-footer__social"><Github size={16} /></a>
            <a href="#" aria-label="LinkedIn" className="nh-footer__social"><Linkedin size={16} /></a>
            <a href="#" aria-label="Twitter" className="nh-footer__social"><Twitter size={16} /></a>
          </div>
        </div>

        {/* Links */}
        <div className="nh-footer__links">
          <div className="nh-footer__col">
            <h4>Product</h4>
            <a href="#analyzer">Analyze Career Profile</a>
            <a href="#how-it-works">How It Works</a>
            <a href="/resume-studio">AI Studio</a>
            <a href="/dashboard">Dashboard</a>
          </div>
          <div className="nh-footer__col">
            <h4>Account</h4>
            <a href="/login">Sign In</a>
            <a href="/register">Create Account</a>
            <a href="/my-reports">My Reports</a>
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
        .nh-footer__tagline { font-size: 0.85rem; color: var(--text-3); line-height: 1.6; margin-bottom: 1.25rem; }
        .nh-footer__socials { display: flex; gap: 0.5rem; }
        .nh-footer__social {
          width: 34px; height: 34px; display: flex; align-items: center; justify-content: center;
          border-radius: 8px; border: 1px solid var(--border); color: var(--text-3);
          text-decoration: none; transition: all 0.15s ease;
        }
        .nh-footer__social:hover { color: var(--text-1); border-color: rgba(255,255,255,0.15); background: rgba(255,255,255,0.05); }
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
