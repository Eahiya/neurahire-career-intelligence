# Smart Match: User-Facing Explanation Design

## Goal
To provide a transparent, easy-to-understand breakdown of the "Smart Match" score, moving away from "Black Box" AI.

## Output Schema (Conceptual)

### 1. Smart Match Score
- **Value**: 0–100
- **Label**: "Conceptual Fit" or "Smart Match"

### 2. Reasoning: "What we found"
- **Strong Semantic Matches**: High-level concepts detected even if keywords differ (e.g., "Led distributed teams" matches "Management experience").
- **Core Skill Alignment**: Exact and near-matches for the technical stack.

### 3. Missing: "Where you can improve"
- **Skill Gaps**: Direct required skills not found in text.
- **Conceptual Gaps**: Missing domain experience (e.g., "No mention of Scalability for a Senior role").

### 4. Role Fit
- **Prediction**: "Based on your career trajectory, you are a strong candidate for **Backend Engineer**."
- **Seniority**: "Your experience level aligns with **Senior** expectations."

### 5. Confidence Indicator
- **Status**: Low / Medium / High
- **Reason**: "High: Rich data found" or "Low: Short resume text."

## Sample Output Representation
```json
{
  "smart_match": 87,
  "reasoning": {
    "strengths": ["Advanced API Design", "Database Optimization", "Team Leadership"],
    "gaps": ["Containerization (Docker)", "Cloud Infrastructure (AWS)"],
    "role_fit": "Senior Backend Engineer",
    "confidence": "High"
  }
}

## Confidence Scoring Criteria

### High Confidence
- **Resume Length**: > 2500 characters.
- **Data Richness**: Detailed experience and education sections detected.
- **Semantic Clarity**: Minimal ambiguity between resume and JD.

### Medium Confidence
- **Resume Length**: 1000 - 2500 characters.
- **Data Richness**: Standard bullet points; minor sections missing (e.g., Projects).
- **Semantic Clarity**: Some overlap, but role trajectory is slightly divergent.

### Low Confidence
- **Resume Length**: < 1000 characters.
- **Data Richness**: Minimal info; "thin" profile.
- **Semantic Clarity**: High ambiguity; possible career pivot.
- **Action**: UI should display a "Partial Analysis" badge.
```
