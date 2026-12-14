// ============================================
// UploadForm.jsx — Industry-Grade v2.0
// Drag-and-drop zone, animated border, states
// ============================================
import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-hot-toast";
import { analyzeResume } from "../utils/apiClient";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { UploadCloud, X, FileText, ArrowRight, Lock } from "lucide-react";
import UploadProgressBar from "./UploadProgressBar";

// Must match the backend limit (MAX_UPLOAD_MB, default 5).
const MAX_UPLOAD_MB = 5;

export default function UploadForm({ onAnalyze, onStartLoading, onStopLoading }) {
  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const inputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    if (f.type !== "application/pdf") { toast.error("Please upload a PDF file."); return; }
    if (f.size > MAX_UPLOAD_MB * 1024 * 1024) { toast.error(`File must be under ${MAX_UPLOAD_MB} MB.`); return; }
    setFile(f);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error("Please upload your resume (PDF only)."); return; }
    if (!jobDesc.trim()) toast("💡 Adding a job description improves AI accuracy!", { icon: "ℹ️" });
    if (!user?.token) toast("Analyzing as guest. Report won't be saved.", { icon: "👤" });
    onStartLoading?.();
    setLoading(true);
    try {
      const result = await analyzeResume(file, jobDesc);
      if (result?.error === "MONTHLY_LIMIT_EXCEEDED" || (result?.detail && result.detail.includes("MONTHLY_LIMIT_EXCEEDED"))) {
        setLimitReached(true);
        onStopLoading?.();
        return;
      }
      if (result?.error) throw new Error(result.error);
      onAnalyze?.(result);
      toast.success(user?.name ? `Analysis complete, ${user.name.split(" ")[0]}!` : "AI Analysis Complete!");
    } catch (err) {
      console.error(err);
      onStopLoading?.();
      const msg = err.message || "";
      if (msg.includes("IMAGE_BASED_RESUME")) {
        toast.error("This PDF appears to be image-based or scanned. Please upload a text-based PDF where you can select and copy text.");
      } else if (msg.includes("insufficient_credits")) {
        // Already explained by the "out of AI credits" toast from authFetch.
      } else if (msg.includes("File too large")) {
        toast.error(`File must be under ${MAX_UPLOAD_MB} MB.`);
      } else {
        toast.error("Analysis failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section
      id="upload"
      className="uf-section-wrap"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      {/* Outer Section Header */}
      <motion.div 
        className="section-header-uni"
        initial={{ opacity: 0, y: 20 }} 
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} 
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <h2 className="section-title-uni">
          Analyze Your Resume with <span className="title-gradient-uni">AI</span>
        </h2>
        <p className="section-sub-uni">
          Get an instant ATS score, skill gap analysis, and personalized action plan.
        </p>
      </motion.div>

      <div className="uf-wrap">
        {!limitReached && (
        <form className="uf-form" onSubmit={handleSubmit} noValidate>
        {/* Card Header */}
        <div className="uf-card-header">
          <h3 className="uf-card-title">Resume Intelligence Upload</h3>
          <p className="uf-card-sub">
            Get an instant ATS score, recruiter insights, and personalized optimization recommendations.
          </p>
        </div>

        {/* Drop zone */}
        <div
          className={`uf-dropzone ${dragging ? "uf-dropzone--active" : ""} ${file ? "uf-dropzone--filled" : ""}`}
          onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
          onClick={() => !file && inputRef.current?.click()}
          role="button" tabIndex={0}
          onKeyDown={e => e.key === "Enter" && !file && inputRef.current?.click()}
          aria-label="Upload resume PDF"
        >
          <input
            ref={inputRef} type="file" accept="application/pdf"
            onChange={e => handleFile(e.target.files[0])}
            style={{ display: "none" }} id="resume-upload"
          />
          <AnimatePresence mode="wait">
            {file ? (
              <motion.div key="file" className="uf-file-info"
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="uf-file-icon"><FileText size={22} color="#6366f1" /></div>
                <div className="uf-file-meta">
                  <span className="uf-file-name">{file.name}</span>
                  <span className="uf-file-size">{(file.size / 1024).toFixed(0)} KB · PDF</span>
                </div>
                <button type="button" className="uf-file-remove"
                  onClick={e => { e.stopPropagation(); setFile(null); }}
                  aria-label="Remove file">
                  <X size={16} />
                </button>
              </motion.div>
            ) : (
              <motion.div key="empty" className="uf-drop-inner"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className={`uf-drop-icon ${dragging ? "uf-drop-icon--drag" : ""}`}>
                  <UploadCloud size={28} color={dragging ? "#6366f1" : "var(--text-3)"} />
                </div>
                <p className="uf-drop-label">
                  {dragging ? "Drop it here!" : <><strong>Click to upload</strong> or drag & drop</>}
                </p>
                <p className="uf-drop-hint">PDF only · Max {MAX_UPLOAD_MB} MB</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* JD textarea */}
        <div className="uf-field">
          <label className="ds-label" htmlFor="jd">
            Job Description
            <span className="uf-optional">optional (boosts accuracy)</span>
          </label>
          <textarea
            id="jd" className="ds-input uf-textarea"
            rows={5}
            placeholder="Paste the job description here to get role-specific keyword matching and skill gap analysis…"
            value={jobDesc}
            onChange={e => setJobDesc(e.target.value)}
          />
          {jobDesc && (
            <p className="uf-char-count">{jobDesc.length} characters</p>
          )}
        </div>

        {/* Guest notice */}
        {!user?.token && (
          <div className="uf-guest-notice">
            <span>⚡ <strong>Free analysis</strong>. Reports won't be saved.</span>
            <button type="button" className="uf-guest-login" onClick={() => navigate("/login")}>
              Sign in to save →
            </button>
          </div>
        )}

        {/* Submit */}
        <motion.button
          type="submit" className="uf-submit" disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.01 }}
          whileTap={{ scale: loading ? 1 : 0.99 }}
        >
          {loading ? (
            <><span className="ds-spinner" /> Analyzing Career Profile…</>
          ) : (
            <>Analyze My Career Profile <ArrowRight size={16} /></>
          )}
        </motion.button>
          <UploadProgressBar active={loading} />
        </form>
        )}

        {limitReached && (
          <motion.div 
            className="uf-limit-reached"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4, type: "spring", bounce: 0.4 }}
          >
            <div className="uf-limit-icon">
              <Lock size={32} color="#f59e0b" />
            </div>
            <h3 className="uf-limit-title">Monthly Limit Reached</h3>
            <p className="uf-limit-desc">
              You've used all 3 of your free resume analyses for this month. 
              Our AI servers require significant compute to provide deep intelligence.
            </p>
            <div className="uf-limit-date">
              Limit resets on the 1st of next month.
            </div>
            <div className="uf-limit-actions">
              <button className="ds-btn-secondary" onClick={() => navigate("/my-reports")}>
                <FileText size={16} /> View Past Reports
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <style>{`
        .uf-section-wrap { padding: 2rem 1.5rem; position: relative; z-index: 10; }
        .uf-wrap { max-width: 680px; margin: 0 auto; }
        .uf-form {
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: var(--radius-xl); padding: 2.5rem;
          backdrop-filter: blur(12px); display: flex; flex-direction: column; gap: 1.75rem;
        }
        /* Card Header */
        .uf-card-header {
          text-align: center;
          margin-bottom: 0.25rem;
        }
        .uf-card-title {
          font-family: 'Inter', sans-serif;
          font-size: 1.25rem;
          font-weight: 600;
          color: var(--gray-100);
          margin-bottom: 0.4rem;
        }
        .uf-card-sub {
          color: var(--gray-400);
          font-size: 0.9rem;
          line-height: 1.5;
          margin: 0 auto;
          max-width: 480px;
        }
        /* Drop zone */
        .uf-dropzone {
          border: 1.5px dashed var(--border); border-radius: var(--radius-lg);
          padding: 2rem 1.5rem; cursor: pointer;
          transition: all 0.2s ease; display: flex; align-items: center; justify-content: center;
          min-height: 130px;
        }
        .uf-dropzone:hover { border-color: rgb(var(--indigo-500-rgb) / 0.4); background: rgb(var(--indigo-500-rgb) / 0.03); }
        .uf-dropzone--active { border-color: var(--primary) !important; background: rgb(var(--indigo-500-rgb) / 0.06) !important; border-style: solid !important; }
        .uf-dropzone--filled { cursor: default; border-style: solid; border-color: rgb(var(--emerald-500-rgb) / 0.3); background: rgb(var(--emerald-500-rgb) / 0.04); }
        .uf-drop-inner { display:flex; flex-direction:column; align-items:center; gap:0.6rem; }
        .uf-drop-icon { width:52px; height:52px; display:flex; align-items:center; justify-content:center; background:rgba(255,255,255,0.05); border-radius:14px; transition:all 0.2s ease; }
        .uf-drop-icon--drag { background:rgb(var(--indigo-500-rgb) / 0.12); }
        .uf-drop-label { font-size:0.9rem; color:var(--text-2); }
        .uf-drop-label strong { color:var(--text-1); }
        .uf-drop-hint { font-size:0.78rem; color:var(--text-3); }
        /* File filled state */
        .uf-file-info { display:flex; align-items:center; gap:1rem; width:100%; }
        .uf-file-icon { width:44px; height:44px; display:flex; align-items:center; justify-content:center; background:rgb(var(--indigo-500-rgb) / 0.1); border-radius:10px; flex-shrink:0; }
        .uf-file-meta { flex:1; overflow:hidden; }
        .uf-file-name { display:block; font-size:0.9rem; font-weight:500; color:var(--text-1); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .uf-file-size { font-size:0.78rem; color:var(--text-3); }
        .uf-file-remove { background:rgb(var(--red-500-rgb) / 0.1); border:none; border-radius:8px; padding:6px; cursor:pointer; color:var(--red-400); display:flex; align-items:center; transition:all 0.15s; }
        .uf-file-remove:hover { background:rgb(var(--red-500-rgb) / 0.2); }
        /* JD */
        .uf-field { display:flex; flex-direction:column; gap:0.5rem; }
        .uf-optional { margin-left:6px; font-size:0.75rem; font-weight:400; color:var(--text-3); }
        .uf-textarea { resize:vertical; min-height:120px; line-height:1.6; font-size:0.85rem; }
        .uf-textarea::placeholder { font-size:0.85rem; color:var(--text-3); }
        .uf-char-count { font-size:0.75rem; color:var(--text-3); text-align:right; margin-top:4px; }
        /* Guest notice */
        .uf-guest-notice {
          display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:0.5rem;
          padding:0.8rem 1rem; background:rgb(var(--amber-500-rgb) / 0.06); border:1px solid rgb(var(--amber-500-rgb) / 0.15); border-radius:10px;
          font-size:0.85rem; color:var(--text-2);
        }
        .uf-guest-login { background:none; border:none; color:var(--primary); font-weight:600; cursor:pointer; font-size:0.85rem; }
        /* Submit */
        .uf-submit {
          width:100%; display:flex; align-items:center; justify-content:center; gap:8px;
          background:var(--primary); color:#fff; font-weight:600; font-size:1rem;
          padding:0.9rem; border-radius:12px; border:none; cursor:pointer;
          box-shadow:0 4px 16px rgb(var(--indigo-500-rgb) / 0.3); transition:all 0.2s ease;
        }
        .uf-submit:hover:not(:disabled) { background:var(--primary-hover); box-shadow:0 8px 24px rgb(var(--indigo-500-rgb) / 0.35); }
        .uf-submit:disabled { opacity:0.65; cursor:not-allowed; }
        
        /* Limit Reached UI */
        .uf-limit-reached {
          background: var(--bg-card); border: 1px solid rgb(var(--amber-500-rgb) / 0.3);
          border-radius: var(--radius-xl); padding: 3rem 2rem;
          text-align: center; display: flex; flex-direction: column; align-items: center;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.05);
        }
        .uf-limit-icon {
          width: 64px; height: 64px; background: rgb(var(--amber-500-rgb) / 0.1);
          border-radius: 50%; display: flex; align-items: center; justify-content: center;
          margin-bottom: 1.25rem; border: 1px solid rgb(var(--amber-500-rgb) / 0.2);
        }
        .uf-limit-title {
          font-family: 'Inter', sans-serif; font-size: 1.5rem; font-weight: 600;
          color: var(--gray-100); margin-bottom: 0.75rem;
        }
        .uf-limit-desc {
          color: var(--gray-400); font-size: 0.95rem; line-height: 1.6; max-width: 400px;
          margin-bottom: 1.25rem;
        }
        .uf-limit-date {
          display: inline-block; background: rgba(255,255,255,0.05);
          padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.85rem;
          color: var(--gray-300); border: 1px solid rgba(255,255,255,0.1); margin-bottom: 2rem;
        }
        .uf-limit-actions {
          display: flex; gap: 1rem; justify-content: center; width: 100%;
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .uf-section-wrap { padding: 1.5rem 1rem; }
          .uf-form {
            padding: 1.5rem;
            gap: 1.25rem;
            border-radius: 16px;
          }
          .uf-card-title { 
            font-size: 1.15rem;
          }
          .uf-card-sub { 
            font-size: 0.85rem;
            max-width: 100%;
          }
          .uf-dropzone {
            padding: 1.5rem 1rem;
            min-height: 110px;
          }
          .uf-drop-icon {
            width: 44px;
            height: 44px;
          }
          .uf-drop-icon svg {
            width: 24px;
            height: 24px;
          }
          .uf-drop-label {
            font-size: 0.85rem;
          }
          .uf-drop-hint {
            font-size: 0.7rem;
          }
          .uf-file-info {
            gap: 0.75rem;
          }
          .uf-file-icon {
            width: 36px;
            height: 36px;
          }
          .uf-file-icon svg {
            width: 18px;
            height: 18px;
          }
          .uf-file-name {
            font-size: 0.85rem;
          }
          .uf-file-size {
            font-size: 0.7rem;
          }
          .uf-file-remove {
            padding: 4px;
          }
          .uf-textarea {
            min-height: 100px;
            font-size: 0.9rem;
          }
          .uf-guest-notice {
            flex-direction: column;
            align-items: stretch;
            text-align: center;
            gap: 0.75rem;
          }
          .uf-submit {
            padding: 1rem;
            font-size: 1rem;
          }
        }

        /* ─── Monthly Limit Graceful Fallback ─── */
        .uf-limit-reached {
          background: rgb(var(--slate-900-rgb) / 0.4);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgb(var(--amber-500-rgb) / 0.2);
          border-radius: var(--radius-xl);
          padding: 3.5rem 2rem;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.25rem;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.05);
          position: relative;
          overflow: hidden;
        }
        .uf-limit-reached::before {
          content: "";
          position: absolute;
          top: 0; left: 0; width: 100%; height: 4px;
          background: linear-gradient(90deg, transparent, var(--amber-500), transparent);
        }
        .uf-limit-icon {
          width: 64px; height: 64px;
          border-radius: 50%;
          background: rgb(var(--amber-500-rgb) / 0.1);
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 0 20px rgb(var(--amber-500-rgb) / 0.2);
          margin-bottom: 0.5rem;
        }
        .uf-limit-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--gray-100);
          margin: 0;
          font-family: 'Inter', sans-serif;
        }
        .uf-limit-desc {
          font-size: 0.95rem;
          color: var(--gray-400);
          max-width: 480px;
          line-height: 1.6;
          margin: 0;
        }
        .uf-limit-date {
          font-size: 0.85rem;
          color: var(--amber-500);
          font-weight: 600;
          background: rgb(var(--amber-500-rgb) / 0.08);
          padding: 6px 12px;
          border-radius: 6px;
        }
        .uf-limit-actions {
          margin-top: 1.5rem;
        }

        @media (max-width: 480px) {
          .uf-section-wrap { padding: 1rem 0.5rem; }
          .uf-form {
            padding: 1.25rem;
            gap: 1rem;
            border-radius: 12px;
          }
          .uf-card-title {
            font-size: 1.05rem;
          }
          .uf-card-sub {
            font-size: 0.8rem;
          }
          .uf-dropzone {
            padding: 1.25rem 0.75rem;
            min-height: 90px;
            margin: 0 -0.25rem;
          }
          .uf-drop-inner {
            gap: 0.5rem;
          }
          .uf-drop-icon {
            width: 40px;
            height: 40px;
            border-radius: 10px;
          }
          .uf-drop-icon svg {
            width: 20px;
            height: 20px;
          }
          .uf-drop-label {
            font-size: 0.8rem;
          }
          .uf-drop-hint {
            font-size: 0.65rem;
          }
          .uf-file-info {
            padding: 0.75rem;
            background: rgba(255,255,255,0.02);
            border-radius: 8px;
            border: 1px solid rgba(255,255,255,0.05);
          }
          .uf-field {
            gap: 0.4rem;
          }
          .uf-textarea {
            min-height: 90px;
            padding: 0.75rem;
            font-size: 0.85rem;
            border-radius: 8px;
          }
          .uf-char-count {
            font-size: 0.7rem;
          }
          .uf-guest-notice {
            padding: 0.75rem;
            font-size: 0.8rem;
          }
          .uf-guest-login {
            font-size: 0.8rem;
          }
          .uf-submit {
            padding: 0.875rem;
            font-size: 0.95rem;
            border-radius: 10px;
          }
        }
      `}</style>
    </motion.section>
  );
}
