import React from "react";

export default function ResumeSection({
  title,
  value,
  onChange,
  placeholder = "",
  rows = 3,
  onEnhance,
  onAdd,
  children,
}) {
  return (
    <div className="sec-card">
      <div className="studio-sec-head">
        <h3>{title}</h3>
        <div className="studio-sec-actions">
          {onAdd && (
            <button type="button" className="btn-subtle" onClick={onAdd}>
              + Add
            </button>
          )}
          {onEnhance && (
            <button type="button" className="btn-ghost" onClick={onEnhance}>
              ✨ Enhance with AI
            </button>
          )}
        </div>
      </div>

      {children ? (
        children
      ) : (
        <textarea
          className="ta"
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}
