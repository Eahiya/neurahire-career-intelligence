import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, AlertTriangle, Activity, Loader2, Compass } from 'lucide-react';
import { calculateGlobalIntelligence } from '../../utils/careerIntelligence';
import { fetchCareerTrajectoryStream, safeExtractArray } from '../../services/careerIntelligenceAiService';

export default function IntelligenceSidebar({ opportunities }) {
  const intel = calculateGlobalIntelligence(opportunities);
  const [trajState, setTrajState] = useState({
    status: 'loading',
    error: null,
    rawStream: "",
    data: null
  });

  useEffect(() => {
    let isMounted = true;
    fetchCareerTrajectoryStream(
      (rawStream) => {
        if (!isMounted) return;
        setTrajState(prev => {
          let partialData = prev.data || {};
          try {
            partialData = { ...partialData, ...JSON.parse(rawStream) };
          } catch(e) {
            partialData.next_steps = safeExtractArray(rawStream, "next_steps");
          }
          return { ...prev, rawStream, data: partialData };
        });
      },
      (resultData) => {
        if (isMounted) setTrajState({ status: 'complete', error: null, rawStream: "", data: resultData });
      },
      (error) => {
        if (isMounted) setTrajState(prev => ({ ...prev, status: 'error', error }));
      }
    );
    return () => { isMounted = false; };
  }, []);

  return (
    <aside style={{ 
      position: "sticky", 
      top: "100px", 
      display: "flex", 
      flexDirection: "column", 
      gap: "1.5rem" 
    }}>
      <div style={{ marginBottom: "0.5rem" }}>
        <h4 style={{ color: "#a1a1aa", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>Career Analytics</h4>
      </div>

      <div style={{
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "16px",
        padding: "1.25rem",
        backdropFilter: "blur(12px)",
        boxShadow: "0 10px 30px -15px rgba(0,0,0,0.3)"
      }}>
        {/* Metric: Average Match */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#a1a1aa", fontSize: "0.85rem" }}>
            <Target size={14} />
            <span>Avg Match Rate</span>
          </div>
          <span style={{ color: "#fff", fontWeight: "700", fontSize: "0.95rem" }}>{intel.averageMatch}%</span>
        </div>

        {/* Metric: Market Heat */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#a1a1aa", fontSize: "0.85rem" }}>
            <Activity size={14} />
            <span>Market Demand</span>
          </div>
          <span style={{ 
            color: intel.marketHeat === "Hot" ? "#fbbf24" : "#34d399", 
            fontWeight: "700", 
            fontSize: "0.85rem",
            background: intel.marketHeat === "Hot" ? "rgba(251, 191, 36, 0.1)" : "rgba(52, 211, 153, 0.1)",
            padding: "0.15rem 0.5rem",
            borderRadius: "6px"
          }}>
            {intel.marketHeat}
          </span>
        </div>

        {/* Metric: Primary Gap */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#a1a1aa", fontSize: "0.85rem" }}>
            <AlertTriangle size={14} />
            <span>Top Improvement</span>
          </div>
          <div style={{ color: "#f87171", fontSize: "0.8rem", fontWeight: "500", lineHeight: "1.4" }}>
            Skill Gap: {intel.primaryGap}
          </div>
        </div>
      </div>

      <div style={{
        background: "linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(168, 85, 247, 0.05))",
        border: "1px solid rgba(99, 102, 241, 0.15)",
        borderRadius: "16px",
        padding: "1.25rem",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#818cf8", fontSize: "0.75rem", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
          <Compass size={14} />
          <span>AI Career Trajectory</span>
          {trajState.data?.trajectory_confidence && (
            <span style={{ marginLeft: "auto", fontSize: "0.6rem", background: "rgba(99, 102, 241, 0.1)", padding: "0.15rem 0.4rem", borderRadius: "4px" }}>
              {trajState.data.trajectory_confidence}
            </span>
          )}
        </div>
        
        {trajState.status === 'loading' && !trajState.data?.trajectory_roles ? (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#94a3b8", fontSize: "0.8rem" }}>
            <Loader2 size={14} className="animate-spin" style={{ animation: "spin 2s linear infinite" }} />
            Predicting paths...
          </div>
        ) : trajState.status === 'error' ? (
          <div style={{ color: "#fca5a5", fontSize: "0.8rem" }}>Failed to load trajectory insights.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", gap: "1rem", marginBottom: "0.25rem" }}>
              <div style={{ fontSize: "0.75rem", color: "#d1d5db" }}>
                <span style={{ color: "#94a3b8", display: "block", fontSize: "0.65rem", textTransform: "uppercase" }}>Market Demand</span>
                {trajState.data?.market_demand || 'Unknown'}
              </div>
              <div style={{ fontSize: "0.75rem", color: "#d1d5db" }}>
                <span style={{ color: "#94a3b8", display: "block", fontSize: "0.65rem", textTransform: "uppercase" }}>Competition</span>
                {trajState.data?.competition_level || 'Unknown'}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {(trajState.data?.trajectory_roles || []).slice(0, 2).map((role, idx) => (
                <div key={idx} style={{ background: "rgba(255,255,255,0.03)", padding: "0.5rem", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.05)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.2rem" }}>
                    <span style={{ fontSize: "0.8rem", color: "#fff", fontWeight: "600" }}>{role.role}</span>
                    <span style={{ fontSize: "0.75rem", color: "#34d399" }}>{role.transition_readiness}% Ready</span>
                  </div>
                  <div style={{ fontSize: "0.65rem", color: "#fca5a5" }}>Gap: {(role.missing_skills || []).slice(0,2).join(", ")}</div>
                </div>
              ))}
            </div>
            
            {(trajState.data?.next_steps && trajState.data.next_steps.length > 0) && (
              <div style={{ marginTop: "0.5rem" }}>
                <div style={{ fontSize: "0.7rem", color: "#a1a1aa", textTransform: "uppercase", marginBottom: "0.4rem", fontWeight: "600" }}>Recommended Action</div>
                <div style={{ fontSize: "0.8rem", color: "#d1d5db", background: "rgba(0,0,0,0.2)", padding: "0.5rem", borderRadius: "6px", borderLeft: "2px solid #818cf8" }}>
                  {trajState.data.next_steps[0]}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

    </aside>
  );
}
