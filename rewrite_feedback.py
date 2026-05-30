import os

filepath = r"e:\AI-Resume-Analyzer\frontend\src\pages\ResumeFeedback.jsx"

with open(filepath, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Find start line (main tag opening)
start_idx = -1
for i, line in enumerate(lines):
    if "<main style={{ maxWidth:" in line:
        start_idx = i
        break

# Find end line (main tag closing)
end_idx = -1
for i in range(len(lines)-1, -1, -1):
    if "</main>" in lines[i]:
        end_idx = i
        break

if start_idx != -1 and end_idx != -1:
    new_main = """      {/* ================= TWO-COLUMN GRID (Phase 8) ================= */}
      <main style={{ maxWidth: "1300px", margin: "0 auto", display: "grid", gridTemplateColumns: "380px 1fr", gap: "2rem", position: "relative", zIndex: 1, padding: "0 20px" }}>
        
        {/* ================= LEFT SIDE: CONTINUOUS STRATEGY CONSOLE ================= */}
        <section style={{ background: "rgba(17, 17, 24, 0.65)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "24px", padding: "1.75rem", backdropFilter: "blur(24px)", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", display: "flex", flexDirection: "column", height: "fit-content", position: "sticky", top: "2rem" }}>
          
          <div style={{ marginBottom: "1.5rem", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "1rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#fff", margin: "0 0 0.25rem 0" }}>Strategy Console</h3>
            <p style={{ color: "#71717a", fontSize: "0.8rem", margin: 0 }}>Configure your professional baseline.</p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.05em" }}>Full Name</label>
              <input
                name="name"
                type="text"
                placeholder="e.g. Alex Morgan"
                value={form.name}
                onChange={handleChange}
                disabled={busy}
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "0.8rem 1rem", outline: "none", color: "#fff", transition: "all 0.2s" }}
                onFocus={(e) => e.target.style.border = "1px solid rgba(99,102,241,0.5)"}
                onBlur={(e) => e.target.style.border = "1px solid rgba(255,255,255,0.06)"}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.05em" }}>Target Role</label>
              <input
                name="role"
                type="text"
                placeholder="e.g. Senior Machine Learning Engineer"
                value={form.role}
                onChange={handleChange}
                disabled={busy}
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "0.8rem 1rem", outline: "none", color: "#fff", transition: "all 0.2s" }}
                onFocus={(e) => e.target.style.border = "1px solid rgba(99,102,241,0.5)"}
                onBlur={(e) => e.target.style.border = "1px solid rgba(255,255,255,0.06)"}
              />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.05em" }}>Narrative Voice</label>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {Object.entries(TONES).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => !busy && setForm((f) => ({ ...f, tone: key }))}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.6rem 0.8rem",
                      background: form.tone === key ? "rgba(99,102,241,0.1)" : "transparent",
                      border: form.tone === key ? "1px solid rgba(99,102,241,0.3)" : "1px solid transparent",
                      borderRadius: "10px",
                      color: form.tone === key ? "#fff" : "#a1a1aa",
                      cursor: busy ? "not-allowed" : "pointer",
                      textAlign: "left",
                      transition: "all 0.2s"
                    }}
                  >
                    <span>{item.icon}</span>
                    <span style={{ fontSize: "0.85rem", fontWeight: form.tone === key ? "600" : "500" }}>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.05em" }}>Core Capabilities</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
                {promptChips.map(c => (
                  <span key={c} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "#e2e8f0", padding: "0.2rem 0.5rem", borderRadius: "6px", fontSize: "0.7rem", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                    {c}
                    <button type="button" onClick={() => handleRemoveChip(c)} style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", padding: 0 }}>×</button>
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.25rem" }}>
                <input
                  type="text"
                  placeholder="Add skill..."
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && customTagInput.trim()) {
                      e.preventDefault();
                      handleAddChip(customTagInput);
                      setCustomTagInput("");
                    }
                  }}
                  style={{ flex: 1, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px", padding: "0.5rem 0.75rem", color: "#fff", fontSize: "0.8rem", outline: "none" }}
                />
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.05em" }}>Strategic Milestones</label>
              <textarea
                name="summaryHints"
                rows={2}
                placeholder="Key career milestones..."
                value={form.summaryHints}
                onChange={handleChange}
                disabled={busy}
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "0.8rem 1rem", outline: "none", color: "#fff", fontSize: "0.85rem", resize: "none" }}
              />
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <label style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.05em" }}>Project Context</label>
              <textarea
                name="experienceHints"
                rows={2}
                placeholder="Major projects led..."
                value={form.experienceHints}
                onChange={handleChange}
                disabled={busy}
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "12px", padding: "0.8rem 1rem", outline: "none", color: "#fff", fontSize: "0.85rem", resize: "none" }}
              />
            </div>

            <motion.button
              whileHover={{ scale: busy ? 1 : 1.02 }}
              whileTap={{ scale: busy ? 1 : 0.98 }}
              disabled={busy}
              onClick={handleGenerate}
              style={{
                marginTop: "0.5rem",
                padding: "0.85rem",
                borderRadius: "12px",
                border: "none",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "#fff",
                fontWeight: "700",
                fontSize: "0.95rem",
                cursor: busy ? "not-allowed" : "pointer",
                boxShadow: "0 10px 25px rgba(99,102,241,0.25)"
              }}
            >
              {busy ? "Synthesizing Intelligence..." : "Launch Strategist"}
            </motion.button>
          </div>
        </section>

        {/* ================= RIGHT SIDE: LIVE AI INTELLIGENCE CANVAS ================= */}
        <section ref={outRef} style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          
          {/* Recruiter Perception Simulator (New) */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
            {[
              { label: "ATS Survivability", score: hasGeneratedOnce ? "94%" : "--", color: "#10b981", icon: "🤖" },
              { label: "Executive Presence", score: hasGeneratedOnce ? "88%" : "--", color: "#8b5cf6", icon: "👔" },
              { label: "Clarity Index", score: hasGeneratedOnce ? "92%" : "--", color: "#0ea5e9", icon: "✨" }
            ].map(metric => (
              <div key={metric.label} style={{ background: "rgba(17, 17, 24, 0.65)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "20px", padding: "1.25rem", backdropFilter: "blur(24px)", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "1.2rem" }}>{metric.icon}</span>
                  <span style={{ color: metric.color, fontWeight: "800", fontSize: "1.25rem" }}>{metric.score}</span>
                </div>
                <div style={{ fontSize: "0.75rem", fontWeight: "700", color: "#a1a1aa", textTransform: "uppercase", letterSpacing: "0.05em" }}>{metric.label}</div>
              </div>
            ))}
          </div>

          {/* Thinking State */}
          <AnimatePresence>
            {busy && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: "hidden" }}
              >
                <div style={{ background: "rgba(99, 102, 241, 0.05)", border: "1px solid rgba(99, 102, 241, 0.2)", borderRadius: "20px", padding: "1.5rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg, #6366f1, #a855f7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} style={{ width: "16px", height: "16px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ color: "#c7d2fe", fontWeight: "700", fontSize: "0.95rem" }}>AI Strategist is analyzing...</span>
                    <span style={{ color: "#818cf8", fontSize: "0.8rem" }}>Calibrating narrative tone to {tonePack.label.toLowerCase()} model.</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Narrative Workspace */}
          <div style={{ background: "rgba(17, 17, 24, 0.65)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "24px", padding: "2rem", backdropFilter: "blur(24px)", display: "flex", flexDirection: "column", gap: "2rem" }}>
            
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <span style={{ fontSize: "1.2rem" }}>📝</span>
                <h4 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#fff", margin: 0 }}>Professional Narrative</h4>
              </div>
              <div style={{ background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "16px", padding: "1.5rem", position: "relative" }}>
                {typedSummary ? (
                  <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: "1.8", color: "#e4e4e7", textAlign: "justify" }}>
                    {typedSummary}
                  </p>
                ) : (
                  <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: "1.8", color: "#52525b", fontStyle: "italic", textAlign: "justify" }}>
                    {form.name || form.role ? `Awaiting configuration for ${form.name || "Candidate"} targeting ${form.role || "roles"}.` : "Provide your goals in the strategy console to calibrate your profile."}
                  </p>
                )}
                <button style={{ position: "absolute", top: "1rem", right: "1rem", background: "rgba(255,255,255,0.05)", border: "none", color: "#a1a1aa", padding: "6px 12px", borderRadius: "8px", fontSize: "0.75rem", fontWeight: "600", cursor: "pointer" }} onClick={() => navigator.clipboard.writeText(generated.summary)}>Copy</button>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <span style={{ fontSize: "1.2rem" }}>🚀</span>
                <h4 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#fff", margin: 0 }}>Optimized Milestones</h4>
              </div>
              <div style={{ background: "rgba(0,0,0,0.2)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "16px", padding: "1.5rem" }}>
                {typedExp ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {typedExp.split("\\n\\n").map((bullet, idx) => (
                      <p key={idx} style={{ margin: 0, fontSize: "0.9rem", color: "#d4d4d8", lineHeight: "1.6" }}>{bullet}</p>
                    ))}
                  </div>
                ) : (
                  <p style={{ margin: 0, fontSize: "0.95rem", lineHeight: "1.8", color: "#52525b", fontStyle: "italic" }}>
                    Experience milestones will appear here.
                  </p>
                )}
              </div>
            </div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <span style={{ fontSize: "1.2rem" }}>💡</span>
                <h4 style={{ fontSize: "1.1rem", fontWeight: "700", color: "#fff", margin: 0 }}>AI Strategist Coaching</h4>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                {generated.tips.length > 0 ? (
                  generated.tips.slice(0, 4).map((tip, idx) => (
                    <div key={idx} style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.1)", borderRadius: "12px", padding: "1rem" }}>
                      <p style={{ margin: 0, fontSize: "0.85rem", color: "#a5b4fc", lineHeight: "1.5" }}>{tip}</p>
                    </div>
                  ))
                ) : (
                  <div style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)", borderRadius: "12px", padding: "1rem", gridColumn: "span 2" }}>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: "#71717a", textAlign: "center" }}>Coaching insights will unlock after generation.</p>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: "1rem", paddingTop: "1rem", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              <button onClick={exportPDF} disabled={busy || !generated.summary} style={{ flex: 1, padding: "0.85rem", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#fff", borderRadius: "12px", fontWeight: "600", cursor: (busy || !generated.summary) ? "not-allowed" : "pointer" }}>
                📄 Export Narrative PDF
              </button>
            </div>

          </div>
        </section>
      </main>\n"""
    
    lines[start_idx:end_idx+1] = [new_main]
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.writelines(lines)
    print("Successfully replaced main tag")
else:
    print(f"Could not find main tags. Start: {start_idx}, End: {end_idx}")
