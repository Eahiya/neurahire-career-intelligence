# Internal Intelligence Beta Report

## Overview
This report summarizes the status of the internal-only "Smart Match" preview APIs. These APIs are designed for admin testing and internal validation before public exposure.

## API Specification
- **Endpoint**: `GET /api/internal/intelligence/smart-match-preview/{analysis_id}`
- **Access**: Requires JWT Authentication.
- **Rules**: Enforces ownership (users can only view their own records) and adheres to Day 13 explainability design.

## Sample Response (Success)
```json
{
  "status": "success",
  "analysis_id": 123,
  "smart_match_score": 88.5,
  "confidence": "High",
  "insights": {
    "strengths": ["FastAPI", "AsyncIO", "System Design"],
    "missing_skills": ["Kubernetes"],
    "role_fit": "Senior Backend Engineer",
    "reasoning": "Deep conceptual alignment between resume and job description."
  }
}
```

## Sample Response (Processing)
```json
{
  "status": "processing",
  "message": "Intelligence telemetry is still being generated or is unavailable for this record."
}
```

## Known Limitations
1. **Mock Reasoning**: Reasoning strings are currently templated; true LLM-generated reasoning requires further prompt refinement.
2. **Confidence Heuristic**: Confidence is currently estimated via latency; it should eventually incorporate document length and LLM self-reporting.
3. **No Batching**: The endpoint is designed for single-lookup; high-volume admin dashboards will require a separate batch metrics endpoint.

## Recommendation
Proceed to **Internal Dogfooding**. Enable this endpoint for the internal development team to verify accuracy across the 10 defined experimental test cases.
