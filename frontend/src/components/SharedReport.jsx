// ========================================
// src/components/SharedReport.jsx
// Displays a single report fetched from backend
// FINAL VERSION — apiClient only
// ========================================

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import ResultCard from "./ResultCard";
import { fetchReport } from "../utils/apiClient";

export default function SharedReport() {
  const { reportId } = useParams();
  const navigate = useNavigate();

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadReport() {
      try {
        if (!reportId) {
          throw new Error("Invalid report ID.");
        }

        const data = await fetchReport(reportId);
        setReportData(data);
      } catch (err) {
        console.error("❌ Shared report fetch error:", err);

        if (err.message.includes("Session expired")) {
          navigate("/login");
          return;
        }

        setError(err.message || "Report not found or access denied.");
      } finally {
        setLoading(false);
      }
    }

    loadReport();
  }, [reportId, navigate]);

  return (
    <motion.div
      className="shared-report"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {loading && (
        <p className="loading-msg">Loading shared report... ⏳</p>
      )}

      {error && (
        <p className="error-msg">❌ {error}</p>
      )}

      {reportData && !loading && !error && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', padding: '0 1rem', maxWidth: '1100px', margin: '0 auto 1.5rem' }}>
            <button 
              onClick={() => navigate('/my-reports')} 
              className="ds-btn-ghost" 
              style={{ padding: '0.5rem 1rem' }}
            >
              <ArrowLeft size={16} /> Back to Reports
            </button>
          </div>
          <h1 className="shared-title">
            📄 Your Resume Analysis Report
          </h1>
          <ResultCard data={reportData} />
        </>
      )}
    </motion.div>
  );
}
