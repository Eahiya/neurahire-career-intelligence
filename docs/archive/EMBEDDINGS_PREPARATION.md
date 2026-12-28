# Embeddings Preparation: Semantic Intelligence Pipeline

## Objective
Transition from keyword-based matching to semantic vector similarity to power the "Intelligence Layer."

## Future Pipeline Design

### 1. Extraction (Structured)
- **Input**: PDF Resume.
- **Process**: LLM extraction into structured JSON.
- **Output**: Unified Career Entity (Skills, Experience, Projects).

### 2. Skill Tagging & Taxonomy
- **Process**: Mapping extracted skills to a standardized Skill Taxonomy (e.g., ESCO or Lightcast).
- **Benefit**: Normalizes "JS" vs "JavaScript" vs "EcmaScript."

### 3. Embedding Generation
- **Model**: `text-embedding-004` (Gemini) or `text-embedding-3-small` (OpenAI).
- **Objects**:
    - **Resume Embedding**: High-dimensional vector of the entire career profile.
    - **Job Embedding**: High-dimensional vector of the JD requirements.
    - **Skill Vectors**: Individual vectors for specific expertise clusters.

### 4. Vector Search & Similarity
- **Mechanism**: Cosine Similarity.
- **Logic**:
    - Match Score = `cos_sim(Resume_Vector, Job_Vector)`.
- **Advantage**: Detects relevance even when exact keywords are missing.

### 5. Recommendation Engine
- **Input**: Resume Vector.
- **Database**: Pre-embedded Job Role database.
- **Process**: Search for roles with highest semantic proximity to the candidate's Resume Vector.

## Implementation Roadmap
1. **Pilot**: Implement embedding-based scoring as an "Experimental Score" alongside the current heuristic score.
2. **Vector DB**: Evaluate ChromaDB or PGVector (PostgreSQL) for storing user career embeddings.
3. **Transition**: Phase out TF-IDF/Keyword counting as the primary similarity metric.
