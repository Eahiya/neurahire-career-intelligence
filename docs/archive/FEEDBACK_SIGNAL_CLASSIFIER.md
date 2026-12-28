# NeuraHire Feedback Signal Classifier
**Document Version:** 1.0.0  
**Phase:** 4 (Feedback Classification & Triage)  
**Triage Goal:** Under 4-Hour Action Loop for Beta Critical Anomalies  

---

## 🛡️ Triage Framework
To ensure that feedback from our 15–20 beta testers is instantly categorized and routed to the correct founder/engineer, we establish a **deterministic classification taxonomy**. 

Every incoming ticket hitting `/api/feedback` is processed by our telemetry parser, matching messages against this classifier guide.

```mermaid
graph TD
    A[Incoming Beta Feedback] --> B{Keyword Match & Metadata Audit}
    B --> C[UI Confusion]
    B --> D[Role Mismatch]
    B --> E[Resume Parsing Issue]
    B --> F[Performance Complaint]
    B --> G[Missing Features]
    B --> H[Recommendation Disagreement]
```

---

## 🏷️ Classification Taxonomy & Playbooks

### 1. UI Confusion
*   **Definition:** The user cannot find a button, does not understand a visual representation, or expresses uncertainty about how to progress (e.g. they don't know how to transition an opportunity status).
*   **Key Indicators & Keywords:** `where do I`, `cannot find`, `how to`, `stuck`, `confused`, `misleading`, `blank screen`, `grayed out`, `navigation`.
*   **Default Severity:** `Low` (unless blocking core uploads, then `Medium`).
*   **Actionable Triage Steps:**
    1.  Founder reviews session recordings / page state.
    2.  If multiple users flag the same confusion, queue a lightweight tooltip or text enhancement to guide them.
    3.  *Note:* No major dashboard redesigns allowed under feature freeze.

### 2. Role Mismatch
*   **Definition:** The AI recommendations predicted a role that deviates completely from the candidate's actual history or career focus (e.g. predicting Chef for a Software Developer candidate).
*   **Key Indicators & Keywords:** `wrong role`, `not developer`, `predicted chef`, `misclassified`, `says I am`, `mismatch`, `incorrect title`, `drift`.
*   **Default Severity:** `Medium` (High if it affects a high-priority technical cohort member).
*   **Actionable Triage Steps:**
    1.  Export the raw anonymized resume text from the database using the associated `analysis_id`.
    2.  Check for *domain prefix leaks* or suffix mismatch (e.g. did it fail to ignore generic terms like "engineer"?).
    3.  Tune the fallback role lookup and test against the 50-resume validation runner in the local playground to confirm calibration.

### 3. Resume Parsing Issue
*   **Definition:** The coordinate-aware parser scrambled text, missed complete section blocks, calculated incorrect years of experience, or failed to ingest layout styles (e.g. multi-column splits).
*   **Key Indicators & Keywords:** `missed experience`, `years wrong`, `experience estimation`, `scrambled`, `missing skills`, `did not read`, `wrong dates`, `layout bad`.
*   **Default Severity:** `High` (Critical if the parser crashed completely with code errors).
*   **Actionable Triage Steps:**
    1.  Retrieve the uploaded PDF. Test it against `test_layout_intelligence.py` projection split-point engine.
    2.  Audit the vertical project boundaries and standalone header regexes.
    3.  If the date leakage prevention gate failed, refine date parsing regex parameters to isolate the `=== SECTION: EXPERIENCE ===` block.

### 4. Performance Complaint
*   **Definition:** The user experiences significant latency, infinite spinners, timeouts, or UI freezes during uploads, analyses, or dashboard loading.
*   **Key Indicators & Keywords:** `slow`, `loading forever`, `spinner`, `lag`, `delay`, `timed out`, `took too long`, `frozen`, `waiting`.
*   **Default Severity:** `Medium` (High if overall FastAPI latency violates SLA boundaries of > 5000ms).
*   **Actionable Triage Steps:**
    1.  Inspect transaction logs in `/backend/logs/app.log` checking the `@track_performance` timing breakdown:
        *   `pdf_extract_ms` | `parsing_ms` | `skill_extract_ms` | `role_predict_ms` | `semantic_ms`
    2.  Verify if the concurrency lock in `AuthContext.jsx` or the request retry queue is causing duplicate REST calls.
    3.  Ensure cache hits on `embedding_cache.py` are optimal.

### 5. Missing Features
*   **Definition:** The user requests features that do not exist or expects actions that are locked down/unimplemented (e.g., direct job applying, resume downloads, custom templates).
*   **Key Indicators & Keywords:** `wish I could`, `can you add`, `expecting to`, `need a button for`, `missing`, `would be great if`, `allow me to`.
*   **Default Severity:** `Low` (Strategic backlog classification).
*   **Actionable Triage Steps:**
    1.  Do **NOT** implement. Feature freeze is strictly active.
    2.  Log the request into the **Strategic Product Backlog** (`MONETIZATION_STRATEGY.md`).
    3.  Respond with a standardized founder thank-you email: *"We've noted this feature request for our upcoming post-beta Pro release roadmap!"*

### 6. Career Recommendation Disagreement
*   **Definition:** The user agrees their resume was parsed correctly, but disagrees with the AI coach's advice, recommended skill gaps, or priority actions.
*   **Key Indicators & Keywords:** `disagree`, `why should I`, `useless advice`, `off-track`, `doesn't make sense`, `bad tips`, `irrelevant skills`.
*   **Default Severity:** `Medium`.
*   **Actionable Triage Steps:**
    1.  Check the `career_goal_service.py` calculation rules.
    2.  Verify if the importance weights (0.40 Experience, 0.25 Projects, etc.) scale correctly when the user has missing optional sections.
    3.  Refine the ranking coefficient or the contextual coach explainability template.

---

## ⏱️ Striage Response Matrix & SLA

| Severity | Key Indicators | Target Triage Time | Founder Intervention SLA | Action Plan |
| :--- | :--- | :---: | :---: | :--- |
| **🚨 Critical** | FastAPI crashes, database locks, PII leak warnings | `< 1 Hour` | Instant SMS/Slack Alert | Roll back immediate hotfixes to SQLite pre-ping baseline. |
| **⚠️ High** | Severe parsing errors, major latency (> 5s), authentication loops | `< 4 Hours` | Under 12-Hour Deploy | Refine regex models or coordinate bounds in sandbox. |
| **🔔 Medium** | Minor role mismatches, advice disagreements, UI spacing hiccups | `< 24 Hours` | Next Daily Review | Add tooltips, update documentation heuristics. |
| **📋 Low** | Missing feature requests, cosmetic CSS bugs, strategic ideas | `< 48 Hours` | Log to Strategic Backlog | Store in Product Roadmap; prioritize for post-launch. |
