# NeuraHire Closed Beta User Program
**Document Version:** 1.0.0  
**Phase:** 1 (Launch Prep)  
**Target Window:** May 19, 2026 – June 2, 2026  
**Audience Size:** 15–20 Highly Filtered Sandbox Users  

---

## 🚀 Founder's Vision: The First Cohort
As we transition NeuraHire from an isolated engineering sandbox to a living, breathing Career Intelligence Platform, our success hinges entirely on **real-world human validation**. We are not launching to the masses; we are inviting a curated selection of 15–20 individuals who represent our exact target demographics. 

Our mission is to observe their raw, unfiltered interactions, trace their friction points, and gather the telemetry required to refine our heuristics, layout sorting, and career tracking engines before we scale. 

---

## 🎯 Cohort Segmentation Strategy
To stress-test our multi-domain role matching, experience-estimation models, and onboarding engines, we have mapped out six specialized cohorts. Each cohort targets specific stress points in the AI parser.

```mermaid
graph TD
    A[Closed Beta Cohort: 15-20 Users] --> B[Students & Interns: 3 Users]
    A --> C[Fresh Graduates: 3 Users]
    A --> D[Career Switchers: 3 Users]
    A --> E[Backend Engineers: 3 Users]
    A --> F[Data Candidates: 3 Users]
    A --> G[Mixed / Hybrid Profiles: 3 Users]
```

### 1. The Student & Intern Cohort (Target: 3 Users)
*   **Demographic Profile:** Active college students or recent bootcamp participants seeking summer internships or part-time roles.
*   **AI Stress Targets:** Thin professional experience, multiple unpaid projects, high density of academic coursework, and lack of timeline dates.
*   **Telemetry Watch:** Do they trigger low-confidence layout warnings due to missing work headers? Does the system successfully identify and prioritize project-based technical signals?

### 2. The Fresh Graduate Cohort (Target: 3 Users)
*   **Demographic Profile:** University graduates (undergrad or grad) within the last 6 months seeking full-time entry-level developer or analyst positions.
*   **AI Stress Targets:** Lean resumes, brief internship details, diverse soft skills, and highly variable formatting (one-column templates from university career services).
*   **Telemetry Watch:** Does the experience-estimation engine correctly assess their tenure as < 1 year? Do the custom baseline floors prevent score flattening at the low end?

### 3. The Career Switcher Cohort (Target: 3 Users)
*   **Demographic Profile:** Experienced professionals transitioning from non-technical fields (e.g., culinary, hospitality, traditional finance, marketing) into software engineering or product roles.
*   **AI Stress Targets:** Extreme semantic contradictions, multi-decade timelines in unrelated fields, and heavy cross-domain transferrable skills.
*   **Telemetry Watch:** Does the scoring engine correctly apply switcher score caps and prevent unrelated tenure (e.g., 10 years as a head chef) from inflating technical backend experience estimation? Do transferrable skills (e.g., project management in marketing) map correctly to product manager tracks?

### 4. The Backend Engineer Cohort (Target: 3 Users)
*   **Demographic Profile:** Mid-to-senior backend specialists focused on database performance, API designs, cloud infrastructures, and distributed systems.
*   **AI Stress Targets:** Extreme density of technical terms (FastAPI, Redis, PostgreSQL, gRPC, Docker, Kubernetes, AWS) and deep architectural project descriptions.
*   **Telemetry Watch:** Does the primary early-termination heuristics parser accurately bypass non-matching roles without lag? Does the O(1) set-membership skills engine accurately extract specialized systems terms?

### 5. The Data Candidates Cohort (Target: 3 Users)
*   **Demographic Profile:** Data analysts, business intelligence specialists, and ML/AI research candidates.
*   **AI Stress Targets:** Hybrid tech portfolios containing statistics libraries (Pandas, NumPy, Scikit-learn, TensorFlow), visualization tools (Tableau, PowerBI), and SQL analytics.
*   **Telemetry Watch:** Does our domain lookup accurately separate traditional Data Analytics tracks from advanced ML/Research pipelines? Are domain-specific keywords prioritized over generic generic suffixes?

### 6. The Mixed/Hybrid Profiles Cohort (Target: 3 Users)
*   **Demographic Profile:** Creative developers (UI/UX + React), technical product managers, and cloud-security architects.
*   **AI Stress Targets:** Multi-column layout grids, complex visual aesthetics, and extremely diverse, overlapping skill groups.
*   **Telemetry Watch:** Does the coordinate-aware two-column parser successfully projection-profile the column split boundaries without interleaving text blocks? Do secondary signal pathways (e.g., UI/UX + React) get boosted, or do they get flattened by generic algorithms?

---

## 🛠️ Recruitment Pipeline & Onboarding Flow
To keep operational noise to a minimum, we are using an invite-only **direct recruitment loop** managed by the founding team.

```
[Target Identification] ➔ [Founder Personal Invite] ➔ [Onboarding Interview & Setup] ➔ [Guided Sandbox Run]
```

### Phase A: Sourcing (Days 1–3)
*   Leverage immediate alumni networks, localized tech bootcamps, and founder-inbox referrals.
*   Screen candidates through a brief Google Form to categorize them into the defined cohorts.

### Phase B: White-Glove Onboarding (Days 4–5)
*   Deliver a personal welcome email containing the staging platform URL, access credentials, and the **Closed Beta Instructions Guide**.
*   Walk each participant through a 15-minute 1-on-1 Zoom onboarding. Ensure they understand that the platform is in a locked-down, feature-frozen sandbox state where we seek validation on *data precision* and *workflow friction*, not new features.

---

## 📋 The Beta Agreement & Ground Rules
To maintain the integrity of the closed beta, all participants must sign a lightweight **Closed Beta Participant Agreement** before receiving access credentials.

1.  **Strict Confidentiality:** No public screenshots, tweets, or sharing of AI analysis outputs outside the dedicated private Slack/Discord channel.
2.  **Mock Data Allowed:** If candidates feel uncomfortable uploading their actual CVs, they are provided with five realistic mock resume templates that they can tweak to represent their background.
3.  **Active Engagement Commitment:** Participants must agree to upload at least **two iterations** of their resume, save at least **two compatibility matches** in the Opportunity Tracker, and complete at least **three micro-feedback prompts** during the 2-week testing window.

---

## 📈 Success Metrics & Operational Goals

| Cohort | Primary Validation Metric | Target Benchmark | Failure / Intervention Threshold |
| :--- | :--- | :---: | :---: |
| **Students / Interns** | Project Signal Extraction | 90% Accuracy | System scores them as `0` or misses Core languages |
| **Fresh Graduates** | Experience tenure estimation | <= 0.5 Yrs MAE | Tenure estimated > 2.0 Yrs due to internships |
| **Career Switchers** | Role drift prevention | 100% Clamping | Non-technical experience dominates predicted roles |
| **Backend Engineers** | Skill extraction F1-score | > 85.0% F1 | Processing delay > 2500ms or missed specialized tech |
| **Data Candidates** | Pipeline distinction accuracy | 85.0% Accuracy | ML roles misclassified as generic analysts |
| **Mixed Profiles** | Column layout projection | 90% Clean sorting | Scrambled column boundaries or zero section headers |

---

## 📅 Milestones & Timeline
*   **May 19 (Day 1):** Launch prep completed. Internal telemetry pipelines finalized.
*   **May 21 (Day 3):** Cohort sourcing closed. 18 users locked in.
*   **May 22–23 (Days 4-5):** Active onboarding sessions. Credentials sent out.
*   **May 24 (Day 6):** Closed Beta Officially Live. First daily telemetry audit.
*   **May 28 (Day 10):** Mid-point check-ins. Direct user outreach to low-frequency users.
*   **June 2 (Day 15):** Closed Beta Closed. feedback data aggregated. Final Launch Readiness report generated.
