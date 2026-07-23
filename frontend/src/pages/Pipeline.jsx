import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import SEO from "../components/SEO";
import {
  fetchPipelineBoard, fetchPipelineResumeStatus, createPipelineCard,
  updatePipelineCard, deletePipelineCard, tailorPipelineCard,
} from "../utils/apiClient";
import { Kanban, Plus, X, Sparkles, Trash2, Copy, Check, ExternalLink, FileText, Wand2, Mic } from "lucide-react";
import "../styles/pipeline.css";

const COLUMNS = ["Saved", "Applied", "Interview", "Offer", "Rejected"];
const COL_COLOR = {
  Saved: "#a1a1aa", Applied: "#818cf8", Interview: "#fbbf24", Offer: "#34d399", Rejected: "#f87171",
};

function CopyBtn({ text }) {
  const [done, setDone] = useState(false);
  return (
    <button className="pl-copy" onClick={() => {
      navigator.clipboard?.writeText(text || "");
      setDone(true); setTimeout(() => setDone(false), 1500);
    }}>
      {done ? <><Check size={13} /> Copied</> : <><Copy size={13} /> Copy</>}
    </button>
  );
}

export default function Pipeline() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resumeStatus, setResumeStatus] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [dropCol, setDropCol] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [detail, setDetail] = useState(null); // selected card

  const load = useCallback(async () => {
    try {
      const [board, rs] = await Promise.all([fetchPipelineBoard(), fetchPipelineResumeStatus()]);
      setCards(board.cards || []);
      setResumeStatus(rs);
    } catch (e) {
      toast.error("Could not load your pipeline.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user?.token) { navigate("/login"); return; }
    load();
  }, [user, load, navigate]);

  const move = async (opportunityId, newStatus) => {
    const card = cards.find((c) => c.opportunity_id === opportunityId);
    if (!card || card.status === newStatus) return;
    const prev = cards;
    setCards((cs) => cs.map((c) => (c.opportunity_id === opportunityId ? { ...c, status: newStatus } : c)));
    try {
      await updatePipelineCard(opportunityId, { status: newStatus });
    } catch (e) {
      setCards(prev);
      toast.error("Failed to move card.");
    }
  };

  const onDrop = (col) => {
    setDropCol(null);
    if (dragId) move(dragId, col);
    setDragId(null);
  };

  const grouped = COLUMNS.reduce((acc, c) => {
    acc[c] = cards.filter((card) => card.status === c);
    return acc;
  }, {});
  // Any non-standard status (e.g. Archived) falls into no column and is simply hidden.

  return (
    <div className="pl-page">
      <SEO title="Application Pipeline" noindex />

      <div className="pl-head">
        <div>
          <h1 className="pl-title"><Kanban size={24} color="#818cf8" /> Application Pipeline</h1>
          <p className="pl-sub">Track every application through the funnel — and auto-tailor your resume to each role.</p>
        </div>
        <button className="pl-add-btn" onClick={() => setShowAdd(true)}><Plus size={16} /> Add application</button>
      </div>

      {resumeStatus && !resumeStatus.has_resume && (
        <div className="pl-banner">
          <FileText size={16} />
          <span>
            Auto-tailoring needs your resume. <Link to="/">Analyze a resume</Link> once and it'll be reused for every card.
          </span>
        </div>
      )}

      {loading ? (
        <div className="pl-loading"><div className="pl-spinner" />Loading your pipeline…</div>
      ) : (
        <div className="pl-board">
          {COLUMNS.map((col) => (
            <div
              key={col}
              className={`pl-col ${dropCol === col ? "drop-active" : ""}`}
              onDragOver={(e) => { e.preventDefault(); if (dropCol !== col) setDropCol(col); }}
              onDragLeave={(e) => { if (e.currentTarget === e.target) setDropCol(null); }}
              onDrop={() => onDrop(col)}
            >
              <div className="pl-col-head">
                <span className="pl-col-name">
                  <span className="pl-col-dot" style={{ background: COL_COLOR[col] }} />{col}
                </span>
                <span className="pl-col-count">{grouped[col].length}</span>
              </div>

              {grouped[col].length === 0 && <div className="pl-card-empty">Drop cards here</div>}

              {grouped[col].map((card) => (
                <div
                  key={card.opportunity_id}
                  className={`pl-card ${dragId === card.opportunity_id ? "dragging" : ""}`}
                  draggable
                  onDragStart={() => setDragId(card.opportunity_id)}
                  onDragEnd={() => { setDragId(null); setDropCol(null); }}
                  onClick={() => setDetail(card)}
                >
                  <p className="pl-card-title">{card.title || "Untitled role"}</p>
                  <p className="pl-card-company">{card.company || "—"}</p>
                  <div className="pl-card-meta">
                    {typeof card.match_score === "number" && card.match_score > 0 && (
                      <span className="pl-badge match">{card.match_score}% match</span>
                    )}
                    {card.tailored && <span className="pl-badge tailored"><Sparkles size={10} /> Tailored</span>}
                    {card.job_description && <span className="pl-badge jd">JD</span>}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddCardModal
          onClose={() => setShowAdd(false)}
          onCreated={() => { setShowAdd(false); load(); }}
        />
      )}

      {detail && (
        <CardDetailModal
          card={detail}
          hasResume={resumeStatus?.has_resume}
          onClose={() => setDetail(null)}
          onChanged={(updated) => {
            setCards((cs) => cs.map((c) => (c.opportunity_id === updated.opportunity_id ? updated : c)));
            setDetail(updated);
          }}
          onDeleted={(id) => {
            setCards((cs) => cs.filter((c) => c.opportunity_id !== id));
            setDetail(null);
          }}
          onMove={move}
        />
      )}
    </div>
  );
}

function AddCardModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ title: "", company: "", job_url: "", job_description: "", status: "Saved" });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    if (!form.title.trim() || !form.company.trim()) { toast.error("Title and company are required."); return; }
    setSaving(true);
    try {
      await createPipelineCard(form);
      toast.success("Application added.");
      onCreated();
    } catch (e) {
      toast.error("Could not add application.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pl-overlay" onClick={onClose}>
      <div className="pl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pl-modal-head">
          <div>
            <h3 className="pl-modal-title">Add application</h3>
            <p className="pl-modal-sub">Paste the job description to unlock one-click auto-tailoring.</p>
          </div>
          <button className="pl-x" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="pl-row">
          <div className="pl-field">
            <label className="pl-label">Role title *</label>
            <input className="pl-input" value={form.title} onChange={set("title")} placeholder="Senior Data Scientist" />
          </div>
          <div className="pl-field">
            <label className="pl-label">Company *</label>
            <input className="pl-input" value={form.company} onChange={set("company")} placeholder="Acme Corp" />
          </div>
        </div>
        <div className="pl-field">
          <label className="pl-label">Job URL</label>
          <input className="pl-input" value={form.job_url} onChange={set("job_url")} placeholder="https://…" />
        </div>
        <div className="pl-field">
          <label className="pl-label">Job description</label>
          <textarea className="pl-textarea" value={form.job_description} onChange={set("job_description")} placeholder="Paste the full job description here…" />
        </div>
        <div className="pl-modal-actions">
          <span />
          <div style={{ display: "flex", gap: "0.6rem" }}>
            <button className="pl-btn pl-btn-ghost" onClick={onClose}>Cancel</button>
            <button className="pl-btn pl-btn-primary" onClick={submit} disabled={saving}>
              {saving ? "Adding…" : "Add application"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CardDetailModal({ card, hasResume, onClose, onChanged, onDeleted, onMove }) {
  const navigate = useNavigate();
  const [jd, setJd] = useState(card.job_description || "");
  const [savingJd, setSavingJd] = useState(false);
  const [tailoring, setTailoring] = useState(false);
  const t = card.tailored;

  const saveJd = async () => {
    setSavingJd(true);
    try {
      const res = await updatePipelineCard(card.opportunity_id, { job_description: jd });
      onChanged(res.card);
      toast.success("Saved.");
    } catch (e) { toast.error("Could not save."); }
    finally { setSavingJd(false); }
  };

  const tailor = async () => {
    if (!hasResume) { toast.error("Analyze a resume first to enable tailoring."); return; }
    if (!jd.trim()) { toast.error("Add a job description first."); return; }
    setTailoring(true);
    try {
      if (jd !== card.job_description) {
        await updatePipelineCard(card.opportunity_id, { job_description: jd });
      }
      const res = await tailorPipelineCard(card.opportunity_id);
      onChanged({ ...card, job_description: jd, tailored: res.tailored });
      toast.success("Resume tailored to this role.");
    } catch (e) {
      const msg = e.message === "NO_RESUME" ? "Analyze a resume first."
        : e.message === "NO_JOB_DESCRIPTION" ? "Add a job description first."
        : "Tailoring failed. Try again.";
      toast.error(msg);
    } finally { setTailoring(false); }
  };

  const remove = async () => {
    try {
      await deletePipelineCard(card.opportunity_id);
      toast.success("Removed.");
      onDeleted(card.opportunity_id);
    } catch (e) { toast.error("Could not remove."); }
  };

  return (
    <div className="pl-overlay" onClick={onClose}>
      <div className="pl-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pl-modal-head">
          <div>
            <h3 className="pl-modal-title">{card.title}</h3>
            <p className="pl-modal-sub">
              {card.company}
              {card.job_url && <> · <a href={card.job_url} target="_blank" rel="noopener noreferrer" style={{ color: "#818cf8" }}>Job link <ExternalLink size={11} style={{ verticalAlign: "middle" }} /></a></>}
            </p>
          </div>
          <button className="pl-x" onClick={onClose}><X size={16} /></button>
        </div>

        <div className="pl-field">
          <label className="pl-label">Stage</label>
          <select className="pl-select" value={card.status} onChange={(e) => onMove(card.opportunity_id, e.target.value)}>
            {COLUMNS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="pl-field">
          <label className="pl-label">Job description</label>
          <textarea className="pl-textarea" value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste the job description…" />
          {jd !== (card.job_description || "") && (
            <button className="pl-btn pl-btn-ghost" style={{ marginTop: "0.5rem" }} onClick={saveJd} disabled={savingJd}>
              {savingJd ? "Saving…" : "Save description"}
            </button>
          )}
        </div>

        <div className="pl-modal-actions">
          <button className="pl-btn pl-btn-danger" onClick={remove}><Trash2 size={15} /> Remove</button>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              className="pl-btn"
              style={{ background: "rgba(16,185,129,0.15)", color: "#34d399", border: "1px solid rgba(16,185,129,0.3)" }}
              onClick={() => {
                const params = new URLSearchParams({ role: card.title, company: card.company || "" });
                if (jd) params.set("jd", jd);
                navigate(`/ai-interview?${params.toString()}`);
              }}
            >
              <Mic size={15} /> Practice Interview
            </button>
            <button className="pl-btn pl-btn-tailor" onClick={tailor} disabled={tailoring}>
              <Wand2 size={15} /> {tailoring ? "Tailoring…" : t ? "Re-tailor to this role" : "Auto-tailor resume"}
            </button>
          </div>
        </div>

        {t && (
          <div className="pl-tailored">
            <h4><Sparkles size={15} color="#6ee7b7" /> Tailored to {card.title}</h4>
            <div className="pl-fit">Estimated ATS match: <b>{t.fit_score}%</b>
              {t.engine === "heuristic" && <span style={{ fontSize: "0.72rem", color: "#71717a" }}>(offline estimate)</span>}
            </div>
            {t.match_summary && <p style={{ color: "#a1a1aa", fontSize: "0.85rem", margin: "0 0 0.9rem" }}>{t.match_summary}</p>}

            {t.keywords_to_add?.length > 0 && (
              <>
                <div className="pl-block-label" style={{ marginBottom: "0.4rem" }}>Keywords to add</div>
                <div className="pl-kw">{t.keywords_to_add.map((k, i) => <span key={i}>{k}</span>)}</div>
              </>
            )}

            {t.tailored_summary && (
              <div className="pl-block">
                <div className="pl-block-head">
                  <span className="pl-block-label">Tailored summary</span>
                  <CopyBtn text={t.tailored_summary} />
                </div>
                <p>{t.tailored_summary}</p>
              </div>
            )}

            {t.bullet_suggestions?.length > 0 && (
              <div className="pl-block">
                <div className="pl-block-head">
                  <span className="pl-block-label">Bullet suggestions</span>
                  <CopyBtn text={t.bullet_suggestions.map((b) => `• ${b.improved}`).join("\n")} />
                </div>
                <ul className="pl-bullets">{t.bullet_suggestions.map((b, i) => <li key={i}>{b.improved}</li>)}</ul>
              </div>
            )}

            {t.cover_letter && (
              <div className="pl-block">
                <div className="pl-block-head">
                  <span className="pl-block-label">Cover letter</span>
                  <CopyBtn text={t.cover_letter} />
                </div>
                <pre>{t.cover_letter}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
