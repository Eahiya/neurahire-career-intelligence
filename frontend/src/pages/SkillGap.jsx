import React, { useEffect, useState, useCallback, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchSkillGap, searchTargetRoles, fetchLearningResources } from "../utils/apiClient";
import SEO from "../components/SEO";
import { Target, Sparkles, ChevronDown, Search, TrendingUp, GraduationCap, Award, Rocket, ExternalLink, Loader2, BookOpen, Play, Code, FileText as FileTextIcon } from "lucide-react";
import "../styles/skill-gap.css";

function CoverageRing({ score }) {
  const r = 46, c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score || 0));
  const offset = c - (pct / 100) * c;
  const color = pct >= 70 ? "#34d399" : pct >= 40 ? "#fbbf24" : "#f87171";
  return (
    <div className="sg-ring-wrap">
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle
          cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={offset}
          transform="rotate(-90 60 60)" style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
        <text x="60" y="58" textAnchor="middle" fontSize="26" fontWeight="800" fill="#f4f4f5">{pct}%</text>
        <text x="60" y="76" textAnchor="middle" fontSize="10" fill="#a1a1aa">match</text>
      </svg>
      <span className="sg-ring-label">Role coverage</span>
    </div>
  );
}

const ACTION_ICONS = [Rocket, TrendingUp, GraduationCap, Award];
const RES_ICONS = { video: Play, course: BookOpen, docs: FileTextIcon, practice: Code, article: FileTextIcon };

export default function SkillGap() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSkill, setExpandedSkill] = useState(null);
  const [curatedResources, setCuratedResources] = useState({});
  const [resourceLoading, setResourceLoading] = useState(null);

  const handleExploreResources = async (skill) => {
    if (expandedSkill === skill) { setExpandedSkill(null); return; }
    setExpandedSkill(skill);
    if (curatedResources[skill]) return;
    setResourceLoading(skill);
    try {
      const res = await fetchLearningResources(skill, data?.target_role);
      if (res?.status === "success") {
        setCuratedResources(prev => ({ ...prev, [skill]: res.resources }));
      }
    } catch (e) {
      console.warn("Failed to fetch resources for", skill);
    } finally {
      setResourceLoading(null);
    }
  };

  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [options, setOptions] = useState([]);
  const pickerRef = useRef(null);
  const debounceRef = useRef(null);

  const load = useCallback(async (role = null) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchSkillGap(role);
      setData(res);
    } catch (e) {
      setError("Could not load your skill-gap analysis.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.token) { navigate("/login"); return; }
    load();
  }, [user, load, navigate]);

  // Close picker on outside click
  useEffect(() => {
    const h = (e) => { if (pickerRef.current && !pickerRef.current.contains(e.target)) setPickerOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const runSearch = (q) => {
    setQuery(q);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const res = await searchTargetRoles(q);
      setOptions(res.roles || []);
    }, 220);
  };

  const openPicker = async () => {
    setPickerOpen(true);
    setQuery("");
    const res = await searchTargetRoles("");
    setOptions(res.roles || []);
  };

  const pickRole = (role) => {
    setPickerOpen(false);
    load(role);
  };

  const cellStyle = (cell) => {
    const w = cell.weight ?? 0.5;
    if (cell.status === "have") {
      return { background: `rgba(52,211,153,${0.08 + 0.24 * w})`, borderColor: "rgba(52,211,153,0.35)" };
    }
    return { background: `rgba(251,191,36,${0.06 + 0.22 * w})`, borderColor: "rgba(251,191,36,0.3)" };
  };

  return (
    <div className="sg-page">
      <SEO title="Skill-Gap Intelligence" noindex />

      <div className="sg-head">
        <div>
          <h1 className="sg-title"><Target size={24} color="#818cf8" /> Skill-Gap Intelligence</h1>
          <p className="sg-sub">
            See exactly which skills your target role demands, where you're strong, and a ranked learning path to close the gaps.
          </p>
        </div>
        <div className="sg-picker" ref={pickerRef}>
          <button className="sg-picker-btn" onClick={() => (pickerOpen ? setPickerOpen(false) : openPicker())}>
            <Search size={15} />
            {data?.target_role ? `Target: ${data.target_role}` : "Choose target role"}
            <ChevronDown size={15} />
          </button>
          {pickerOpen && (
            <div className="sg-picker-pop">
              <input
                autoFocus className="sg-picker-input" placeholder="Search 2,000+ roles…"
                value={query} onChange={(e) => runSearch(e.target.value)}
              />
              <div className="sg-picker-list">
                {options.length === 0 && <div className="sg-picker-item">No roles found</div>}
                {options.map((r) => (
                  <div key={r} className="sg-picker-item" onClick={() => pickRole(r)}>{r}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {loading && (
        <div className="sg-loading"><div className="sg-spinner" />Analyzing your skill coverage…</div>
      )}

      {!loading && error && <div className="sg-empty">{error}</div>}

      {!loading && !error && data?.status === "empty" && (
        <div className="sg-empty">
          <p>{data.message}</p>
          <button className="sg-picker-btn" onClick={openPicker} style={{ marginTop: "1rem" }}>
            <Search size={15} /> Pick a target role
          </button>
        </div>
      )}

      {!loading && !error && data?.status === "success" && (
        <>
          <div className="sg-overview">
            <CoverageRing score={data.coverage?.score} />
            <div className="sg-stats">
              <div className="sg-stat-row">
                <span className="sg-stat-num have">{data.coverage?.matched_count}</span>
                <span className="sg-stat-txt">skills you already have for <b style={{ color: "#e4e4e7" }}>{data.target_role}</b></span>
              </div>
              <div className="sg-stat-row">
                <span className="sg-stat-num gap">{data.coverage?.gap_count}</span>
                <span className="sg-stat-txt">skills to build to fully match</span>
              </div>
              <div className="sg-stat-row">
                <span className="sg-stat-num req">{data.coverage?.required_count}</span>
                <span className="sg-stat-txt">total skills this role expects</span>
              </div>
              {!data.has_skill_data && (
                <div className="sg-role-src">
                  Tip: analyze a resume so we can detect your current skills — right now everything shows as a gap.
                </div>
              )}
            </div>
          </div>

          <div className="sg-section">
            <h2 className="sg-section-title">
              <Sparkles size={17} color="#818cf8" /> Skill Heatmap
              <span className="sg-section-hint">— brighter = stronger evidence / more central to the role</span>
            </h2>
            <div className="sg-heatmap">
              {data.heatmap?.map((cell) => (
                <div
                  key={cell.skill} className={`sg-cell ${cell.status}`} style={cellStyle(cell)}
                  title={`${cell.skill} — ${cell.status === "have" ? "you have this" : "gap to close"}`}
                >
                  <span>{cell.skill}</span>
                  <small>{cell.status === "have" ? "✓" : "gap"}</small>
                </div>
              ))}
            </div>
            <div className="sg-legend">
              <span><span className="sg-swatch" style={{ background: "rgba(52,211,153,0.5)" }} /> You have this</span>
              <span><span className="sg-swatch" style={{ background: "rgba(251,191,36,0.5)" }} /> Gap to close</span>
            </div>
          </div>

          {data.bonus_skills?.length > 0 && (
            <div className="sg-section">
              <h2 className="sg-section-title">
                <Award size={17} color="#34d399" /> Bonus skills
                <span className="sg-section-hint">— strengths you have beyond this role's core list</span>
              </h2>
              <div className="sg-chips">
                {data.bonus_skills.map((b) => <span key={b.skill} className="sg-chip">{b.skill}</span>)}
              </div>
            </div>
          )}

          {data.learning_path?.length > 0 && (
            <div className="sg-section">
              <h2 className="sg-section-title">
                <GraduationCap size={18} color="#818cf8" /> Your Learning Path
                <span className="sg-section-hint">— ranked by how central each skill is to {data.target_role}</span>
              </h2>
              <div className="sg-path">
                {data.learning_path.map((m, i) => {
                  const isExpanded = expandedSkill === m.skill;
                  const resources = curatedResources[m.skill];
                  const isLoading = resourceLoading === m.skill;
                  return (
                    <div key={m.skill} className="sg-module">
                      <div className="sg-module-head">
                        <span className="sg-module-idx">{i + 1}</span>
                        <span className="sg-module-name">{m.label || m.skill}</span>
                        <span className={`sg-prio ${m.priority}`}>{m.priority} priority</span>
                      </div>
                      <p className="sg-module-why">{m.why}</p>
                      <div className="sg-res">
                        {m.resources?.map((r, ri) => (
                          <div key={ri} className="sg-res-item"><span className="sg-res-dot" />{r.label}</div>
                        ))}
                      </div>
                      <button
                        className="sg-explore-btn"
                        onClick={() => handleExploreResources(m.skill)}
                        style={{
                          background: isExpanded ? "rgba(99,102,241,0.15)" : "rgba(255,255,255,0.03)",
                          border: `1px solid ${isExpanded ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.08)"}`,
                          color: isExpanded ? "#818cf8" : "#a1a1aa",
                          padding: "0.45rem 0.9rem",
                          borderRadius: "8px",
                          fontSize: "0.78rem",
                          fontWeight: "600",
                          cursor: "pointer",
                          marginTop: "0.75rem",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          transition: "all 0.2s",
                        }}
                      >
                        {isLoading ? <Loader2 size={14} className="sg-spin" /> : <BookOpen size={14} />}
                        {isExpanded ? "Hide Resources" : "Explore Curated Resources"}
                      </button>
                      {isExpanded && (
                        <div style={{ marginTop: "0.75rem", display: "grid", gap: "0.5rem" }}>
                          {isLoading && !resources && (
                            <div style={{ color: "#71717a", fontSize: "0.8rem", padding: "0.5rem 0" }}>Finding the best resources for {m.label}...</div>
                          )}
                          {resources?.map((r, ri) => {
                            const Icon = RES_ICONS[r.type] || BookOpen;
                            return (
                              <a
                                key={ri}
                                href={r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="sg-curated-card"
                                style={{
                                  display: "flex",
                                  alignItems: "flex-start",
                                  gap: "0.75rem",
                                  background: "rgba(255,255,255,0.02)",
                                  border: "1px solid rgba(255,255,255,0.06)",
                                  borderRadius: "12px",
                                  padding: "0.85rem 1rem",
                                  textDecoration: "none",
                                  transition: "border-color 0.2s, transform 0.15s",
                                }}
                                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.25)"; e.currentTarget.style.transform = "translateX(3px)"; }}
                                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)"; e.currentTarget.style.transform = "translateX(0)"; }}
                              >
                                <div style={{ background: "rgba(99,102,241,0.1)", borderRadius: "8px", padding: "0.4rem", display: "flex", flexShrink: 0 }}>
                                  <Icon size={16} color="#818cf8" />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ color: "#f4f4f5", fontWeight: "600", fontSize: "0.85rem", marginBottom: "0.2rem" }}>{r.title}</div>
                                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                                    <span style={{ fontSize: "0.7rem", color: "#818cf8", background: "rgba(99,102,241,0.08)", padding: "0.1rem 0.4rem", borderRadius: "4px" }}>{r.platform}</span>
                                    {r.duration && <span style={{ fontSize: "0.7rem", color: "#71717a" }}>{r.duration}</span>}
                                    {r.difficulty && <span style={{ fontSize: "0.7rem", color: "#71717a", textTransform: "capitalize" }}>{r.difficulty}</span>}
                                    {r.free && <span style={{ fontSize: "0.65rem", color: "#34d399", fontWeight: "700" }}>FREE</span>}
                                  </div>
                                </div>
                                <ExternalLink size={14} color="#52525b" style={{ flexShrink: 0, marginTop: "0.2rem" }} />
                              </a>
                            );
                          })}
                        </div>
                      )}
                      {m.dsa?.length > 0 && (
                        <div className="sg-dsa">
                          {m.dsa.map((p) => (
                            <Link key={p.slug} to={`/dsa/${p.slug}`} className="sg-dsa-link">
                              {p.title} · {p.difficulty}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {data.next_best_actions?.length > 0 && (
            <div className="sg-section">
              <h2 className="sg-section-title"><Rocket size={17} color="#818cf8" /> Next best actions</h2>
              <div className="sg-actions">
                {data.next_best_actions.map((a, i) => {
                  const Icon = ACTION_ICONS[i % ACTION_ICONS.length];
                  const text = typeof a === "string" ? a : (a.action || a.title || a.text || JSON.stringify(a));
                  return <div key={i} className="sg-action"><Icon size={16} color="#818cf8" />{text}</div>;
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
