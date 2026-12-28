import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";

export default function ConnectedAccounts({ connectedAccounts, connectingGh, connectingLc, ghInput, handleConnectGithub, handleConnectLeetcode, lcInput, setGhInput, setLcInput }) {
  return (
    <>
      {/* ── CONNECTED ACCOUNTS ── */}
      <motion.section
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.38 }}
        style={{
          background: "rgba(255,255,255,0.02)",
          border: "1px solid rgba(255,255,255,0.06)",
          padding: "2.5rem 2rem",
          borderRadius: "24px",
          marginBottom: "2.5rem"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
          <ExternalLink size={20} style={{ color: "#6366f1" }} />
          <h2 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: "600", margin: 0 }}>Connected Accounts</h2>
        </div>
        <p style={{ color: "#71717a", fontSize: "0.85rem", marginTop: "0.25rem", marginBottom: "1.5rem" }}>
          Link your GitHub and LeetCode profiles to import your coding stats into NeuraHire.
        </p>

        <div className="cp-connected-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
          {/* GitHub */}
          <div style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#f8fafc"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
              <span style={{ color: "#f8fafc", fontWeight: "600", fontSize: "0.95rem" }}>GitHub</span>
              {connectedAccounts.github_username && (
                <span style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", fontSize: "0.7rem", padding: "0.15rem 0.5rem", borderRadius: "6px", fontWeight: "600" }}>Connected</span>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input
                type="text"
                placeholder="github username"
                value={ghInput}
                onChange={(e) => setGhInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleConnectGithub()}
                style={{ flex: 1, background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem", fontSize: "0.85rem", outline: "none" }}
              />
              <button
                onClick={handleConnectGithub}
                disabled={connectingGh || !ghInput.trim()}
                style={{
                  background: connectingGh ? "rgba(99,102,241,0.2)" : "rgba(99,102,241,0.15)",
                  border: "1px solid rgba(99,102,241,0.3)",
                  color: "#818cf8",
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  fontSize: "0.8rem",
                  fontWeight: "600",
                  cursor: connectingGh ? "wait" : "pointer",
                  whiteSpace: "nowrap"
                }}
              >
                {connectingGh ? "Syncing..." : connectedAccounts.github_username ? "Update" : "Connect"}
              </button>
            </div>
          </div>

          {/* LeetCode */}
          <div style={{ background: "rgba(255,255,255,0.02)", padding: "1.5rem", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#ffa116"><path d="M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z"/></svg>
              <span style={{ color: "#f8fafc", fontWeight: "600", fontSize: "0.95rem" }}>LeetCode</span>
              {connectedAccounts.leetcode_username && (
                <span style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", fontSize: "0.7rem", padding: "0.15rem 0.5rem", borderRadius: "6px", fontWeight: "600" }}>Connected</span>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <input
                type="text"
                placeholder="leetcode username"
                value={lcInput}
                onChange={(e) => setLcInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleConnectLeetcode()}
                style={{ flex: 1, background: "#18181b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#fff", padding: "0.5rem 0.75rem", fontSize: "0.85rem", outline: "none" }}
              />
              <button
                onClick={handleConnectLeetcode}
                disabled={connectingLc || !lcInput.trim()}
                style={{
                  background: connectingLc ? "rgba(255,161,22,0.2)" : "rgba(255,161,22,0.1)",
                  border: "1px solid rgba(255,161,22,0.3)",
                  color: "#ffa116",
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  fontSize: "0.8rem",
                  fontWeight: "600",
                  cursor: connectingLc ? "wait" : "pointer",
                  whiteSpace: "nowrap"
                }}
              >
                {connectingLc ? "Syncing..." : connectedAccounts.leetcode_username ? "Update" : "Import"}
              </button>
            </div>
            {connectedAccounts.leetcode_username && (
              <p style={{ color: "#71717a", fontSize: "0.72rem", marginTop: "0.5rem", margin: "0.5rem 0 0" }}>
                LeetCode stats are merged into your DSA profile above.
              </p>
            )}
          </div>
        </div>
      </motion.section>
    </>
  );
}
