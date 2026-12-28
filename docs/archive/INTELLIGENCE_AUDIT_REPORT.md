# Intelligence Layer Audit Report: Prototype v1

## 1. Intelligence Extractor (`intelligence_extractor.py`)

### Assumptions
- Assumes Gemini can consistently map unstructured text to the requested JSON schema without hallucinations.
- Assumes the input text length (4000 chars) is sufficient for most resumes.

### Weaknesses
- **JSON Fragility**: The current cleanup logic (`replace("```json", "")`) is brittle. Any variation in LLM response formatting will cause a `json.JSONDecodeError`.
- **Context Loss**: Truncating at 4000 characters might cut off critical experience sections in multi-page resumes.

### Risks
- **Hallucination**: If a resume is missing a section (e.g., Education), the LLM might attempt to "fill in the blanks" from surrounding context.

## 2. Semantic Matcher (`semantic_matcher.py`)

### Assumptions
- Assumes that a mock score (75.0) is acceptable for initial testing.
- Assumes that lowercased exact matching is sufficient for initial skill gap detection.

### Weaknesses
- **No True Semantics**: Currently lacks actual vector embeddings; it is essentially a list comparison tool.
- **Alias Ignorance**: Cannot recognize that "Python" and "Py" are the same without a standardization layer (Day 3 Plan).

### Risks
- **Low Sensitivity**: The mock score provides zero feedback on actual candidate-job fit during pilot testing.

## 3. Candidate Profile Builder (`candidate_profile_builder.py`)

### Assumptions
- Assumes `exp_count` (number of experience items) is a primary indicator of seniority.
- Assumes the first 3 skills extracted are the "Strengths."

### Weaknesses
- **Seniority Logic**: A candidate with 5 one-month internships would be classified as "Senior" (count > 4), while a candidate with one 10-year role would be "Entry."
- **Arbitrary Scoring**: The `growth_score` (count * 10) is a mathematical placeholder without real-world correlation.

### Risks
- **Data Pollution**: If miscategorized profiles are persisted later, the intelligence layer's credibility will be compromised.
