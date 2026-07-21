// ============================================
// ErrorBoundary.jsx — Global Error Safety Net
// ============================================
import React from "react";
import { RefreshCw, AlertTriangle } from "lucide-react";

export default class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error("🚨 ErrorBoundary caught:", error, info.componentStack);
    }

    handleReload = () => {
        this.setState({ hasError: false, error: null });
        window.location.href = "/";
    };

    render() {
        if (!this.state.hasError) return this.props.children;

        return (
            <div style={styles.overlay}>
                <div style={styles.card}>
                    <div style={styles.iconWrap}>
                        <AlertTriangle size={36} color="#f87171" />
                    </div>
                    <h1 style={styles.title}>Something went wrong</h1>
                    <p style={styles.sub}>
                        An unexpected error occurred. Your session and data are safe.
                    </p>
                    {this.state.error?.message && (
                        <code style={styles.code}>{this.state.error.message}</code>
                    )}
                    <button style={styles.btn} onClick={this.handleReload}>
                        <RefreshCw size={15} />
                        <span>Reload App</span>
                    </button>
                </div>

                <style>{`
          @keyframes eb-fade-in {
            from { opacity: 0; transform: translateY(18px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
            </div>
        );
    }
}

const styles = {
    overlay: {
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1.5rem",
        fontFamily: "'Inter', sans-serif",
    },
    card: {
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "20px",
        padding: "3rem 2.5rem",
        maxWidth: "440px",
        width: "100%",
        textAlign: "center",
        backdropFilter: "blur(12px)",
        animation: "eb-fade-in 0.45s ease forwards",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "1rem",
    },
    iconWrap: {
        width: "72px",
        height: "72px",
        borderRadius: "50%",
        background: "rgba(248,113,113,0.1)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        marginBottom: "0.5rem",
    },
    title: {
        fontSize: "1.5rem",
        fontWeight: 700,
        color: "#f1f1f3",
        margin: 0,
        letterSpacing: "-0.02em",
    },
    sub: {
        fontSize: "0.9rem",
        color: "rgba(255,255,255,0.5)",
        lineHeight: 1.65,
        margin: 0,
    },
    code: {
        background: "rgba(0,0,0,0.3)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "8px",
        padding: "0.6rem 1rem",
        fontSize: "0.78rem",
        color: "#f87171",
        wordBreak: "break-word",
        maxWidth: "100%",
        fontFamily: "monospace",
    },
    btn: {
        marginTop: "0.5rem",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
        color: "#fff",
        border: "none",
        borderRadius: "12px",
        padding: "0.75rem 1.75rem",
        fontSize: "0.9rem",
        fontWeight: 600,
        cursor: "pointer",
        boxShadow: "0 4px 16px rgba(99,102,241,0.35)",
        transition: "opacity 0.2s",
    },
};
