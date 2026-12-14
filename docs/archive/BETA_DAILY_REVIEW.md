# NeuraHire Closed Beta Daily Review Runbook
**Document Version:** 1.0.0  
**Phase:** 5 (Daily Operations & Quality Control)  
**Execution Time:** Every Day at 20:00 UTC during the Beta Window  

---

## 📅 Daily Review Operational Cycle
To maintain the startup founder "war-room" execution speed, we hold a **Daily Review Session** to inspect telemetry, triage classifier results, and review system logs. The goal is to identify and patch system errors before users log back in the next morning.

```
[Gather Log Analytics] ➔ [Populate Daily Review Template] ➔ [Triage High/Critical Signals] ➔ [Deploy Sandbox Adjustments]
```

---

## 📈 Metric Definitions & Benchmarks

### 1. New Users & User Acquisition
*   **Definition:** Count of new `User` rows registered within the last 24-hour window.
*   **Target:** 1–3 new users per day during onboarding phases.

### 2. Daily Active Users (DAU)
*   **Definition:** A user is considered **Active** if they perform at least one of the following operations in the last 24 hours:
    *   Uploads a new resume (`/api/analyze_v2`).
    *   Creates/modifies a career goal (`/api/profile/goals`).
    *   Transitions an opportunity track status (`/api/opportunities/status`).
    *   Completes a weekly mission checklist item.

### 3. Pipeline Error Count & SRE Alerts
*   **Definition:** Total number of unhandled exceptions or SRE-calibrated `Critical` alerts logged.
*   **SRE Thresholds & Emergency Actions:**
    *   *Warning Threshold:* Error rate > 2% of total uploads OR Latency P95 > 3500ms. *Action:* Check sidecar connection pooling recycle times.
    *   *Emergency/Critical Threshold:* Error rate > 5% OR Latency P95 > 5000ms OR database connection exhaustion. *Action:* Halt invite-ons, invoke SQLite fallback pre-ping backups, check thread-safe monitors.

---

## 📝 Daily Review Sheet Template
*Copy the template below to generate a new entry inside `/backups/daily_reviews/` for each day.*

```markdown
# NeuraHire Closed Beta Daily Review: [YYYY-MM-DD]
**Reviewer:** [Founder Name]  
**Day of Beta:** Day [X] / 15  

### 📊 1. Core Staging Metrics
*   **Total Registered Users:** [Count] / 20
*   **New Users Registered (24h):** [Count]
*   **Daily Active Users (DAU):** [Count] (Goal: > 10 active)
*   **Cohort Active Breakdown:**
    *   Students & Interns: [Count]
    *   Fresh Graduates: [Count]
    *   Career Switchers: [Count]
    *   Backend Engineers: [Count]
    *   Data Candidates: [Count]
    *   Mixed Profiles: [Count]

### ⚡ 2. SRE Pipeline Telemetry
*   **Total Uploads Attempted:** [Count]
*   **Successful Analyses Completed:** [Count]
*   **Failed Uploads / Parser Exceptions:** [Count] (Error rate: [X]%)
*   **Average E2E Latency (P50 / P95):** [X] ms / [Y] ms
*   **Database Pool Pre-Ping Status:** [Active / Degraded]
*   **Active JWT Refresh Cycles:** [Count] retries

### 🏷️ 3. Feedback Classifier Analytics
*   **Total Feedback Received (24h):** [Count]
*   **Categorization Mix:**
    *   UI Confusion: [Count]
    *   Role Mismatch: [Count]
    *   Resume Parsing Issue: [Count]
    *   Performance Complaint: [Count]
    *   Missing Features: [Count]
    *   Advice Disagreement: [Count]

### 🚨 4. Critical Alerts & Active Triages
*   *List any critical logs or severe parsing outliers (e.g. multi-column scrambles) and who is assigned to tune them.*
1.  **[Triage ID-001]:** [Description] - Assigned to [Name] - Status: [Open/In-Progress/Resolved]

### 🗣️ 5. Top User Complaints (Friction Points)
*   *Summarize the top three complaints from classifier category logs.*
1.  `[Friction Spot]` - "[Direct quote from tester feedback]"
2.  `[Friction Spot]` - "[Direct quote from tester feedback]"

### 🏆 6. Top Praised Features (Momentum Wins)
*   *List what users loved—indicating where our true product market fit lies.*
1.  `[Winner]` - "[Quote]" (e.g., "The Goals timeline check feels so satisfying to watch progress!")
2.  `[Winner]` - "[Quote]"

### ⚙️ 7. Operational Actions Completed
*   *What sandbox/heuristic updates did we deploy (without breaking schema locks)?*
*   [ ] Tuned experience years extraction regex parameters to handle "Internship" prefix.
*   [ ] Added an helper tool-tip on the Opportunities compatibility card.
```

---

## 📈 Aggregation Scripts
To automate this, our `/backend/tasks/daily_review_aggregator.py` task script reads structured system logs every night. It isolates `event_type="usage_analytics"`, compiles total counts, formats them into the markdown template above, and saves the file directly into our backups. This gives the founders a complete, chronological audit trail of our launch execution metrics.
