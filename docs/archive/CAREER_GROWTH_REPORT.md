# Career Growth Engine Report

## 1. Engine Logic & Design
The `CareerGrowthEngine` acts as an intelligent career coach designed to shift the NeuraHire platform from historical metrics (reporting what *has happened*) to forward-looking actions (advising *what to do next*). It is driven by three components:

### A. Next Best Actions
- **Input**: Aggregated skill gaps from recent Smart Match analyses.
- **Rules**:
  - The system selects the top 3 highest-frequency skill gaps identified for the user's target roles.
  - Generates a "Master [Skill]" card containing role-relevant context with **High** impact.
  - If fewer than 3 gaps are present, it falls back to a **Medium** impact project-building milestone.
  - If no data exists, it defaults to a **Low** impact generic networking/portfolio baseline (e.g., Update LinkedIn).

### B. Readiness Projection
- **Input**: Current unified career readiness score.
- **Projection Model**:
  - Assumes a deterministic growth multiplier of `+4%` readiness improvement per "Next Best Action" implemented successfully.
  - Caps the projected readiness at `100%`.
- **Confidence Matrix**:
  - **High**: Calculated over 2 or more historical analyses (reliable baseline).
  - **Medium**: Single analysis.
  - **Low**: Generic fallback (0 analyses).

### C. Career Momentum
- **Input**: Smart Match and ATS history timeline.
- **Trend Detection**:
  - Evaluates scores across the 3 most recent analyses.
  - **Improving**: Latest score > oldest score (positive delta).
  - **Declining**: Latest score < oldest score (negative delta).
  - **Stagnant**: Latest score == oldest score (zero delta).
  - **Initiated**: Baseline initialized with exactly 1 analysis.

---

## 2. Assumptions
- **Linearly Additive Growth**: The engine assumes that mastering a major skill gap yields a linear benefit (`+4%` score improvement). In reality, some foundational skills (e.g., Python for ML Engineers) have a compounding/exponential impact.
- **Consistency of Target Roles**: The engine assumes the user's career focus remains relatively stable. If they switch target roles completely between uploads, momentum deltas may reflect change-of-direction rather than progress.
- **Telemetry Richness**: We assume the existence of cached semantic vectors inside `IntelligenceMetadata` to calculate high-quality Smart Match histories.

---

## 3. Current Limitations
1. **Manual Implementation Verification**: Currently, the platform cannot verify if a user has actually "completed" a task. The readiness projection remains a simulated future potential.
2. **Context-Free Recommendation Bounds**: Action items are statically populated text strings. True semantic recommendations would involve queries to generative models for personalized learning pathways.
3. **No External Integration**: The recommendations do not link directly to course providers (e.g., Coursera, Udemy) or local git repositories.
