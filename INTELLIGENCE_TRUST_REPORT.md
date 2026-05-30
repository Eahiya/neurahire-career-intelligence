# Intelligence Trust Report: Semantic Audit

## 1. Identified Risks

### Hallucination Risk
- **Risk**: The LLM might infer skills not present in the resume based on the predicted role (e.g., assuming a "Backend Engineer" knows "SQL" even if not listed).
- **Mitigation**: Implement a "Justification" check—every extracted strength must be linked back to a specific sentence or section in the original text.

### Missing Skill Risk
- **Risk**: Semantic extraction might skip niche keywords in favor of broad concepts (e.g., detecting "Cloud" but missing "Terraform").
- **Mitigation**: Combine the traditional keyword extractor's results with the semantic extractor's results to ensure granular accuracy.

### Semantic Ambiguity
- **Risk**: "Lead" can mean "Team Lead" or "Lead Generation" (Sales). Embeddings without enough context can conflate these.
- **Mitigation**: Use the "Experience" chunk around the keyword to refine the embedding context.

## 2. Confidence Assessment

| Data Quality | Confidence Score | Reliability |
| :--- | :--- | :--- |
| < 500 chars | Low | Unreliable; prone to hallucination. |
| 500 - 2000 chars | Medium | Good for skill matching; poor for trajectory. |
| > 2000 chars | High | High reliability for both skills and career level. |

## 3. Trust Score: 85%
The system is trustworthy for **conceptual ranking**, but requires manual verification for **specific skill certification**.
