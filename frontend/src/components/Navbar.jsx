import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { User, LogOut, LayoutDashboard, FileText, Sparkles, ChevronDown, Menu, X, Bell, Mail, Camera, Upload, Trash2, Trophy, AlertTriangle, Lightbulb, CheckCircle, Check, Trash, CreditCard, Code2 } from "lucide-react";
import logo from "../assets/neurahire-logo.png";
import { fetchCareerInsights, markCareerInsightRead, updateProfilePicture, deleteProfilePicture } from "../utils/apiClient";
import { getCroppedImg } from "../utils/cropImage";
import ProfilePictureModal from "./ProfilePictureModal";
import CreditDisplay from "./billing/CreditDisplay";

import { toast } from "react-hot-toast";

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

  // Task 1: Intelligence Inbox Tab Filtering
  const [activeInboxTab, setActiveInboxTab] = useState("all");

  // Task 6: Easy Crop Modal State
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarLoading, setAvatarLoading] = useState(false);
  
  // DSA Playground Under Development Warning
  const [showDsaWarning, setShowDsaWarning] = useState(false);

  const handleDsaClick = (e) => {
    e.preventDefault();
    setShowDsaWarning(true);
    setDropOpen(false);
    setMenuOpen(false);
  };

  const onFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      // Validation: Size < 5MB
      if (file.size > 5 * 1024 * 1024) {
        toast.error("⚠️ Image file is too large! Maximum limit is 5MB.");
        return;
      }
      // Validation: Allowed types
      const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        toast.error("⚠️ Invalid image format! Allowed formats: JPG, JPEG, PNG, WEBP.");
        return;
      }
      
      const reader = new FileReader();
      reader.addEventListener("load", () => setImageSrc(reader.result));
      reader.readAsDataURL(file);
    }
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

  const loadInsights = async () => {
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
  };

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
  }, [user]);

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
    window.addEventListener("scroll", onScroll);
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
                    onClick={handleDsaClick}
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
              <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                <CreditDisplay />
                {/* ── Bell Notification Dropdown ── */}
                <div style={{ position: "relative" }} ref={bellRef}>
                  <button 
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
                        <style>{`
                          @keyframes dropdownFadeIn {
                            0% { opacity: 0; transform: translateY(6px); }
                            100% { opacity: 1; transform: translateY(0); }
                          }
                          .premium-scroll::-webkit-scrollbar { width: 4px; }
                          .premium-scroll::-webkit-scrollbar-track { background: transparent; }
                          .premium-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }
                          .premium-scroll::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
                        `}</style>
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
                            slicedInsights.map((ins, idx) => {
                              let Icon = Sparkles;
                              let iconColor = "#38bdf8";
                              let iconBg = "#18181b";

                              if (ins.type === "achievement" || ins.title?.toLowerCase().includes("achievement")) {
                                Icon = Trophy;
                                iconColor = "#fbbf24";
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

                              const timeStamps = ["Just now", "2m ago", "12m ago", "1h ago", "3h ago", "Yesterday", "Yesterday"];
                              const fakeTime = timeStamps[idx] || "Yesterday";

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
                    <div className="nh-nav__dropdown" style={{ right: 0, top: "120%", width: "220px", background: "rgba(10,10,12,0.85)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", backdropFilter: "blur(20px)", padding: "0.5rem" }}>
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
                        to="/dsa"
                        className="nh-nav__drop-item"
                        onClick={handleDsaClick}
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
          <a href="#hero" className="nh-mobile-link" onClick={e => { e.preventDefault(); scrollToSection("hero"); }}>
            Home
          </a>
          <a href="#upload" className="nh-mobile-link" onClick={e => { e.preventDefault(); scrollToSection("upload"); }}>
            Analyze
          </a>
          <a href="#how-it-works" className="nh-mobile-link" onClick={e => { e.preventDefault(); scrollToSection("how-it-works"); }}>
            How It Works
          </a>
          {/* <Link to="/pricing" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
            Pricing
          </Link> */}
          
          {user && (
            <>
              <div className="nh-mobile-divider" />
              <Link to="/ai-interview" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                AI Interview
              </Link>
              <Link to="/resume-studio" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                AI Studio
              </Link>
              <Link to="/opportunities" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                Opportunities
              </Link>
              <Link to="/communications" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                Outreach Workspace
              </Link>
              <Link to="/dashboard" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>

              <Link to="/career-profile" className="nh-mobile-link" onClick={() => setMenuOpen(false)}>
                Career Profile
              </Link>
              <Link to="/dsa" className="nh-mobile-link" onClick={handleDsaClick}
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

      <style>{`
        /* ────────────────────────────────────
           NAVBAR
        ──────────────────────────────────── */
        .nh-nav {
          position: fixed; top: 0; left: 0; right: 0;
          width: 100%;
          z-index: 200;
          height: 64px;
          display: flex; align-items: center;
          padding: 0 2rem;
          background: rgba(8,9,10,0.65);
          backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.08);
          box-shadow: 0 4px 24px rgba(0,0,0,0.35);
          transition: background 0.35s ease, box-shadow 0.35s ease, border-color 0.35s ease;
        }
        .nh-nav--top {
          background: rgba(8,9,10,0.45);
          border-color: rgba(255,255,255,0.06);
        }
        .nh-nav--scrolled {
          background: rgba(8,9,10,0.82);
          border-color: rgba(255,255,255,0.1);
          box-shadow: 0 8px 32px rgba(0,0,0,0.5);
        }

        .nh-nav__inner {
          width: 100%; max-width: 1400px; margin: 0 auto;
          display: flex; align-items: center;
          justify-content: space-between;
          position: relative;
        }

        /* Logo — fixed width left column */
        .nh-nav__logo {
          display: flex; align-items: center; gap: 12px;
          text-decoration: none; flex-shrink: 0;
        }
        .nh-nav__logo-img { border-radius: 8px; object-fit: contain; width: 38px; height: 38px; }
        .nh-nav__logo-text {
          font-family: 'DM Sans', sans-serif; font-weight: 700; font-size: 1.3rem;
          color: #f4f4f5; letter-spacing: -0.02em;
        }

        /* Links — centered in remaining space */
        .nh-nav__links {
          display: flex; align-items: center;
          gap: 0.15rem; list-style: none;
          flex: 1;
          justify-content: center;
          margin: 0 2rem;
        }
        .nh-nav__link {
          display: block; padding: 0.45rem 0.85rem; border-radius: 8px;
          font-size: 0.9rem; font-weight: 500; color: #71717a;
          text-decoration: none; transition: all 0.15s ease;
          white-space: nowrap; letter-spacing: -0.005em;
        }
        .nh-nav__link:hover     { color: #f4f4f5; background: rgba(255,255,255,0.05); }
        .nh-nav__link--active   { color: #f4f4f5; background: rgba(255,255,255,0.07); }

        /* Right actions */
        .nh-nav__actions {
          display: flex; align-items: center; gap: 0.65rem;
          flex-shrink: 0;
        }
        .nh-nav__login-btn {
          font-size: 0.95rem; font-weight: 500; color: #a1a1aa;
          text-decoration: none; padding: 0.5rem 1.1rem; border-radius: 8px;
          transition: all 0.15s ease;
        }
        .nh-nav__login-btn:hover { color: #f4f4f5; background: rgba(255,255,255,0.06); }

        .nh-nav__cta-btn {
          display: inline-flex; align-items: center;
          background: rgba(99,102,241,0.9); color: #fff;
          font-weight: 600; font-size: 0.875rem;
          padding: 0.55rem 1.25rem; border-radius: 10px;
          text-decoration: none;
          border: 1px solid rgba(255,255,255,0.1);
          box-shadow: 0 2px 12px rgba(99,102,241,0.25);
          transition: background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
          letter-spacing: -0.01em;
        }
        .nh-nav__cta-btn:hover {
          background: #5558e8; transform: translateY(-1px);
          box-shadow: 0 4px 20px rgba(99,102,241,0.4);
        }

        /* User avatar & dropdown */
        .nh-nav__user-menu { position: relative; }
        .nh-nav__avatar-btn {
          display: flex; align-items: center; gap: 8px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09);
          border-radius: 999px; padding: 0.35rem 1rem 0.35rem 0.35rem;
          cursor: pointer; color: #f4f4f5; transition: all 0.2s ease;
        }
        .nh-nav__avatar-btn:hover { border-color: rgba(99,102,241,0.4); background: rgba(99,102,241,0.08); }
        .nh-nav__avatar {
          width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          font-size: 0.72rem; font-weight: 700; color: #fff;
          display: flex; align-items: center; justify-content: center;
        }
        .nh-nav__username { font-size: 0.95rem; font-weight: 500; }
        .nh-nav__dropdown {
          position: absolute; top: calc(100% + 10px); right: 0;
          background: #18181f; border: 1px solid rgba(255,255,255,0.09);
          border-radius: 14px; padding: 0.45rem; min-width: 185px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.65);
          animation: ds-fade-up 0.15s ease both;
        }

        .notification-root {
          isolation: isolate !important;
          contain: paint !important;
          position: absolute !important;
          z-index: 99999 !important;
          background: rgb(11, 16, 32) !important;
          opacity: 1 !important;
        }

        /* Custom scrollbar for intelligence inbox list */
        .custom-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.15);
          border-radius: 999px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .nh-nav__drop-item {
          display: flex; align-items: center; gap: 9px;
          padding: 0.6rem 0.85rem; border-radius: 9px;
          font-size: 0.875rem; font-weight: 500; color: #d4d4d8;
          text-decoration: none; cursor: pointer;
          border: none; background: none; width: 100%;
          transition: all 0.15s ease;
        }
        .nh-nav__drop-item:hover { background: rgba(255,255,255,0.07); color: #fff; }
        .nh-nav__drop-item--danger { color: #f87171; }
        .nh-nav__drop-item--danger:hover { background: rgba(239,68,68,0.09); }
        .nh-nav__drop-divider { height: 1px; background: rgba(255,255,255,0.07); margin: 0.3rem 0; }

        /* Hamburger */
        .nh-nav__hamburger {
          display: none; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          color: #f4f4f5; cursor: pointer; 
          padding: 10px; border-radius: 10px; 
          transition: all 0.2s ease;
          width: 44px; height: 44px;
          align-items: center; justify-content: center;
        }
        .nh-nav__hamburger:hover { 
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.2);
          transform: scale(1.05);
        }

        /* ── Mobile Drawer ── */
        .nh-mobile-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 198;
          backdrop-filter: blur(12px);
          animation: fadeIn 0.3s cubic-bezier(0.4,0,0.2,1);
        }
        .nh-mobile-drawer {
          position: fixed; top: 0; right: 0; width: 100%; max-width: 400px; height: 100vh; z-index: 199;
          background: linear-gradient(180deg, rgba(15,23,42,0.95) 0%, rgba(2,6,23,0.95) 100%);
          backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
          border-left: 1px solid rgba(255,255,255,0.08);
          transform: translateX(100%); transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: -24px 0 64px rgba(0,0,0,0.6);
          overflow-y: auto;
          /* iOS Safe Area Padding */
          padding-bottom: env(safe-area-inset-bottom, 20px);
          padding-top: env(safe-area-inset-top, 0px);
        }
        .nh-mobile-drawer--open { transform: translateX(0); }
        .nh-mobile-drawer__inner {
          display: flex; flex-direction: column; gap: 0.6rem;
          padding: 6rem 1.5rem 3rem;
          min-height: 100%;
        }
        .nh-mobile-link {
          display: flex; align-items: center; padding: 1.1rem 1.2rem; border-radius: 16px;
          font-size: 1.05rem; font-weight: 500; color: #e2e8f0;
          text-decoration: none; cursor: pointer; border: none;
          background: rgba(255,255,255,0.03); text-align: left; width: 100%;
          transition: all 0.2s ease;
          border: 1px solid transparent;
        }
        .nh-mobile-link:hover { 
          color: #fff; 
          background: rgba(255,255,255,0.08); 
          border-color: rgba(255,255,255,0.1);
          transform: translateX(4px);
        }
        .nh-mobile-link--danger { 
          color: #fca5a5; 
          background: rgba(239,68,68,0.05);
          border-color: rgba(239,68,68,0.1);
        }
        .nh-mobile-link--danger:hover { 
          background: rgba(239,68,68,0.1);
          color: #f87171;
        }
        .nh-mobile-cta {
          display: flex; align-items: center; justify-content: center;
          margin-top: 1rem; padding: 1rem;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border-radius: 12px; text-align: center;
          font-weight: 600; color: #fff; text-decoration: none; 
          transition: all 0.2s ease;
          box-shadow: 0 4px 20px rgba(99,102,241,0.3);
        }
        .nh-mobile-cta:hover { 
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(99,102,241,0.4);
        }

        /* Mobile divider */
        .nh-mobile-divider {
          height: 1px; background: rgba(255,255,255,0.08);
          margin: 1rem 0;
        }

        /* Mobile user info */
        .nh-mobile-user {
          display: flex; align-items: center; gap: 1rem;
          padding: 1.5rem; background: rgba(255,255,255,0.03);
          border-radius: 12px; margin-bottom: 1rem;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .nh-mobile-user-avatar {
          width: 48px; height: 48px; border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; font-weight: 700; color: #fff;
        }
        .nh-mobile-user-info {
          flex: 1;
        }
        .nh-mobile-user-name {
          font-size: 1.1rem; font-weight: 600; color: #f9fafb;
          margin-bottom: 0.25rem;
        }
        .nh-mobile-user-email {
          font-size: 0.875rem; color: #9ca3af;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* ── Responsive ── */
        .nh-notification-dropdown {
          width: 360px;
        }

        @media (max-width: 900px) {
          .nh-nav { padding: 0 1.5rem; }
          .nh-nav__links { margin: 0 1rem; }
          .nh-nav__links li:nth-child(n+4) { display: none; }
        }
        @media (max-width: 768px) {
          .nh-nav { padding: 0 1rem; }
          /* Show text and icon on mobile */
          .nh-nav__logo-text { display: block; font-size: 1.5rem; }
          .nh-nav__links { display: none; }
          .nh-nav__login-btn, .nh-nav__cta-btn { display: none; }
          .nh-nav__hamburger { display: flex; margin-left: 0.5rem; }
          .nh-nav__user-menu .nh-nav__username { display: none; }
          
          /* Clean up cramped mobile navbar by hiding redundant elements */
          .nh-nav__actions > div > div:first-child { display: none !important; } /* Hide CreditDisplay */
          .nh-nav__user-menu { display: none !important; } /* Hide User Avatar (already in hamburger menu) */
          
          /* Fullscreen Notification Dropdown on Mobile */
          .nh-notification-dropdown {
            position: fixed !important;
            top: 64px !important;
            left: 0 !important;
            right: 0 !important;
            width: 100% !important;
display: flex; align-items: center; gap: 8px;
          background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.09);
          border-radius: 999px; padding: 0.35rem 1rem 0.35rem 0.35rem;
          cursor: pointer; color: #f4f4f5; transition: all 0.2s ease;
        }
        .nh-nav__avatar-btn:hover { border-color: rgba(99,102,241,0.4); background: rgba(99,102,241,0.08); }
        .nh-nav__avatar {
          width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          font-size: 0.72rem; font-weight: 700; color: #fff;
          display: flex; align-items: center; justify-content: center;
        }
        .nh-nav__username { font-size: 0.95rem; font-weight: 500; }
        .nh-nav__dropdown {
          position: absolute; top: calc(100% + 10px); right: 0;
          background: #18181f; border: 1px solid rgba(255,255,255,0.09);
          border-radius: 14px; padding: 0.45rem; min-width: 185px;
          box-shadow: 0 20px 50px rgba(0,0,0,0.65);
          animation: ds-fade-up 0.15s ease both;
        }

        .notification-root {
          isolation: isolate !important;
          contain: paint !important;
          position: absolute !important;
          z-index: 99999 !important;
          background: rgb(11, 16, 32) !important;
          opacity: 1 !important;
        }

        /* Custom scrollbar for intelligence inbox list */
        .custom-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scroll::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.15);
          border-radius: 999px;
        }
        .custom-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .nh-nav__drop-item {
          display: flex; align-items: center; gap: 9px;
          padding: 0.6rem 0.85rem; border-radius: 9px;
          font-size: 0.875rem; font-weight: 500; color: #d4d4d8;
          text-decoration: none; cursor: pointer;
          border: none; background: none; width: 100%;
          transition: all 0.15s ease;
        }
        .nh-nav__drop-item:hover { background: rgba(255,255,255,0.07); color: #fff; }
        .nh-nav__drop-item--danger { color: #f87171; }
        .nh-nav__drop-item--danger:hover { background: rgba(239,68,68,0.09); }
        .nh-nav__drop-divider { height: 1px; background: rgba(255,255,255,0.07); margin: 0.3rem 0; }

        /* Hamburger */
        .nh-nav__hamburger {
          display: none; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
          color: #f4f4f5; cursor: pointer; 
          padding: 10px; border-radius: 10px; 
          transition: all 0.2s ease;
          width: 44px; height: 44px;
          align-items: center; justify-content: center;
        }
        .nh-nav__hamburger:hover { 
          background: rgba(255,255,255,0.1);
          border-color: rgba(255,255,255,0.2);
          transform: scale(1.05);
        }

        /* ── Mobile Drawer ── */
        .nh-mobile-overlay {
          position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 198;
          backdrop-filter: blur(12px);
          animation: fadeIn 0.3s cubic-bezier(0.4,0,0.2,1);
        }
        .nh-mobile-drawer {
          position: fixed; top: 0; right: 0; width: 100%; max-width: 400px; height: 100vh; z-index: 199;
          background: linear-gradient(180deg, rgba(15,23,42,0.95) 0%, rgba(2,6,23,0.95) 100%);
          backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
          border-left: 1px solid rgba(255,255,255,0.08);
          transform: translateX(100%); transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: -24px 0 64px rgba(0,0,0,0.6);
          overflow-y: auto;
          /* iOS Safe Area Padding */
          padding-bottom: env(safe-area-inset-bottom, 20px);
          padding-top: env(safe-area-inset-top, 0px);
        }
        .nh-mobile-drawer--open { transform: translateX(0); }
        .nh-mobile-drawer__inner {
          display: flex; flex-direction: column; gap: 0.6rem;
          padding: 6rem 1.5rem 3rem;
          min-height: 100%;
        }
        .nh-mobile-link {
          display: flex; align-items: center; padding: 1.1rem 1.2rem; border-radius: 16px;
          font-size: 1.05rem; font-weight: 500; color: #e2e8f0;
          text-decoration: none; cursor: pointer; border: none;
          background: rgba(255,255,255,0.03); text-align: left; width: 100%;
          transition: all 0.2s ease;
          border: 1px solid transparent;
        }
        .nh-mobile-link:hover { 
          color: #fff; 
          background: rgba(255,255,255,0.08); 
          border-color: rgba(255,255,255,0.1);
          transform: translateX(4px);
        }
        .nh-mobile-link--danger { 
          color: #fca5a5; 
          background: rgba(239,68,68,0.05);
          border-color: rgba(239,68,68,0.1);
        }
        .nh-mobile-link--danger:hover { 
          background: rgba(239,68,68,0.1);
          color: #f87171;
        }
        .nh-mobile-cta {
          display: flex; align-items: center; justify-content: center;
          margin-top: 1rem; padding: 1rem;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          border-radius: 12px; text-align: center;
          font-weight: 600; color: #fff; text-decoration: none; 
          transition: all 0.2s ease;
          box-shadow: 0 4px 20px rgba(99,102,241,0.3);
        }
        .nh-mobile-cta:hover { 
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(99,102,241,0.4);
        }

        /* Mobile divider */
        .nh-mobile-divider {
          height: 1px; background: rgba(255,255,255,0.08);
          margin: 1rem 0;
        }

        /* Mobile user info */
        .nh-mobile-user {
          display: flex; align-items: center; gap: 1rem;
          padding: 1.5rem; background: rgba(255,255,255,0.03);
          border-radius: 12px; margin-bottom: 1rem;
          border: 1px solid rgba(255,255,255,0.08);
        }
        .nh-mobile-user-avatar {
          width: 48px; height: 48px; border-radius: 50%;
          background: linear-gradient(135deg, #6366f1, #8b5cf6);
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; font-weight: 700; color: #fff;
        }
        .nh-mobile-user-info {
          flex: 1;
        }
        .nh-mobile-user-name {
          font-size: 1.1rem; font-weight: 600; color: #f9fafb;
          margin-bottom: 0.25rem;
        }
        .nh-mobile-user-email {
          font-size: 0.875rem; color: #9ca3af;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        /* ── Responsive ── */
        .nh-notification-dropdown {
          width: 360px;
        }

        @media (max-width: 900px) {
          .nh-nav { padding: 0 1.5rem; }
          .nh-nav__links { margin: 0 1rem; }
          .nh-nav__links li:nth-child(n+4) { display: none; }
        }
        @media (max-width: 768px) {
          .nh-nav { padding: 0 1rem; }
          /* Show text and icon on mobile */
          .nh-nav__logo-text { display: block; font-size: 1.5rem; }
          .nh-nav__links { display: none; }
          .nh-nav__login-btn, .nh-nav__cta-btn { display: none; }
          .nh-nav__hamburger { display: flex; margin-left: 0.5rem; }
          .nh-nav__user-menu .nh-nav__username { display: none; }
          
          /* Clean up cramped mobile navbar by hiding redundant elements */
          .nh-nav__actions > div > div:first-child { display: none !important; } /* Hide CreditDisplay */
          .nh-nav__user-menu { display: none !important; } /* Hide User Avatar (already in hamburger menu) */
          
          /* Fullscreen Notification Dropdown on Mobile */
          .nh-notification-dropdown {
            position: fixed !important;
            top: 64px !important;
            left: 0 !important;
            right: 0 !important;
            width: 100% !important;
            height: calc(100vh - 64px) !important;
            max-height: calc(100vh - 64px) !important;
            border-radius: 0 !important;
            border-left: none !important;
            border-right: none !important;
            border-bottom: none !important;
          }
        }
      `}</style>

      {/* ── Task 6: Premium Profile Picture Modal ── */}
      <ProfilePictureModal
        isOpen={avatarModalOpen}
        onClose={handleCloseAvatarModal}
        onSave={handleSaveAvatar}
        onRemove={handleRemoveAvatar}
        currentAvatarUrl={user?.profile_picture_url}
        loading={avatarLoading}
      />

      {/* ── DSA PLAYGROUND WARNING MODAL ── */}
      {showDsaWarning && (
        <div style={{
          position: "fixed", top: 0, left: 0, right: 0, bottom: 0, 
          background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 99999
        }}>
          <div style={{
            background: "#1a1a1a", border: "1px solid rgba(255,255,255,0.1)",
            padding: "32px", borderRadius: "16px", maxWidth: "400px", width: "90%",
            position: "relative", textAlign: "center", boxShadow: "0 20px 40px rgba(0,0,0,0.4)"
          }}>
            <button onClick={() => setShowDsaWarning(false)} style={{
              position: "absolute", top: 16, right: 16, background: "transparent", border: "none",
              color: "#a1a1aa", cursor: "pointer", padding: 4
            }}>
              <X size={20} />
            </button>
            <Code2 size={48} style={{ color: "#6366f1", margin: "0 auto 16px" }} />
            <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "white", marginBottom: 12 }}>Under Development</h3>
            <p style={{ color: "#a1a1aa", fontSize: "0.95rem", lineHeight: 1.5, marginBottom: 24 }}>
              The DSA Playground is currently under heavy development. The founder is working hard on this feature! Please continue using our other services in the meantime.
            </p>
            <button onClick={() => setShowDsaWarning(false)} style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "white",
              border: "none", padding: "10px 24px", borderRadius: "8px", fontWeight: 600,
              cursor: "pointer", width: "100%"
            }}>
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
