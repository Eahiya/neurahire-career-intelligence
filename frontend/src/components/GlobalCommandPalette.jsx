// ================================================================
// Global Command Palette — press ⌘K / Ctrl-K anywhere to jump around
// the app, run actions, or search. Keyboard-first, portal-rendered,
// and renders NOTHING when closed (zero idle cost).
//
// Open programmatically from anywhere:
//   window.dispatchEvent(new CustomEvent("nh:command-palette"))
// ================================================================
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Search, LayoutDashboard, FileText, Sparkles, Code2, User, Mail,
  CreditCard, Home, ShieldCheck, LogOut, LogIn, UploadCloud, Bot,
  Briefcase, CornerDownLeft, ArrowUp, ArrowDown, Command as CommandIcon,
} from "lucide-react";

/* Build the command set based on auth state. `run` receives helpers. */
function buildCommands({ user }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.pageYOffset - 88,
        behavior: "smooth",
      });
    }
  };

  const nav = [
    { id: "home", label: "Home", group: "Navigate", icon: Home, keywords: "landing start", run: ({ navigate }) => navigate("/") },
    { id: "dashboard", label: "Dashboard", group: "Navigate", icon: LayoutDashboard, keywords: "overview stats home", auth: true, run: ({ navigate }) => navigate("/dashboard") },
    { id: "studio", label: "Resume Studio", group: "Navigate", icon: Sparkles, keywords: "builder editor cv", auth: true, run: ({ navigate }) => navigate("/resume-studio") },
    { id: "interview", label: "AI Interview", group: "Navigate", icon: Bot, keywords: "mock practice questions", auth: true, run: ({ navigate }) => navigate("/ai-interview") },
    { id: "dsa", label: "DSA Playground", group: "Navigate", icon: Code2, keywords: "coding leetcode algorithms practice", auth: true, badge: "NEW", run: ({ navigate }) => navigate("/dsa") },
    { id: "career", label: "Career Profile", group: "Navigate", icon: User, keywords: "progression twin timeline", auth: true, run: ({ navigate }) => navigate("/career-profile") },
    { id: "opportunities", label: "Opportunities", group: "Navigate", icon: Briefcase, keywords: "jobs roles apply", auth: true, run: ({ navigate }) => navigate("/opportunities") },
    { id: "reports", label: "My Reports", group: "Navigate", icon: FileText, keywords: "history saved analysis", auth: true, run: ({ navigate }) => navigate("/my-reports") },
    { id: "outreach", label: "Outreach Workspace", group: "Navigate", icon: Mail, keywords: "communications cover letter messages", auth: true, run: ({ navigate }) => navigate("/communications") },
    { id: "billing", label: "Billing & Plan", group: "Navigate", icon: CreditCard, keywords: "subscription credits upgrade", auth: true, run: ({ navigate }) => navigate("/billing") },
    { id: "pricing", label: "Pricing", group: "Navigate", icon: CreditCard, keywords: "plans cost upgrade", run: ({ navigate }) => navigate("/pricing") },
    { id: "security", label: "Security", group: "Navigate", icon: ShieldCheck, keywords: "trust privacy safety", run: ({ navigate }) => navigate("/security") },
  ];

  const actions = [
    { id: "analyze", label: "Analyze a Resume", group: "Actions", icon: Search, keywords: "score check ats upload", run: ({ navigate }) => { navigate("/"); setTimeout(() => scrollTo("analyzer"), 350); } },
    { id: "upload", label: "Upload Resume", group: "Actions", icon: UploadCloud, keywords: "file pdf import", run: ({ navigate }) => { navigate("/"); setTimeout(() => scrollTo("upload"), 350); } },
  ];

  const account = user
    ? [{ id: "signout", label: "Sign Out", group: "Account", icon: LogOut, keywords: "logout exit", run: ({ logout, navigate }) => { logout?.(); navigate("/"); } }]
    : [
        { id: "signin", label: "Sign In", group: "Account", icon: LogIn, keywords: "login account", run: ({ navigate }) => navigate("/login") },
        { id: "signup", label: "Create Account", group: "Account", icon: User, keywords: "register get started signup", run: ({ navigate }) => navigate("/register") },
      ];

  return [...nav, ...actions, ...account].filter((c) => !c.auth || !!user);
}

/* Lightweight scorer: exact/startsWith/word-boundary/substring. */
function scoreCommand(cmd, q) {
  if (!q) return 1;
  const hay = `${cmd.label} ${cmd.keywords || ""}`.toLowerCase();
  const label = cmd.label.toLowerCase();
  if (label === q) return 100;
  if (label.startsWith(q)) return 80;
  if (hay.includes(` ${q}`)) return 60;
  if (hay.includes(q)) return 40;
  // loose subsequence match (e.g. "dsh" -> "dashboard")
  let i = 0;
  for (const ch of hay) { if (ch === q[i]) i++; if (i === q.length) return 20; }
  return 0;
}

export default function GlobalCommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, handleLogout } = useAuth();

  const commands = useMemo(() => buildCommands({ user }), [user]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return commands
      .map((c) => ({ c, s: scoreCommand(c, q) }))
      .filter((x) => x.s > 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.c);
  }, [commands, query]);

  const grouped = useMemo(() => {
    const map = new Map();
    results.forEach((c) => {
      if (!map.has(c.group)) map.set(c.group, []);
      map.get(c.group).push(c);
    });
    return [...map.entries()];
  }, [results]);

  const close = useCallback(() => { setOpen(false); setQuery(""); setActive(0); }, []);

  const runCommand = useCallback((cmd) => {
    if (!cmd) return;
    close();
    // defer so the overlay unmounts before navigation/scroll work
    requestAnimationFrame(() => cmd.run({ navigate, logout: handleLogout }));
  }, [navigate, handleLogout, close]);

  /* Global open shortcut + custom event trigger */
  useEffect(() => {
    const onKey = (e) => {
      const k = e.key?.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onTrigger = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("nh:command-palette", onTrigger);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("nh:command-palette", onTrigger);
    };
  }, []);

  /* Focus input & lock scroll while open */
  useEffect(() => {
    if (!open) return;
    setActive(0);
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  /* Reset highlight when the filtered set changes */
  useEffect(() => { setActive(0); }, [query]);

  /* Close palette automatically on route change */
  const lastPathRef = useRef(location.pathname);
  useEffect(() => {
    if (lastPathRef.current === location.pathname) return;
    lastPathRef.current = location.pathname;
    close();
  }, [location.pathname, close]);

  const onKeyDown = (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); runCommand(results[active]); }
  };

  /* Keep active option scrolled into view */
  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current.querySelector(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  if (!open) return null;

  // flat index across groups for arrow navigation
  let flatIdx = -1;

  return createPortal(
    <div className="nh-cmdk-overlay" onMouseDown={close} role="presentation">
      <div
        className="nh-cmdk"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="nh-cmdk__search">
          <Search size={18} className="nh-cmdk__search-icon" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search pages and actions…"
            className="nh-cmdk__input"
            aria-label="Search commands"
            autoComplete="off"
            spellCheck="false"
          />
          <kbd className="nh-cmdk__esc">ESC</kbd>
        </div>

        <div className="nh-cmdk__list" ref={listRef}>
          {results.length === 0 ? (
            <div className="nh-cmdk__empty">
              <Search size={22} style={{ opacity: 0.4 }} />
              <span>No results for “{query}”</span>
            </div>
          ) : (
            grouped.map(([group, items]) => (
              <div key={group} className="nh-cmdk__group">
                <div className="nh-cmdk__group-label">{group}</div>
                {items.map((cmd) => {
                  flatIdx += 1;
                  const idx = flatIdx;
                  const Icon = cmd.icon || Sparkles;
                  return (
                    <button
                      key={cmd.id}
                      data-idx={idx}
                      className={`nh-cmdk__item ${idx === active ? "is-active" : ""}`}
                      onMouseEnter={() => setActive(idx)}
                      onClick={() => runCommand(cmd)}
                      type="button"
                    >
                      <span className="nh-cmdk__item-icon"><Icon size={16} /></span>
                      <span className="nh-cmdk__item-label">{cmd.label}</span>
                      {cmd.badge && <span className="nh-cmdk__badge">{cmd.badge}</span>}
                      {idx === active && <CornerDownLeft size={14} className="nh-cmdk__enter" />}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="nh-cmdk__footer">
          <span className="nh-cmdk__hint"><ArrowUp size={11} /><ArrowDown size={11} /> navigate</span>
          <span className="nh-cmdk__hint"><CornerDownLeft size={11} /> select</span>
          <span className="nh-cmdk__hint nh-cmdk__hint--right">
            <CommandIcon size={11} /> NeuraHire
          </span>
        </div>
      </div>

      <style>{`
        .nh-cmdk-overlay {
          position: fixed; inset: 0; z-index: 100000;
          display: flex; align-items: flex-start; justify-content: center;
          padding: clamp(3rem, 12vh, 9rem) 1rem 2rem;
          background: rgba(3, 4, 8, 0.6);
          backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
          animation: nh-cmdk-fade 0.16s ease both;
        }
        .nh-cmdk {
          width: 100%; max-width: 580px;
          background: #0d0d12;
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          box-shadow: 0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgb(var(--indigo-500-rgb) / 0.08);
          overflow: hidden;
          display: flex; flex-direction: column;
          max-height: min(70vh, 560px);
          animation: nh-cmdk-pop 0.18s cubic-bezier(0.16,1,0.3,1) both;
        }
        .nh-cmdk__search {
          display: flex; align-items: center; gap: 10px;
          padding: 0 14px; height: 56px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
          flex-shrink: 0;
        }
        .nh-cmdk__search-icon { color: var(--zinc-500); flex-shrink: 0; }
        .nh-cmdk__input {
          flex: 1; background: transparent; border: none; outline: none;
          color: var(--zinc-100); font-size: 1rem; font-family: inherit;
        }
        .nh-cmdk__input::placeholder { color: var(--zinc-600); }
        .nh-cmdk__esc {
          font-size: 0.62rem; font-weight: 600; color: var(--zinc-500);
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 6px; padding: 3px 6px; letter-spacing: 0.05em;
        }
        .nh-cmdk__list { overflow-y: auto; padding: 8px; flex: 1; }
        .nh-cmdk__list::-webkit-scrollbar { width: 6px; }
        .nh-cmdk__list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 6px; }
        .nh-cmdk__group { margin-bottom: 6px; }
        .nh-cmdk__group-label {
          font-size: 0.66rem; font-weight: 600; letter-spacing: 0.08em;
          text-transform: uppercase; color: var(--zinc-600);
          padding: 8px 10px 4px;
        }
        .nh-cmdk__item {
          display: flex; align-items: center; gap: 11px; width: 100%;
          padding: 9px 10px; border-radius: 9px;
          background: transparent; border: none; cursor: pointer;
          color: var(--zinc-300); font-size: 0.9rem; font-family: inherit;
          text-align: left; transition: background 0.12s ease, color 0.12s ease;
        }
        .nh-cmdk__item.is-active { background: rgb(var(--indigo-500-rgb) / 0.16); color: #fff; }
        .nh-cmdk__item-icon {
          display: flex; align-items: center; justify-content: center;
          width: 28px; height: 28px; border-radius: 7px; flex-shrink: 0;
          background: rgba(255,255,255,0.05); color: var(--indigo-300);
        }
        .nh-cmdk__item.is-active .nh-cmdk__item-icon {
          background: rgb(var(--indigo-500-rgb) / 0.28); color: var(--indigo-200);
        }
        .nh-cmdk__item-label { flex: 1; }
        .nh-cmdk__badge {
          font-size: 0.6rem; font-weight: 700; letter-spacing: 0.03em;
          background: linear-gradient(135deg, var(--indigo-500), var(--violet-500)); color: #fff;
          padding: 2px 6px; border-radius: 5px;
        }
        .nh-cmdk__enter { color: var(--indigo-300); flex-shrink: 0; }
        .nh-cmdk__empty {
          display: flex; flex-direction: column; align-items: center; gap: 10px;
          padding: 3rem 1rem; color: var(--zinc-500); font-size: 0.88rem;
        }
        .nh-cmdk__footer {
          display: flex; align-items: center; gap: 16px;
          padding: 9px 14px; border-top: 1px solid rgba(255,255,255,0.07);
          flex-shrink: 0;
        }
        .nh-cmdk__hint {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 0.68rem; color: var(--zinc-600);
        }
        .nh-cmdk__hint--right { margin-left: auto; color: var(--indigo-500); font-weight: 600; }

        @keyframes nh-cmdk-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes nh-cmdk-pop {
          from { opacity: 0; transform: translateY(-8px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .nh-cmdk-overlay, .nh-cmdk { animation: none !important; }
        }
        @media (max-width: 560px) {
          .nh-cmdk-overlay { padding-top: 4.5rem; align-items: stretch; }
          .nh-cmdk { max-height: 80vh; }
        }
      `}</style>
    </div>,
    document.body
  );
}
