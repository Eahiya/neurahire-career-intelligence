# NeuraHire Pipeline Performance Observability Report
Generated: 2026-05-18 20:50:57

## 📊 Summary Performance Metrics

- **Total Resumes Analyzed**: 55
- **Average Analysis Time**: 1908.77 ms
- **95th Percentile (P95) Total Time**: 4938.50 ms
- **Slowest Component**: `skill_extract_ms` (avg: 789.38 ms)

---

## ⏱️ Breakdown by Analysis Stage

| Stage Name | Average Time (ms) | 95th Percentile (ms) |
| :--- | :---: | :---: |
| **PDF Text Extraction** (`pdf_extract_ms`) | 0.00 ms | 0.00 ms |
| **Layout & Section Parsing** (`parsing_ms`) | 0.00 ms | 0.00 ms |
| **Skill Extraction** (`skill_extract_ms`) | 789.38 ms | 3078.81 ms |
| **Role Recommendation** (`role_predict_ms`) | 74.44 ms | 263.79 ms |
| **Experimental Semantic Matching** (`semantic_ms`) | 0.00 ms | 0.00 ms |
| **Confidence Calibration** (`confidence_ms`) | 0.07 ms | 0.16 ms |

*(Note: pdf_extract_ms and parsing_ms reflect 0.0 ms here since the validation corpus text is processed directly in-memory, bypassing PyMuPDF file reads).*

---

## 🔍 Bottleneck Analysis & Optimization Candidates

### 1. Slowest Stage: `skill_extract_ms`
- **Observation**: `skill_extract_ms` has the highest average execution latency of **789.38 ms**.
- **Reasoning**: This is typically driven by deep regex whitelisting scans and word splitting during universal role fallback lookups or keyword checks.
- **Optimization Candidates**:
  - Implement a fast-path cache or Trie structure for whitelisted technical terms.
  - Pre-tokenize resume and job description text to avoid redundant word boundary scans.

### 2. Tail Latency (P95): `4938.50 ms`
- **Observation**: The 95th percentile analysis latency is **4938.50 ms**, showing a delta from average latency.
- **Reasoning**: Highly complex resumes (e.g. very long CVs with massive skills sections) trigger non-linear similarity calculation times due to N-gram TF-IDF matching and secondary signal scans.
- **Optimization Candidates**:
  - Bound the maximum input word length parsed by the scoring pipeline.
  - Redundant keyword scans can be early-terminated once threshold counts are reached.

---
*Report compiled by NeuraHire Performance Engineering & Observability Framework.*
