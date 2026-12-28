import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Cropper from "react-easy-crop";
import { X, Upload, Trash2, ZoomIn, Image as ImageIcon } from "lucide-react";
import { toast } from "react-hot-toast";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

function validateFile(file) {
  if (!file) return false;
  if (!file.type.startsWith("image/")) {
    toast.error("Invalid format. Please upload an image (JPG, PNG, WEBP).");
    return false;
  }
  if (file.size > MAX_FILE_SIZE) {
    toast.error("Image too large. Maximum size is 5MB.");
    return false;
  }
  return true;
}

export default function ProfilePictureModal({
  isOpen,
  onClose,
  onSave,
  onRemove,
  currentAvatarUrl,
  loading
}) {
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef(null);

  const resetState = () => {
    setImageSrc(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  };

  const handleClose = () => {
    if (loading) return;
    resetState();
    onClose();
  };

  const processFile = useCallback((file) => {
    if (!validateFile(file)) return;
    const reader = new FileReader();
    reader.addEventListener("load", () => setImageSrc(reader.result));
    reader.readAsDataURL(file);
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [processFile]);

  const handleSave = () => {
    if (!imageSrc || !croppedAreaPixels) return;
    // In a real implementation, you would crop the image here based on croppedAreaPixels.
    // For this redesign phase, we pass the data URL back as before.
    onSave(imageSrc, croppedAreaPixels);
  };

  const handleRemove = () => {
    onRemove();
    resetState();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="nh-modal-root">
          <motion.div
            className="nh-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          <motion.div
            className="nh-modal-container"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            {/* Modal Header */}
            <div className="nh-modal-header">
              <div>
                <h3 className="nh-modal-title">Edit Profile Picture</h3>
                <p className="nh-modal-subtitle">Update your identity across the NeuraHire platform.</p>
              </div>
              <button className="nh-modal-close" onClick={handleClose} disabled={loading}>
                <X size={18} />
              </button>
            </div>

            {/* Workspace Area */}
            <div className="nh-modal-body">
              {!imageSrc ? (
                <div 
                  className={`nh-dropzone ${isDragging ? "is-dragging" : ""}`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="nh-dropzone-inner">
                    <motion.div 
                        className="nh-dropzone-icon"
                        animate={{ y: isDragging ? -5 : 0 }}
                    >
                        <Upload size={28} />
                    </motion.div>
                    <span className="nh-dropzone-text">
                      <span className="nh-dropzone-highlight">Click to upload</span> or drag and drop
                    </span>
                    <span className="nh-dropzone-hint">SVG, PNG, JPG or WEBP (max. 5MB)</span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="nh-hidden-input"
                  />
                </div>
              ) : (
                <div className="nh-cropper-workspace">
                  <div className="nh-cropper-container">
                    <Cropper
                      image={imageSrc}
                      crop={crop}
                      zoom={zoom}
                      aspect={1}
                      cropShape="round"
                      showGrid={false}
                      onCropChange={setCrop}
                      onZoomChange={setZoom}
                      onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
                    />
                  </div>
                  
                  {/* Premium Zoom Controls */}
                  <div className="nh-zoom-controls">
                    <ZoomIn size={16} className="nh-zoom-icon" />
                    <input
                      type="range"
                      min={1}
                      max={3}
                      step={0.05}
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      className="nh-zoom-slider"
                    />
                  </div>

                  <button 
                    className="nh-replace-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImageIcon size={14} /> Replace Image
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="nh-hidden-input"
                  />
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="nh-modal-footer">
              <div className="nh-modal-footer-left">
                {currentAvatarUrl && !imageSrc && (
                  <button
                    className="nh-btn-danger"
                    onClick={handleRemove}
                    disabled={loading}
                  >
                    <Trash2 size={15} /> Remove Current
                  </button>
                )}
              </div>
              <div className="nh-modal-footer-right">
                <button
                  className="nh-btn-secondary"
                  onClick={handleClose}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  className="nh-btn-primary"
                  onClick={handleSave}
                  disabled={loading || !imageSrc}
                >
                  {loading ? (
                    <span className="ds-spinner" />
                  ) : (
                    <>Save Photo</>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      <style>{`
        /* ────────────────────────────────────
           MODAL ROOT ARCHITECTURE
        ──────────────────────────────────── */
        .nh-modal-root {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1rem;
        }

        .nh-modal-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          z-index: 0;
        }

        .nh-modal-container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 480px;
          background: #0d0d12;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          box-shadow: 0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05) inset;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        /* ────────────────────────────────────
           HEADER
        ──────────────────────────────────── */
        .nh-modal-header {
          padding: 1.5rem 1.5rem 1rem 1.5rem;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .nh-modal-title {
          margin: 0 0 0.25rem 0;
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--slate-50);
          letter-spacing: -0.02em;
        }
        .nh-modal-subtitle {
          margin: 0;
          font-size: 0.85rem;
          color: var(--slate-400);
        }
        .nh-modal-close {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          color: var(--slate-400);
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        .nh-modal-close:hover {
          background: rgba(255,255,255,0.08);
          color: var(--slate-50);
          transform: scale(1.05);
        }

        /* ────────────────────────────────────
           BODY (DROPZONE & CROPPER)
        ──────────────────────────────────── */
        .nh-modal-body {
          padding: 1.5rem;
          min-height: 280px;
        }

        .nh-dropzone {
          width: 100%;
          height: 240px;
          border: 2px dashed rgba(255,255,255,0.12);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.015);
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }
        .nh-dropzone:hover, .nh-dropzone.is-dragging {
          border-color: rgb(var(--indigo-500-rgb) / 0.5);
          background: rgb(var(--indigo-500-rgb) / 0.05);
        }
        
        .nh-dropzone-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.75rem;
          pointer-events: none;
        }
        .nh-dropzone-icon {
          color: var(--indigo-500);
          background: rgb(var(--indigo-500-rgb) / 0.15);
          padding: 1rem;
          border-radius: 50%;
          margin-bottom: 0.5rem;
          box-shadow: 0 0 20px rgb(var(--indigo-500-rgb) / 0.15);
        }
        .nh-dropzone-text {
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--slate-300);
        }
        .nh-dropzone-highlight {
          color: var(--indigo-400);
          font-weight: 600;
        }
        .nh-dropzone-hint {
          font-size: 0.8rem;
          color: var(--slate-500);
        }

        .nh-hidden-input {
          display: none;
        }

        /* Cropper Workspace */
        .nh-cropper-workspace {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          align-items: center;
        }
        .nh-cropper-container {
          position: relative;
          width: 100%;
          height: 240px;
          border-radius: 16px;
          overflow: hidden;
          background: #000;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1);
        }

        .nh-zoom-controls {
          width: 100%;
          max-width: 280px;
          display: flex;
          align-items: center;
          gap: 1rem;
          background: rgba(255,255,255,0.03);
          padding: 0.5rem 1rem;
          border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.06);
        }
        .nh-zoom-icon {
          color: var(--slate-400);
        }
        .nh-zoom-slider {
          flex: 1;
          height: 4px;
          background: rgba(255,255,255,0.1);
          border-radius: 2px;
          outline: none;
          -webkit-appearance: none;
        }
        .nh-zoom-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--indigo-500);
          cursor: pointer;
          transition: transform 0.1s;
        }
        .nh-zoom-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }

        .nh-replace-btn {
          background: none;
          border: none;
          color: var(--indigo-400);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 0.5rem;
          transition: color 0.2s;
        }
        .nh-replace-btn:hover {
          color: var(--indigo-300);
        }

        /* ────────────────────────────────────
           FOOTER ACTIONS
        ──────────────────────────────────── */
        .nh-modal-footer {
          padding: 1rem 1.5rem;
          background: rgba(255,255,255,0.015);
          border-top: 1px solid rgba(255,255,255,0.04);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .nh-modal-footer-left {
          display: flex;
        }
        .nh-modal-footer-right {
          display: flex;
          gap: 0.75rem;
          margin-left: auto;
        }

        /* Buttons */
        .nh-btn-danger {
          background: rgb(var(--red-500-rgb) / 0.1);
          border: 1px solid rgb(var(--red-500-rgb) / 0.2);
          color: var(--red-500);
          padding: 0.6rem 1rem;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }
        .nh-btn-danger:hover:not(:disabled) {
          background: rgb(var(--red-500-rgb) / 0.15);
          border-color: rgb(var(--red-500-rgb) / 0.3);
        }

        .nh-btn-secondary {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--slate-200);
          padding: 0.6rem 1.25rem;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .nh-btn-secondary:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.08);
        }

        .nh-btn-primary {
          background: linear-gradient(135deg, var(--indigo-500) 0%, var(--violet-500) 100%);
          border: none;
          color: #fff;
          padding: 0.6rem 1.5rem;
          border-radius: 10px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 110px;
          box-shadow: 0 4px 15px rgb(var(--indigo-500-rgb) / 0.25);
        }
        .nh-btn-primary:hover:not(:disabled) {
          filter: brightness(1.1);
          box-shadow: 0 6px 20px rgb(var(--indigo-500-rgb) / 0.4);
          transform: translateY(-1px);
        }
        .nh-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          filter: grayscale(0.5);
          box-shadow: none;
        }

        .ds-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top-color: #fff;
          border-radius: 50%;
          animation: spin 0.6s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* ────────────────────────────────────
           MOBILE OPTIMIZATIONS (Bottom Sheet)
        ──────────────────────────────────── */
        @media (max-width: 768px) {
          .nh-modal-root { 
            padding: 0; 
            align-items: flex-end; 
          }
          .nh-modal-container { 
            border-radius: 24px 24px 0 0; 
            border-bottom: none; 
            max-width: 100%; 
            padding-bottom: env(safe-area-inset-bottom, 20px);
          }
          .nh-modal-footer { 
            flex-direction: column; 
            gap: 1rem; 
          }
          .nh-modal-footer-left,
          .nh-modal-footer-right { 
            width: 100%; 
          }
          .nh-modal-footer-right { 
            flex-direction: column; 
            margin-left: 0; 
          }
          .nh-btn-danger, .nh-btn-secondary, .nh-btn-primary { 
            width: 100%; 
            justify-content: center; 
            padding: 14px;
          }
          .nh-cropper-container { 
            height: 60vh; 
          }
        }
      `}</style>
    </AnimatePresence>
  );
}
