import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, LogOut, LayoutDashboard, FileText, Sparkles, ChevronDown, Menu, X, Bell, Mail, Camera, Trophy, AlertTriangle, Lightbulb, CheckCircle, Check, Trash, CreditCard, Code2, Search, Target, Kanban, Home, UserCircle, Briefcase, Flame } from "lucide-react";
import logo from "../assets/neurahire-logo.png";
import { fetchCareerInsights, markCareerInsightRead, updateProfilePicture, deleteProfilePicture } from "../utils/apiClient";
import { getCroppedImg } from "../utils/cropImage";
import ProfilePictureModal from "./ProfilePictureModal";
import CreditDisplay from "./billing/CreditDisplay";
import { triggerDevelopmentModal } from "./UnderDevelopmentModal";

import { toast } from "react-hot-toast";
import "./Navbar.css";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, handleLogout, updateUser } = useAuth();
  const dropRef = useRef(null);

  const [insights, setInsights] = useState([]);
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);

  // Task 6: Easy Crop Modal State
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);

  const handleDevelopmentClick = (e) => {
    e.preventDefault();
    triggerDevelopmentModal();
    setDropOpen(false);
    setMenuOpen(false);
  };

  const handleSaveAvatar = async (src, pixels) => {
    if (!src || !pixels) return;
    setAvatarLoading(true);
    try {
      const croppedBase64 = await getCroppedImg(src, pixels);
      if (!croppedBase64) {
        throw new Error("Failed to crop image canvas");
      }
      
      const res = await updateProfilePicture(croppedBase64);
      if (res && res.status === "success") {
        updateUser({ profile_picture_url: res.profile_picture_url });
        toast.success("🎉 Profile avatar updated successfully!");
        handleCloseAvatarModal();
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to update avatar profile picture.");
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarLoading(true);
    try {
      const res = await deleteProfilePicture();
      if (res && res.status === "success") {
        updateUser({ profile_picture_url: null });
        toast.success("👋 Profile picture removed.");
        handleCloseAvatarModal();
      }
    } catch (err) {
      console.error(err);
      toast.error("❌ Failed to remove avatar.");
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleCloseAvatarModal = () => {
    setAvatarModalOpen(false);
  };

  const loadInsights = useCallback(async () => {
    if (!user) return;
    if (document.visibilityState !== "visible") return;
    try {
      const res = await fetchCareerInsights();
      if (res && res.status === "success") {
        setInsights(res.insights);
      }
    } catch (err) {
      console.warn("Failed to load insights. Is the backend running?");
    }
  }, [user]);

  useEffect(() => {
    loadInsights();
    
    // Poll every 60 seconds (optimized from 30s)
    const interval = setInterval(loadInsights, 60000);
    
    // Fetch immediately when the user returns to the tab
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        loadInsights();
      }
    };
    
    document.addEventListener("visibilitychange", handleVisibility);
    
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [loadInsights]);

  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false);
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setBellOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const handleMarkRead = async (insightId) => {
    // Optimistically update UI so it feels instant
    setInsights(prev => prev.map(i => i.id === insightId ? { ...i, read: true } : i));
    try {
      await markCareerInsightRead(insightId);
      // Wait to ensure backend DB is updated before refetching to avoid race condition cache
      setTimeout(() => {
        loadInsights();
      }, 1000);
    } catch (err) {
      console.error(err);
      // Revert optimism if failed
      loadInsights();
    }
  };

  const handleDismiss = async (e, insightId) => {
    e.stopPropagation();
    setInsights(prev => prev.filter(i => i.id !== insightId));
    try {
      await markCareerInsightRead(insightId);
    } catch(err) {}
  };

  const handleMarkAllRead = async () => {
    const unread = insights.filter(i => !i.read);
    if (unread.length === 0) return;
    setInsights(prev => prev.map(i => ({ ...i, read: true }))); // Optimistic UI
    try {
      await Promise.all(unread.map(i => markCareerInsightRead(i.id)));
    } catch (err) {}
  };

  const handleClearAll = () => {
    setInsights([]);
    handleMarkAllRead();
  };

  const unreadCount = insights.filter(i => !i.read).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const scrollToSection = (id) => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => _scroll(id), 350);
    } else {
      _scroll(id);
    }
    setMenuOpen(false);
  };
  const _scroll = (id) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 88, behavior: "smooth" });
  };

  const openPalette = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("nh:command-palette"));
  };

  const handleLogoutClick = () => { setDropOpen(false); setMenuOpen(false); handleLogout(); navigate("/"); };
  const isActive = (path) => location.pathname === path;
  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  return (
    <>
      <nav className={`nh-nav ${scrolled ? "nh-nav--scrolled" : "nh-nav--top"}`}>
        <div className="nh-nav__inner">

          {/* ── Logo ── */}
          <a
            href="/"
            className="nh-nav__logo"
            onClick={e => { e.preventDefault(); scrollToSection("hero"); }}
          >
            <img src={logo} alt="NeuraHire" width="34" height="34" className="nh-nav__logo-img" />
            <span className="nh-nav__logo-text">NeuraHire</span>
          </a>

          {/* ── Desktop nav links (centred) ── */}
          <ul className="nh-nav__links">
            <li>
              <a
                href="#hero"
                className="nh-nav__link"
                onClick={e => { e.preventDefault(); scrollToSection("hero"); }}
              >
                Product
              </a>
            </li>
            <li>
              <a
                href="#how-it-works"
                className="nh-nav__link"
                onClick={e => { e.preventDefault(); scrollToSection("how-it-works"); }}
              >
                How it works
              </a>
            </li>
            <li>
              <a
                href="#upload"
                className="nh-nav__link"
                onClick={e => { e.preventDefault(); scrollToSection("upload"); }}
              >
                Analyze
              </a>
            </li>
            {user && (
              <>
                <li>
                  <Link
                    to="/resume-studio"
                    onClick={handleDevelopmentClick}
                    className={`nh-nav__link ${isActive("/resume-studio") ? "nh-nav__link--active" : ""}`}
                  >
                    Resume Studio
                  </Link>
                </li>
                <li>
                  <Link
                    to="/ai-interview"
                    className={`nh-nav__link ${isActive("/ai-interview") ? "nh-nav__link--active" : ""}`}
                  >
                    AI Interview
                  </Link>
                </li>
                <li>
                  <Link
                    to="/dsa"
                    className="nh-nav__link"
                    style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      gap: 6,
                      background: isActive("/dsa") ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))",
                      color: isActive("/dsa") ? "white" : "#a5b4fc",
                      padding: "8px 16px",
                      borderRadius: "100px",
                      fontWeight: 600,
                      textDecoration: "none",
                      letterSpacing: "0.01em",
                      transition: "all 0.2s",
                      boxShadow: isActive("/dsa") ? "0 0 16px rgba(99,102,241,0.4)" : "none",
                    }}
                  >
                    <Code2 size={13} />
                    DSA Playground
                  </Link>
                </li>
              </>
            )}

            {/* <li>
              <Link
                to="/pricing"
                className={`nh-nav__link ${isActive("/pricing") ? "nh-nav__link--active" : ""}`}
              >
                Pricing
              </Link>
            </li> */}
          </ul>

          {/* ── Right-side actions ── */}
          <div className="nh-nav__actions">
            {user ? (
              <div className="nh-nav__actions-group" style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                <button
                  className="nh-nav__cmdk-trigger"
                  onClick={openPalette}
                  title="Search — Ctrl/⌘ + K"
                  aria-label="Open command palette"
                >
                  <Search size={14} />
                  <span className="nh-nav__cmdk-text">Search</span>
                  <kbd className="nh-nav__cmdk-kbd">⌘K</kbd>
                </button>
                <CreditDisplay />
                {/* ── Bell Notification Dropdown ── */}
                <div style={{ position: "relative" }} ref={bellRef}>
                  <button
                    className="nh-nav__bell-btn"
                    onClick={() => setBellOpen(!bellOpen)}
                    style={{ background: "transparent", border: "none", color: scrolled ? "#fff" : "#a1a1aa", cursor: "pointer", position: "relative", padding: "0.25rem", display: "flex", alignItems: "center", transition: "color 0.2s" }}
                    onMouseOver={e => e.currentTarget.style.color = "#fff"}
                    onMouseOut={e => e.currentTarget.style.color = scrolled ? "#fff" : "#a1a1aa"}
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span style={{ position: "absolute", top: -4, right: -4, width: "16px", height: "16px", background: "#6366f1", borderRadius: "50%", color: "#fff", fontSize: "9px", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 10px rgba(99,102,241,0.5)" }}>
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  
                  {bellOpen && (() => {
                    // Grouping Logic
                    let displayInsights = [...insights];
                    const achievements = displayInsights.filter(i => i.type === "achievement" || i.title?.toLowerCase().includes("achievement"));
                    if (achievements.length > 2) {
                      displayInsights = displayInsights.filter(i => !(i.type === "achievement" || i.title?.toLowerCase().includes("achievement")));
                      displayInsights.unshift({
                        id: "grouped-achievements",
                        type: "achievement",
                        title: `${achievements.length} new achievements unlocked`,
                        message: "Multiple major milestones reached. Check your career profile.",
                        read: achievements.every(a => a.read),
                        priority: "medium"
                      });
                    }
                    const slicedInsights = displayInsights.slice(0, 7);

                    return (
                      <div 
                        className="nh-notification-dropdown" 
                        style={{ 
                          position: "absolute",
                          right: 0,
                          top: "3rem",
                          zIndex: 99999,
                          background: "#09090b",
                          border: "1px solid #27272a",
                          borderRadius: "12px",
                          boxShadow: "0 24px 48px rgba(0,0,0,0.6)",
                          display: "flex",
                          flexDirection: "column",
                          maxHeight: "480px",
                          animation: "dropdownFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
                          overflow: "hidden"
                        }}
                      >
                        {/* Premium Header */}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.85rem 1rem", borderBottom: "1px solid #27272a" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <span style={{ fontWeight: "600", fontSize: "0.85rem", color: "#f8fafc" }}>Notifications</span>
                            {unreadCount > 0 && (
                              <span style={{ background: "#fafafa", color: "#09090b", fontSize: "0.65rem", fontWeight: "700", padding: "2px 6px", borderRadius: "4px" }}>
                                {unreadCount} new
                              </span>
                            )}
                          </div>
                          <div style={{ display: "flex", gap: "12px" }}>
                            {unreadCount > 0 && (
                              <button 
                                onClick={handleMarkAllRead}
                                title="Mark all as read"
                                style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", padding: 0, transition: "color 0.2s" }}
                                onMouseOver={e => e.currentTarget.style.color = "#fff"}
                                onMouseOut={e => e.currentTarget.style.color = "#94a3b8"}
                              >
                                <Check size={14} />
                              </button>
                            )}
                            {insights.length > 0 && (
                              <button 
                                onClick={handleClearAll}
                                title="Clear all"
                                style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", padding: 0, transition: "color 0.2s" }}
                                onMouseOver={e => e.currentTarget.style.color = "#fff"}
                                onMouseOut={e => e.currentTarget.style.color = "#94a3b8"}
                              >
                                <Trash size={14} />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Notification List */}
                        <div className="premium-scroll" style={{ overflowY: "auto", flex: 1, padding: "0.5rem" }}>
                          {slicedInsights.length === 0 ? (
                            <div style={{ padding: "3rem 1rem", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                              <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, rgba(16,185,129,0.1), transparent)", border: "1px solid rgba(16,185,129,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "#10b981" }}>
                                <CheckCircle size={18} />
                              </div>
                              <div>
                                <div style={{ color: "#f8fafc", fontSize: "0.85rem", fontWeight: "600", marginBottom: "2px" }}>All caught up ✨</div>
                                <div style={{ color: "#64748b", fontSize: "0.75rem" }}>No new career intelligence updates.</div>
                              </div>
                            </div>
                          ) : (
                            slicedInsights.map((ins) => {
                              let Icon = Sparkles;
                              let iconColor = "#38bdf8";
                              let iconBg = "#18181b";

                              if (ins.type === "achievement" || ins.title?.toLowerCase().includes("achievement")) {
                                Icon = Trophy;
                                iconColor = "#fbbf24";
                                iconBg = "#18181b";
                              } else if (ins.type === "streak") {
                                Icon = Flame;
                                iconColor = "#f97316";
                                iconBg = "#18181b";
                              } else if (ins.type === "mission") {
                                Icon = Target;
                                iconColor = "#818cf8";
                                iconBg = "#18181b";
                              } else if (ins.priority === "high") {
                                Icon = AlertTriangle;
                                iconColor = "#f87171";
                                iconBg = "#18181b";
                              } else if (ins.type === "career_tip" || ins.priority === "low") {
                                Icon = Lightbulb;
                                iconColor = "#10b981";
                                iconBg = "#18181b";
                              }

                              let fakeTime = "Recently";
                              if (ins.created_at) {
                                const diff = Date.now() - new Date(ins.created_at).getTime();
                                const mins = Math.floor(diff / 60000);
                                if (mins < 1) fakeTime = "Just now";
                                else if (mins < 60) fakeTime = `${mins}m ago`;
                                else if (mins < 1440) fakeTime = `${Math.floor(mins / 60)}h ago`;
                                else if (mins < 2880) fakeTime = "Yesterday";
                                else fakeTime = `${Math.floor(mins / 1440)}d ago`;
                              }

                              return (
                                <div 
                                  key={ins.id}
                                  onClick={() => { if(!ins.read) handleMarkRead(ins.id); }}
                                  style={{
                                    display: "flex",
                                    alignItems: "flex-start",
                                    gap: "12px",
                                    padding: "0.6rem 0.5rem",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    transition: "background 0.2s",
                                    background: "transparent",
                                    opacity: ins.read ? 0.6 : 1,
                                    position: "relative"
                                  }}
                                  className="group hover:bg-white/5"
                                >
                                  {/* Left Icon */}
                                  <div style={{ flexShrink: 0, width: "28px", height: "28px", borderRadius: "6px", background: iconBg, color: iconColor, display: "flex", alignItems: "center", justifyContent: "center", marginTop: "2px" }}>
                                    <Icon size={14} />
                                  </div>

                                  {/* Content */}
                                  <div style={{ flex: 1, minWidth: 0, paddingRight: "16px" }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
                                      <h5 
                                        style={{ margin: 0, fontSize: "0.8rem", fontWeight: ins.read ? "500" : "600", color: "#f8fafc", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
                                      >
                                        {ins.title}
                                      </h5>
                                      {!ins.read && <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: iconColor, flexShrink: 0 }} />}
                                    </div>
                                    <p 
                                      style={{ margin: 0, fontSize: "0.75rem", color: "#94a3b8", lineHeight: "1.35", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                                    >
                                      {ins.message}
                                    </p>
                                    <div style={{ fontSize: "0.65rem", color: "#64748b", marginTop: "4px" }}>
                                      {fakeTime}
                                    </div>
                                  </div>

                                  {/* Hover Dismiss */}
                                  <button
                                    onClick={(e) => handleDismiss(e, ins.id)}
                                    className="opacity-0 group-hover:opacity-100"
                                    style={{ position: "absolute", right: "0.5rem", top: "0.6rem", background: "#27272a", border: "none", color: "#a1a1aa", borderRadius: "4px", padding: "2px", cursor: "pointer", transition: "opacity 0.2s" }}
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* ── User Avatar Dropdown & Menu ── */}
                <div className="nh-nav__user-menu" ref={dropRef}>
                  <button
                    className="nh-nav__avatar-btn"
                    onClick={() => setDropOpen(!dropOpen)}
                    aria-expanded={dropOpen}
                    style={{ background: "transparent", border: "none", padding: 0, display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}
                  >
                    {user.profile_picture_url ? (
                      <img 
                        src={user.profile_picture_url} 
                        alt={user.name} 
                        className="nh-nav__avatar" 
                        style={{ width: "32px", height: "32px", borderRadius: "50%", objectFit: "cover", border: "1.5px solid rgba(99,102,241,0.4)" }} 
                      />
                    ) : (
                      <span className="nh-nav__avatar" style={{ background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", color: "#fff", width: "32px", height: "32px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem", fontWeight: "700" }}>{initials}</span>
                    )}
                    <span className="nh-nav__username" style={{ color: "#e2e8f0", fontSize: "0.9rem", fontWeight: "500" }}>{user.name?.split(" ")[0]}</span>
                    <ChevronDown
                      size={14}
                      style={{
                        opacity: 0.5,
                        transition: "transform 0.2s",
                        transform: dropOpen ? "rotate(180deg)" : "none",
                        color: "#a1a1aa"
                      }}
                    />
                  </button>
                  {dropOpen && (
                    <div className="nh-nav__dropdown" style={{ right: 0, top: "120%", width: "220px", background: "rgba(10,10,12,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", backdropFilter: "blur(12px)", padding: "0.5rem" }}>
                      <Link
                        to="/dashboard"
                        className="nh-nav__drop-item"
                        onClick={() => setDropOpen(false)}
                      >
                        <LayoutDashboard size={14} /> Dashboard
                      </Link>
                      <Link
                        to="/career-profile"
                        className="nh-nav__drop-item"
                        onClick={() => setDropOpen(false)}
                      >
                        <User size={14} /> Career Profile
                      </Link>
                      <Link
                        to="/pipeline"
                        className="nh-nav__drop-item"
                        onClick={() => setDropOpen(false)}
                      >
                        <Kanban size={14} /> Application Pipeline
                      </Link>
                      <Link
                        to="/skill-gap"
                        className="nh-nav__drop-item"
                        onClick={() => setDropOpen(false)}
                      >
                        <Target size={14} /> Skill-Gap Intelligence
                      </Link>
                      <Link
                        to="/dsa"
                        className="nh-nav__drop-item"
                        onClick={() => setDropOpen(false)}
                        style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))", borderLeft: "2px solid #6366f1" }}
                      >
                        <Code2 size={14} style={{ color: "#6366f1" }} />
                        <span style={{ background: "linear-gradient(135deg, #a5b4fc, #c4b5fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 700 }}>DSA Playground</span>
                        <span style={{ marginLeft: "auto", fontSize: "0.65rem", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", padding: "1px 5px", borderRadius: 4, fontWeight: 700 }}>NEW</span>
                      </Link>
                      <Link
                        to="/my-reports"
                        className="nh-nav__drop-item"
                        onClick={() => setDropOpen(false)}
                      >
                        <FileText size={14} /> My Reports
                      </Link>
                      <Link
                        to="/communications"
                        className="nh-nav__drop-item"
                        onClick={() => setDropOpen(false)}
                      >
                        <Mail size={14} /> Outreach Workspace
                      </Link>
                      <Link
                        to="/billing"
                        className="nh-nav__drop-item"
                        onClick={() => setDropOpen(false)}
                      >
                        <CreditCard size={14} /> Billing & Plan
                      </Link>
                      
                      {/* Edit Avatar Crop Modal Action */}
                      <button
                        className="nh-nav__drop-item"
                        onClick={() => { setDropOpen(false); setAvatarModalOpen(true); }}
                        style={{ background: "transparent", border: "none", width: "100%", textAlign: "left", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", color: "#e2e8f0" }}
                      >
                        <Camera size={14} /> Edit Avatar
                      </button>

                      <div className="nh-nav__drop-divider" style={{ height: "1px", background: "rgba(255,255,255,0.06)", margin: "0.4rem 0" }} />

                      <button
                        className="nh-nav__drop-item nh-nav__drop-item--danger"
                        onClick={handleLogoutClick}
                        style={{ color: "#ef4444" }}
                      >
                        <LogOut size={14} /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <button
                  className="nh-nav__cmdk-trigger"
                  onClick={openPalette}
                  title="Search — Ctrl/⌘ + K"
                  aria-label="Open command palette"
                >
                  <Search size={14} />
                  <span className="nh-nav__cmdk-text">Search</span>
                  <kbd className="nh-nav__cmdk-kbd">⌘K</kbd>
                </button>
                {/* <Link to="/pricing" className="nh-nav__login-btn">Pricing</Link> */}
                <Link to="/login" className="nh-nav__login-btn">Sign in</Link>
                <Link to="/register" className="nh-nav__cta-btn">Get Started</Link>
              </>
            )}

            {/* Hamburger — mobile only */}
            <button
              className="nh-nav__hamburger"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile Drawer ── */}
      {menuOpen && <div className="nh-mobile-overlay" onClick={() => setMenuOpen(false)} />}
      <div className={`nh-mobile-drawer ${menuOpen ? "nh-mobile-drawer--open" : ""}`}>
        <div className="nh-mobile-drawer__inner">
          {user && (
            <>
              {/* User Info Section */}
              <div className="nh-mobile-user">
                {user.profile_picture_url ? (
                  <img 
                    src={user.profile_picture_url} 
                    alt={user.name} 
                    className="nh-mobile-user-avatar" 
                    style={{ width: "48px", height: "48px", borderRadius: "50%", objectFit: "cover", border: "1.5px solid rgba(99,102,241,0.4)" }} 
                  />
                ) : (
                  <div className="nh-mobile-user-avatar" style={{ background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)", color: "#fff", width: "48px", height: "48px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem", fontWeight: "700" }}>{initials}</div>
                )}
                <div className="nh-mobile-user-info">
                  <div className="nh-mobile-user-name">{user.name}</div>
                  <div className="nh-mobile-user-email">{user.email}</div>
                </div>
              </div>
              
              <div className="nh-mobile-divider" />
            </>
          )}
          
          {/* Navigation Links */}
          <button className="nh-mobile-search-btn" onClick={openPalette}>
            <Search size={18} /> Search everything
          </button>
          
          <a href="#hero" className="nh-mobile-link" onClick={e => { e.preventDefault(); scrollToSection("hero"); }}>
            <Home size={18} /> Home
          </a>
          <a href="#upload" className="nh-mobile-link" onClick={e => { e.preventDefault(); scrollToSection("upload"); }}>
            <Sparkles size={18} /> Analyze
          </a>
          <a href="#how-it-works" className="nh-mobile-link" onClick={e => { e.preventDefault(); scrollToSection("how-it-works"); }}>
            <Lightbulb size={18} /> How It Works
          </a>
          
          {user && (
            <>
              <div className="nh-mobile-divider" />
              <Link to="/ai-interview" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                <UserCircle size={18} /> AI Interview
              </Link>
              <Link to="/resume-studio" className="nh-mobile-link" onClick={handleDevelopmentClick}>
                <Code2 size={18} /> AI Studio
              </Link>
              <Link to="/opportunities" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                <Briefcase size={18} /> Opportunities
              </Link>
              <Link to="/communications" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                <Mail size={18} /> Outreach Workspace
              </Link>
              <Link to="/dashboard" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                <LayoutDashboard size={18} /> Dashboard
              </Link>
              <Link to="/career-profile" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                <UserCircle size={18} /> Career Profile
              </Link>

              <Link to="/pipeline" className="nh-mobile-link" onClick={() => setMenuOpen(false)} style={{ gap: "10px" }}>
                <Kanban size={16} /> Application Pipeline
              </Link>
              <Link to="/skill-gap" className="nh-mobile-link" onClick={() => setMenuOpen(false)} style={{ gap: "10px" }}>
                <Target size={16} /> Skill-Gap Intelligence
              </Link>
              <Link to="/dsa" className="nh-mobile-link" onClick={() => setMenuOpen(false)}
                style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))", borderLeft: "3px solid #6366f1" }}
              >
                <Code2 size={16} style={{ color: "#6366f1" }} />
                <span style={{ background: "linear-gradient(135deg, #a5b4fc, #c4b5fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontWeight: 700 }}>DSA Playground</span>
                <span style={{ marginLeft: "auto", fontSize: "0.65rem", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white", padding: "2px 6px", borderRadius: 6, fontWeight: 700 }}>NEW</span>
              </Link>
              <Link to="/my-reports" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                My Reports
              </Link>
              
              <div className="nh-mobile-divider" />
              <button className="nh-mobile-link nh-mobile-link--danger" onClick={handleLogoutClick}>
                Sign out
              </button>
            </>
          )}
          
          {!user && (
            <>
              <div className="nh-mobile-divider" />
              <Link to="/login" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                Sign in
              </Link>
              <Link to="/register" className="nh-mobile-cta" onClick={() => setMenuOpen(false)}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>


      {/* ── Task 6: Premium Profile Picture Modal ── */}
      <ProfilePictureModal
        isOpen={avatarModalOpen}
        onClose={handleCloseAvatarModal}
        onSave={handleSaveAvatar}
        onRemove={handleRemoveAvatar}
        currentAvatarUrl={user?.profile_picture_url}
        loading={avatarLoading}
      />

    </>
  );
}
