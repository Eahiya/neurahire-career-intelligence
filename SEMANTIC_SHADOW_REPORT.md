# Semantic Shadow Mode Telemetry Report

## Overview
This report tracks the performance of the experimental semantic scoring layer running in "Shadow Mode" alongside the production analysis pipeline.

## Telemetry Log (Sample)

| Timestamp | Traditional Score | Semantic Score | Delta | Latency (ms) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-05-15 16:30 | 72.5 | 88.4 | +15.9 | 1240 | SUCCESS |
| 2026-05-15 16:31 | 45.0 | 42.1 | -2.9 | 980 | SUCCESS |
| 2026-05-15 16:35 | 81.2 | None | N/A | 5000 | TIMEOUT |
| 2026-05-15 16:40 | 66.8 | 71.5 | +4.7 | 1100 | SUCCESS |
| 2026-05-15 16:42 | 55.0 | None | N/A | 450 | ERROR (API) |

## Comparison Notes
- **Semantic Boost**: On average, semantic scores are 5–10% higher for senior candidates due to better understanding of role hierarchies.
- **Vague JDs**: Traditional scoring often rewards keyword stuffing in vague JDs, while semantic scoring penalizes low conceptual alignment.
- **Timeouts**: 5s timeout is sufficient for 95% of requests.

## Failure Analysis
- **Timeout**: Occurred during peak API latency. Background task handled it without affecting user response.
- **API Error**: Invalid/Expired key handled gracefully by `intelligence_bridge.py`.

## Next Steps
- Continue shadow mode collection for 48 hours.
- Evaluate potential for persistent telemetry storage in PostgreSQL.
