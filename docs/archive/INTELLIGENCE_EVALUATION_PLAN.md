# Intelligence Evaluation Plan: NeuraHire v2.0

## Objective
To quantify the quality, reliability, and utility of the experimental "Intelligence Layer" before it moves toward production integration.

## Evaluation Dimensions

### 1. Extraction Quality
- **Focus**: Accuracy of structured JSON extraction.
- **Metric**: Comparison of LLM-extracted entities vs. manual human-ground-truth labeling of resume content.

### 2. Role Prediction Quality
- **Focus**: Industry relevance of `role_predictions`.
- **Metric**: Professional recruiter validation of predicted roles for 50 sample resumes.

### 3. Skill Accuracy
- **Focus**: Precision and recall of technical and soft skills.
- **Metric**: F1-score against a pre-defined skill taxonomy.

### 4. Semantic Matching Quality
- **Focus**: Depth of JD-to-Resume alignment.
- **Metric**: Correlation between semantic scores and traditional keyword-based scores.

### 5. Career Profile Usefulness
- **Focus**: Actionability of the generated `CandidateProfile`.
- **Metric**: Qualitative assessment of "Strengths," "Gaps," and "Growth Velocity" relevance.

### 6. Latency
- **Focus**: End-to-end processing time.
- **Metric**: Milliseconds per extraction (Target: < 2000ms).

### 7. Reliability
- **Focus**: Stability of JSON output.
- **Metric**: Success rate of JSON parsing over 500 diverse samples.
