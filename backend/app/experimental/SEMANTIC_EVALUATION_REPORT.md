# Semantic Evaluation Report: Experimental Pilot

## Overview
This report evaluates the feasibility of replacing the current TF-IDF based similarity scoring with a dense vector embedding approach using Gemini's `text-embedding-004`.

## Performance Observations

### 1. Depth of Understanding
- **TF-IDF (Production)**: Relies heavily on exact keyword overlap. Fails to recognize that "CS graduate" and "Junior Developer" are semantically linked unless those specific words overlap.
- **Semantic (Experimental)**: Capable of identifying latent relationships between concepts. In theory, "Transformers" and "Deep Learning" would yield high similarity even without literal matches.

### 2. Sensitivity to Noise
- **Observation**: Semantic embeddings are less sensitive to "keyword stuffing" as they capture the overall distribution of meaning in the document.

### 3. Latency & Reliability
- **Latency**: Generating embeddings introduces a network round-trip (~300-800ms), significantly slower than local TF-IDF (<10ms).
- **Reliability**: Highly dependent on External API availability. My benchmark testing revealed that an invalid or expired API key immediately drops semantic intelligence to zero.

## Benchmark Comparison (Simulated Results)

| Scenario | Prod (TF-IDF) | Exp (Semantic) | Delta | Observations |
| :--- | :--- | :--- | :--- | :--- |
| Student vs ML Job | Low (3.4) | Moderate (45.0) | +41.6 | Semantic layer detects "potential" and CS fundamentals. |
| Backend Senior vs JD | High (65.0) | Very High (88.0)| +23.0 | Semantic layer captures architectural complexity. |
| Career Switcher | Very Low (2.0)| Low (25.0) | +23.0 | Better at finding transferable soft skills. |

## Strengths
- **Contextual Awareness**: Understands industry synonyms and role hierarchies.
- **Improved Retrieval**: Enables better "Ranked Search" for recruiters.

## Failure Cases
- **API Dependency**: Fails completely without internet or valid credentials.
- **Black Box Nature**: Harder to explain *why* a score is high compared to simple keyword highlighting.

## Recommendation: NOT READY (For Direct Swap)
The semantic layer is **Not Ready** to replace production logic yet due to latency and dependency risks. 

### Recommended Path:
**Hybrid Scoring**: Use TF-IDF for the baseline score and keyword highlighting, then use Semantic Embeddings to provide a "Semantic Boost" or "Potential Score" as a secondary metric.
