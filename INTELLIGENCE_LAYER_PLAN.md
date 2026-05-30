# Intelligence Layer Plan: NeuraHire v2.0

## Objective
To transition NeuraHire from a rule-based resume analyzer to a semantic career intelligence platform.

## Proposed Pipeline Stages

### 1. Unified Extraction (LLM-First)
- **Input**: Raw text from current `resume_parser.py`.
- **Stage**: Instead of immediate scoring, the text is passed to an LLM to extract a structured JSON representation of the candidate (Work history, Skills, Education).
- **Benefit**: Normalizes diverse resume formats into a structured "Intelligence Feed."

### 2. Standardized Skill Tagging
- **Input**: Extracted skill strings.
- **Stage**: Map strings to a standardized Skill Taxonomy (e.g., "React.js", "ReactJS", and "React" all map to the same ID).
- **Benefit**: Enables accurate cross-candidate benchmarking and gap analysis.

### 3. Vector Embedding Generation
- **Input**: Structured profile content.
- **Stage**: Generate high-dimensional vectors for the candidate's profile and target job descriptions.
- **Benefit**: Enables semantic matching (understanding context over keyword frequency).

### 4. Semantic Intelligence Layer
- **Input**: Profile Vectors + Market Trends.
- **Stage**: Analyze the "distance" between the candidate's current state and their target goals.
- **Benefit**: Detects "Hidden Potential" and non-obvious career transitions.

### 5. Career Intelligence Engine
- **Input**: Multi-dimensional analysis results.
- **Stage**: Generate longitudinal insights (Growth velocity, Market readiness).
- **Benefit**: Provides the user with a "Career Dashboard" rather than a single score.

### 6. Predictive Recommendations
- **Input**: All Intelligence Layer data.
- **Stage**: Output precision next-steps: specific roles, learning resources, and resume tweaks.
- **Benefit**: High-confidence, actionable career coaching.
