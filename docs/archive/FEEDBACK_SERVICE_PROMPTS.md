# NeuraHire Closed Beta Feedback Service Prompts
**Document Version:** 1.0.0  
**Phase:** 3 (Feedback Orchestration)  
**API Endpoint:** `POST /api/feedback`  

---

## 🎨 Conversational Feedback Architecture
To get deep, actionable, real-user signals without overwhelming our 15–20 beta testers, we have designed a **context-aware modal pipeline**. Rather than showing a single massive feedback form, the system triggers short micro-prompts dynamically based on actual user actions.

```
[Analysis Complete] ➔ Prompt A (1-5 Stars) 
                        ├── Stars <= 3 ➔ Prompt B (Inaccuracies)
                        └── Stars >= 4 ➔ Prompt C (Expected Features)
```

---

## 📋 Prompt A: Score Utility Check (Quantitative)
*   **Trigger:** Displayed as a slide-out drawer on the **Dashboard** or **Career Profile** page exactly 60 seconds after a user completes a new resume analysis, or when they click "Provide Feedback" on their Smart Match preview card.
*   **UI Elements:** A modern, glassmorphic card with a 1–5 star rating interface, interactive hover states, and smooth transitions.
*   **Target Core Metric:** Quantified Net Utility Score.

### Prompt text
> **"How useful was this analysis?"**  
> *"We've calibrated our scoring engine to match real-world recruiter insights. Please rate the overall helpfulness of your resume analysis."*  
> `[ ★☆☆☆☆ (1) ]` `[ ★★☆☆☆ (2) ]` `[ ★★★☆☆ (3) ]` `[ ★★★★☆ (4) ]` `[ ★★★★★ (5) ]`

### FastAPI Payload Mapping (`POST /api/feedback`)
```json
{
  "category": "usability",
  "message": "User rated analysis utility: 4 stars out of 5.",
  "severity": "low",
  "page": "Dashboard",
  "bug_metadata": {
    "prompt_id": "PROMPT_A_UTILITY",
    "rating_value": 4,
    "analysis_id": 142,
    "context": {
      "ats_score": 72.0,
      "similarity_score": 81.5,
      "confidence_level": "High"
    }
  }
}
```

---

## 📋 Prompt B: Inaccuracy Diagnostic (Qualitative Friction)
*   **Trigger:** Auto-triggered immediately if a user submits a rating of **3 stars or lower** in Prompt A, OR if they click "Report Discrepancy" inside the Strengths, Gaps, or Experience timeline interfaces.
*   **UI Elements:** Expandable multi-choice checkboxes + a text-area input field.
*   **Target Core Metric:** AI scoring/parsing error indicators.

### Prompt text
> **"What felt inaccurate?"**  
> *"Help us train our heuristics. Which of these elements missed the mark? (Check all that apply)"*  
> - `[ ]` **Tenure Estimation** *(e.g. got my years of experience wrong)*  
> - `[ ]` **Skill Extraction** *(e.g. missed core skills or added soft buzzwords)*  
> - `[ ]` **Recommended Roles** *(e.g. predicted developer instead of manager)*  
> - `[ ]` **Career Switch Context** *(e.g. did not factor in my career transition)*  
>
> **Tell us more (Optional):**  
> `[ Write your thoughts here... (e.g. 'It missed my Go coding experience completely.') ]`

### FastAPI Payload Mapping (`POST /api/feedback`)
```json
{
  "category": "bug",
  "message": "Discrepancy reported: Tenure Estimation, Skill Extraction. User Note: 'It missed my 2 years of Go coding experience completely.'",
  "severity": "medium",
  "page": "CareerProfile",
  "bug_metadata": {
    "prompt_id": "PROMPT_B_INACCURACY",
    "associated_rating": 2,
    "selected_discrepancies": ["tenure_estimation", "skill_extraction"],
    "analysis_id": 142,
    "user_notes_length": 52
  }
}
```

---

## 📋 Prompt C: Feature Expectation Survey (Future Planning)
*   **Trigger:** Fired immediately if a user submits **4 or 5 stars** in Prompt A, OR if they click on locked interface placeholders (e.g. trying to copy outreach templates or clicking the monetization tiers).
*   **UI Elements:** Multi-choice radio buttons + a text-area input field.
*   **Target Core Metric:** Product roadmap priority vectors.

### Prompt text
> **"What feature did you expect?"**  
> *"Awesome to hear we're on the right track! What feature would make NeuraHire an indispensable tool for your career journey?"*  
> - `[ ]` **Outreach Assistance** *(e.g., auto-generated networking cold emails)*  
> - `[ ]` **Historical Resume Deltas** *(e.g., visual diffs between resume versions)*  
> - `[ ]` **Direct Job Sourcing** *(e.g., live linking to active LinkedIn/Indeed jobs)*  
> - `[ ]` **Gamified Consistency Badges** *(e.g., streak rewards for goals progress)*  
>
> **Tell us more (Optional):**  
> `[ Write your thoughts here... (e.g. 'I'd love to see direct links to matching jobs on LinkedIn!') ]`

### FastAPI Payload Mapping (`POST /api/feedback`)
```json
{
  "category": "feature_request",
  "message": "Expected feature prioritized: Direct Job Sourcing. User Note: 'I'd love to see direct links to matching jobs on LinkedIn!'",
  "severity": "low",
  "page": "Opportunities",
  "bug_metadata": {
    "prompt_id": "PROMPT_C_EXPECTATION",
    "associated_rating": 5,
    "selected_priorities": ["direct_job_sourcing"],
    "analysis_id": 142,
    "user_notes_length": 55
  }
}
```

---

## 📐 Wireframe & UI Interaction Flow
Below is the modern CSS-glassmorphism layout design mapping how these cards overlay the dashboard without breaking page flows.

```
+-------------------------------------------------------------+
|  NeuraHire Dashboard                                    [X] |
+-------------------------------------------------------------+
|                                                             |
|   [ Smart Score: 78.5 ]          [ Compatibility: High ]    |
|                                                             |
|   +-----------------------------------------------------+   |
|   |  💬 Help Us Build NeuraHire!                    (X) |   |
|   |  How useful was this analysis?                      |   |
|   |                                                     |   |
|   |  [★] [★] [★] [★] [☆]  (4/5 Stars)                   |   |
|   |                                                     |   |
|   |  What felt inaccurate? (Optional)                   |   |
|   |  [ ] Skills  [x] Experience  [ ] Predicted Roles    |   |
|   |                                                     |   |
|   |  [ Submit Feedback ]                                |   |
|   +-----------------------------------------------------+   |
|                                                             |
+-------------------------------------------------------------+
```

---

## 📈 Closed Beta Analytics Loop
All incoming submissions hit `/api/feedback`. The backend `submit_beta_feedback` service performs the following operations:
1.  **PII Sanitization:** Recursively scrubs raw emails, tokens, and bearer credentials out of the messages using high-performance regex maps.
2.  **Severity Auto-Escalation:** If the message contains keywords like `"crash"`, `"error"`, `"500"`, or `"broken"`, the severity is automatically promoted to `critical` or `high` regardless of the client-submitted rating.
3.  **Database Commit:** Inserts records directly into SQLite/PostgreSQL `beta_feedback` table for instant admin audit retrieval.
