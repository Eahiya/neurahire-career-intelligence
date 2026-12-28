# Intelligence Layer Audit: Parser & Scoring

## Current Capability

### 1. Resume Parser (`resume_parser.py`)
- **Type**: Literal text extractor.
- **Mechanism**: Hybrid PyMuPDF + PyPDF2 fallback.
- **Output**: Unstructured raw text string.
- **Strengths**: Robust extraction from multi-column layouts.

### 2. Resume Scoring (`resume_scoring.py`)
- **Type**: Heuristic analyzer.
- **Mechanism**: Keyword frequency, readability (Flesch), and tone heuristics.
- **Output**: Numerical scores (ATS, Similarity, Tone).
- **Strengths**: Fast, transparent, and consistent.

### 3. Role Recommender (`role_recommender.py`)
- **Type**: Hybrid Intelligent Module.
- **Mechanism**: LLM (Gemini) + Heuristic (Database) matching.
- **Output**: Ranked roles with confidence scores.
- **Strengths**: High accuracy, understands industry titles, handles diverse career paths.

## Limitations
- **Lack of Semantic Context**: Keyword matching doesn't distinguish between "Expert in Python" and "Interested in learning Python."
- **Unstructured Data**: Raw text makes it difficult to track longitudinal career growth (e.g., job title evolution).
- **Point-in-Time Analysis**: No persistence of "Skill DNA" across multiple resumes.

## Upgrade Path to Intelligence Layer

### Phase A: Semantic Extraction
- Evolve `resume_parser.py` to use LLM-based structured extraction (JSON) to identify:
  - Work history segments (Entity, Role, Duration, Impact).
  - Categorized skills (Language, Tool, Framework, Soft Skill).
  - Education and Certifications.

### Phase B: Embedding-Based Matching
- Replace heuristic keyword scoring in `resume_scoring.py` with vector similarity.
- Use dense embeddings to understand that "Data Scientist" and "Machine Learning Engineer" share 85% skill overlap, even if keywords differ.

### Phase C: Predictive Modeling
- Enhance `role_recommender.py` to predict "Growth Roles" (e.g., "In 2 years, you could be a Senior Architect if you learn Cloud Orchestration").
