# Experimental Intelligence Layer: Known Limitations

## 1. Seniority Estimation
- **Limitation**: `experience_years` is calculated via string heuristics in `candidate_profile_builder.py`.
- **Weakness**: It may miscalculate overlapping roles or fail to parse non-standard date formats (e.g., "Season 2022").
- **Future Improvement**: Use LLM to calculate duration during extraction or use standardized Date objects.

## 2. JSON Extraction Reliability
- **Limitation**: The system relies on `safe_json_parse` to fix LLM formatting inconsistencies.
- **Weakness**: Extremely malformed responses or truncation due to token limits will still result in empty data objects.
- **Future Improvement**: Implement Pydantic-based structured output (e.g., Gemini `response_mime_type: application/json` with a schema).

## 3. Skill Standardization
- **Limitation**: Current prototypes do not use the `SKILL_TAXONOMY_PLAN.md` yet.
- **Weakness**: "Python 3" and "Python" are treated as different skills in gap analysis.
- **Future Improvement**: Integrate the standardization layer planned for Phase 3.

## 4. Semantic Scoring
- **Limitation**: `semantic_matcher.py` currently returns a mock score of 75.0.
- **Weakness**: It provides zero real-world utility for candidate matching in its current state.
- **Future Improvement**: Implement vector embeddings using `text-embedding-004`.

## 5. Resume Size
- **Limitation**: Prompt input is capped at 4000 characters.
- **Weakness**: Senior executives with 10+ pages of history will lose significant data during analysis.
- **Future Improvement**: Implement a chunking or "Map-Reduce" strategy for large documents.
