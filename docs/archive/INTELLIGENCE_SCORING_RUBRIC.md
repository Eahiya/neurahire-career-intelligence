# Intelligence Scoring Rubric

## Scoring Framework (0–10)

### 1. Skill Extraction Accuracy
- **9–10**: All technical and soft skills correctly identified and categorized.
- **7–8**: Minor omissions or 1–2 miscategorizations.
- **5–6**: Missed critical core skills or significant categorization errors.
- **0–4**: Fails to extract meaningful skill data.

### 2. Role Prediction Relevance
- **9–10**: Predictions are logically sound and aligned with candidate's seniority.
- **7–8**: Good suggestions but may include 1 outlier.
- **5–6**: Generic or slightly mismatched seniority (e.g., Staff Role for Junior).
- **0–4**: Completely irrelevant role suggestions.

### 3. Semantic Matching Quality
- **9–10**: Score accurately reflects context, not just keyword overlap.
- **7–8**: Strong alignment but may over-value specific niche terms.
- **5–6**: Struggles with multi-disciplinary resumes or highly technical JDs.
- **0–4**: Inconsistent scoring; random variation.

### 4. Career Profile Usefulness
- **9–10**: "Strengths" and "Gaps" are actionable; "Career Level" is accurate.
- **7–8**: Useful insights but "Growth Score" feels arbitrary.
- **5–6**: Basic summary; adds little value beyond raw extraction.
- **0–4**: Hallucinated or non-sensical insights.

### 5. Reliability & Format
- **9–10**: 100% valid JSON; handles edge cases gracefully.
- **7–8**: Rare JSON parsing errors (< 2%).
- **5–6**: Frequent formatting issues.
- **0–4**: Unstable; fails to return valid structures.
