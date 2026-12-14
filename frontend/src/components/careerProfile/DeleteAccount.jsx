import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { deleteAccount } from "../../utils/apiClient";
import { useAuth } from "../../context/AuthContext";

export default function DeleteAccount() {
  const { handleLogout } = useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!password || busy) return;
    setBusy(true);
    setError("");
    try {
      await deleteAccount(password);
      toast.success("Your account and its data have been deleted.");
      handleLogout();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <section className="cp-danger" aria-labelledby="cp-danger-title">
      <h2 id="cp-danger-title">
        <Trash2 size={18} aria-hidden="true" /> Delete account
      </h2>
      <p>
        Permanently deletes your account, your stored resume, your analyses, reports,
        goals and every other record kept for you. This can't be undone.
      </p>
      {!open ? (
        <button type="button" className="cp-danger-btn" onClick={() => setOpen(true)}>
          Delete my account
        </button>
      ) : (
        <form onSubmit={submit} className="cp-danger-form">
          <label htmlFor="cp-danger-password">Enter your password to confirm</label>
          <input
            id="cp-danger-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
          />
          {error && <p role="alert" className="cp-danger-error">{error}</p>}
          <div className="cp-danger-actions">
            <button type="submit" className="cp-danger-btn" disabled={!password || busy}>
              {busy ? "Deleting…" : "Delete permanently"}
            </button>
            <button
              type="button"
              className="cp-danger-cancel"
              onClick={() => { setOpen(false); setPassword(""); setError(""); }}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
