// =========================================
// src/components/resumeStudio/ATSScoreGauge.jsx
// Animated SVG Circular ATS Score Gauge
// =========================================

import React, { useEffect, useRef } from 'react';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getColor(score) {
  if (score >= 80) return '#10b981'; // emerald
  if (score >= 60) return '#f59e0b'; // amber
  return '#ef4444'; // red
}

function getLabel(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Weak';
}

export default function ATSScoreGauge({ score = 0, size = 140, label = 'ATS Score' }) {
  const circleRef = useRef(null);
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const offset = CIRCUMFERENCE - (clamped / 100) * CIRCUMFERENCE;
  const color = getColor(clamped);

  useEffect(() => {
    if (!circleRef.current) return;
    circleRef.current.style.transition = 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)';
    circleRef.current.style.strokeDashoffset = offset;
  }, [offset]);

  return (
    <div className="ats-gauge-wrapper" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 120 120" style={{ transform: 'rotate(-90deg)' }}>
        {/* Track */}
        <circle
          cx="60" cy="60" r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="8"
        />
        {/* Progress */}
        <circle
          ref={circleRef}
          cx="60" cy="60" r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
          style={{ filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
      </svg>
      <div className="ats-gauge-center">
        <span className="ats-gauge-score" style={{ color }}>{clamped}</span>
        <span className="ats-gauge-label">{getLabel(clamped)}</span>
      </div>
      <div className="ats-gauge-title">{label}</div>
    </div>
  );
}
