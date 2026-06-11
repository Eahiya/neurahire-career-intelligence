# Recruiter Intelligence Layer Report

## Implementation
Developed the `RecruiterHeatmapOverlay.jsx` — an industry differentiator for NeuraHire.

## Simulated Eye-Tracking
When toggled, the engine casts a `multiply` blend-mode overlay directly onto the Live PDF Preview, simulating how an actual recruiter's gaze sweeps a document in the critical "6-second window":
1. **Primary Hotspot (Red)**: Concentrated heavily on the top-third (Name, Target Role, and Summary).
2. **Secondary Scan (Orange)**: Glancing across recent titles and company names.
3. **Scan Fatigue (Blue/Cold)**: Highlighting areas past page 1 or deep within older bullet points where attention drops by 80%.

This feature trains the user visually to push their most critical KPIs and metrics directly into the red zones, rather than relying on purely text-based advice.
