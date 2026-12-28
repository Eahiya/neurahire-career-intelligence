# NeuraHire Internal Telemetry Collection Strategy
**Document Version:** 1.0.0  
**Phase:** 2 (Telemetry Infrastructure)  
**Strategy Type:** Zero-PII High-Fidelity Product Analytics  

---

## 📊 Telemetry Core Pillars
To operate effectively in a **feature freeze** and **schema-lock** environment, our telemetry strategy does not rely on heavy third-party tracking libraries or database alterations. Instead, we route all telemetry events through our standardized, pre-existing **Structured JSON Logger** (`logger_service.py`) and lightweight stateless client-side tracking hooks.

Our telemetry gathers operational and usability intelligence on three primary axes:
1.  **Pipeline Reliability:** Tracking failed uploads, analysis failures, and processing lag.
2.  **Product Friction & Dropoffs:** Capturing exact points where users stall or exit.
3.  **Engagement Vectors:** Quantifying which features drive value (e.g. goals, tracking) vs. which are ignored.

---

## 🛠️ Telemetry Tracking Schema
Every analytics event is logged at `logging.INFO` as a single, machine-readable structured JSON block with the attribute `event_type="usage_analytics"`. This allows our daily review script to aggregate and parser logs instantly without query overhead.

### Base Log Envelope
```json
{
  "timestamp": "2026-05-19T10:55:00.123Z",
  "event_type": "usage_analytics",
  "session_id": "sess_8f3d1b9a_7c6e",
  "user_id": 42,
  "cohort": "Career Switchers",
  "action": "ACTION_NAME",
  "page": "PAGE_NAME",
  "duration_ms": 1420,
  "metadata": {}
}
```

---

## 🎯 Tracked Events Specification

```mermaid
sequenceDiagram
    participant Client as Frontend (Vite App)
    participant Server as Backend (FastAPI)
    participant Logs as Structured JSON Logs
    
    Client->>Server: HTTP POST /api/analyze_v2 (Resume Upload)
    Server-->>Logs: Log "upload_completed" & "analysis_completed"
    Client->>Server: HTTP POST /api/opportunities/save (Save Opportunity)
    Server-->>Logs: Log "opportunity_saved"
    Client->>Server: HTTP POST /api/feedback (Submit Rating/Bug)
    Server-->>Logs: Log "feedback_submitted"
```

### 1. Resume Upload & Analysis Funnel
*   **Events Tracked:**
    *   `upload_started`: Triggered the moment the file drag-and-drop or select occurs.
    *   `upload_completed`: File successfully parsed by PyMuPDF and schema-mapped.
    *   `upload_failed`: Core parsing failure (e.g. scanned image, corrupted PDF, password protection).
    *   `analysis_completed`: Calibrated scores, role predicted, and semantic shadow matching finished.
*   **Target Metrics:** Upload-to-Analysis Conversion Rate.
*   **Sample Telemetry payload:**
    ```json
    {
      "action": "resume_analysis_funnel",
      "page": "Dashboard",
      "metadata": {
        "status": "success",
        "file_size_bytes": 104857,
        "is_two_column": true,
        "layout_score": 78.5,
        "total_pipeline_ms": 1783,
        "confidence_level": "High"
      }
    }
    ```

### 2. Session Durations & Dropoff Analysis
*   **Events Tracked:**
    *   `session_started`: User hits the dashboard (captures `first_login` vs. returning).
    *   `session_ping`: Heartbeat fired every 30 seconds to track active session length without cookie bloat.
    *   `session_dropoff`: Emitted on page exit or tab close.
*   **Dropoff Points Monitored:**
    1.  *Stage 1:* User registers ➔ Leaves before uploading a resume.
    2.  *Stage 2:* User uploads ➔ Receives analysis ➔ Leaves before saving any career goals.
    3.  *Stage 3:* User creates career goals ➔ Fails to check recommended opportunities or weekly micro-missions.

### 3. Core Feature Utilization (Most vs. Least Used)
We monitor interactive feature clicks to identify dead interfaces and high-value workflows.

*   **Most Used Feature Predictors (Targeting High Value):**
    *   `opportunity_saved`: Saved an AI-recommended job compatibility match to the Application Tracker.
    *   `career_goal_created`: Configured a target role, score threshold, and timeline deadline.
    *   `weekly_mission_toggled`: Toggled or completed a micro-learning checklist item.
*   **Least Used Feature Predictors (Targeting Clutter):**
    *   `communication_draft_copied`: Copied a generated networking outreach template.
    *   `streak_widget_viewed`: Clicked on the gamified consistency streak widget.
    *   `resume_evolution_compared`: Triggered a historical version-to-version delta analysis.
*   **Sample payload:**
    ```json
    {
      "action": "opportunity_saved",
      "page": "Opportunities",
      "metadata": {
        "opportunity_id": "opp_9912",
        "match_score": 84,
        "role_category": "Backend Engineer",
        "missing_skills_count": 2
      }
    }
    ```

### 4. Opportunities Saved & Career Profile Usage
We track when a user actively engages in career progression to measure the platform's value as an **active career coach** rather than a static resume parser.
*   `career_profile_viewed`: User spends time inspecting their career readiness projection and next best actions.
*   `opportunity_stage_transitioned`: User moves a saved job from `Saved` ➔ `Applied` ➔ `Interview` ➔ `Offer`.
*   *Key Indicator:* **Opportunity Saves.** If a user saves matches, they are actively treating NeuraHire as a bridge to real-world job hunts.

### 5. Feedback Loop Frequency
*   `feedback_prompt_viewed`: Feedback overlay rendered.
*   `feedback_submitted`: Core submission POST to `/api/feedback`.
*   *Key Indicator:* **Feedback Ratio.** Tracks the percentage of active user sessions that emit feedback. High ratios indicate high user investment (or extreme usability distress).

---

## 🛡️ Privacy Guard & PII Scrubbing Rules
To comply with zero-PII security guidelines, the telemetry client and backend router enforce recursive regex scrubbing rules on all analytics data before committing to standard system logs.

1.  **Strict Token & Header Strip:** Remove all `Authorization` headers, session cookies, and JWT tokens.
2.  **No Text Logs:** Never persist parsed resume strings, raw notes contents, or custom search query strings.
3.  **Anonymized Identifiers:** Map all email addresses to truncated, salted SHA-256 hashes inside telemetry fields.

---

## 📈 Aggregation & Review Loop
All telemetry data is logged to our centralized logging sink. Every night during the closed beta:
1.  A lightweight pipeline script parses `/backend/logs/app.log` filtering for `event_type="usage_analytics"`.
2.  Events are grouped by `cohort` and `user_id`.
3.  A summary report is generated outlining the **Daily Funnel Conversion** (Uploads ➔ Analyses ➔ Saves ➔ Goals) to feed the founders' review loop.
