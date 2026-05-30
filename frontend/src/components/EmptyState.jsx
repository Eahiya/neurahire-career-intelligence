import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function EmptyState({ icon, title, message, ctaLabel, ctaHref }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            style={{
                background: "rgba(255, 255, 255, 0.05)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                padding: "3rem 2rem",
                borderRadius: "20px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "1rem",
                maxWidth: "450px",
                margin: "3rem auto",
                boxShadow: "0 10px 30px rgba(0, 0, 0, 0.2)"
            }}
        >
            <div style={{ fontSize: "3.5rem", marginBottom: "0.5rem" }}>
                {icon}
            </div>
            <h3 style={{ fontSize: "1.6rem", color: "#f3f4f6", margin: 0 }}>{title}</h3>
            <p style={{ color: "#9ca3af", lineHeight: "1.6", margin: "0.5rem 0 1.5rem" }}>
                {message}
            </p>

            {ctaLabel && ctaHref && (
                <Link
                    to={ctaHref}
                    style={{
                        padding: "0.9rem 2rem",
                        background: "linear-gradient(90deg, #2563eb, #7b61ff)",
                        color: "white",
                        textDecoration: "none",
                        borderRadius: "12px",
                        fontWeight: "600",
                        transition: "all 0.3s ease",
                        boxShadow: "0 4px 15px rgba(59, 130, 246, 0.3)"
                    }}
                    onMouseOver={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow = "0 6px 20px rgba(124, 58, 237, 0.4)";
                    }}
                    onMouseOut={(e) => {
                        e.currentTarget.style.transform = "none";
                        e.currentTarget.style.boxShadow = "0 4px 15px rgba(59, 130, 246, 0.3)";
                    }}
                >
                    {ctaLabel}
                </Link>
            )}
        </motion.div>
    );
}
