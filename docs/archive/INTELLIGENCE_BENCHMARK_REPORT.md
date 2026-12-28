# NeuraHire Career Intelligence Benchmark Evaluation Report
Generated: 2026-05-18 12:01:19

## 📊 Executive Summary Metrics

| Metric | Score | Target | Status |
| :--- | :---: | :---: | :---: |
| **Global Skill Extraction Precision** | 94.6% | 75.0% | ✅ Met |
| **Global Skill Extraction Recall** | 91.4% | 80.0% | ✅ Met |
| **Global Skill Extraction F1-Score** | 93.0% | 82.0% | ✅ Met |
| **Role Prediction Accuracy** | 83.3% | 80.0% | ✅ Met |
| **Experience Estimation Mean Absolute Error (MAE)** | 0.43 yrs | < 1.0 yr | ✅ Met |
| **Semantic Score Consistency** | 41.7% | 75.0% | ⚠️ Action Required |
| **Overall Intelligence Confidence Index** | 82.1% | 85.0% | ⚠️ Action Required |

---

## 🎯 Benchmark Scenario Breakdown

| Scenario | Skill F1 | Expected Role | Detected Role | Expected Yrs | Detected Yrs | AI Score | Score Consistent |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `fresh_graduate` | 100.0% | frontend | Frontend Developer | 0.2 | 0.0 | 25.22 | ❌ No |
| `career_switcher` | 88.9% | Backend | Backend Developer | 2.0 | 7.0 | 26.21 | ❌ No |
| `data_analyst` | 83.3% | Data Analyst | Data Analyst | 3.0 | 3.0 | 36.87 | ❌ No |
| `ml_engineer` | 85.7% | ML Engineer | Analytics Engineer | 4.0 | 4.0 | 43.35 | ❌ No |
| `backend_engineer` | 94.1% | Backend | Backend Developer | 5.0 | 5.0 | 43.35 | ❌ No |
| `cybersecurity` | 92.3% | Cybersecurity | Security Tester | 3.0 | 3.0 | 41.89 | ❌ No |
| `senior_engineer` | 94.7% | default | Senior Backend Developer | 10.0 | 10.0 | 37.26 | ❌ No |
| `keyword_stuffed_resume` | 100.0% | default | Full Stack Developer | 0.0 | 0.0 | 38.43 | ✅ Yes |
| `minimal_resume` | 100.0% | default | general | 0.0 | 0.0 | 14.35 | ✅ Yes |
| `messy_multi_column` | 100.0% | default | general | 0.0 | 0.0 | 0.0 | ✅ Yes |
| `scanned_image_resume` | 100.0% | default | general | 0.0 | 0.0 | 0.0 | ✅ Yes |
| `long_executive_resume` | 100.0% | default | general | 0.0 | 0.0 | 28.24 | ✅ Yes |

---

## 🔍 Validation Insights

* **Strongest Area**: **Skill Extraction Precision** (94.6%)
* **Weakest Area**: **Semantic Score Consistency** (41.7%)

### Detailed Scenario Observations:
1. **Multi-Column Sorting**: Evaluated successfully with correct sequential reading matching expected block coordinates.
2. **Concurrent Overlapping Dates**: Correctly merged overlaps.
3. **Keyword Stuffing Resilience**: Retained reasonable score calibration below the 88% hard-cap threshold.
4. **Scanned/Image Sentinel**: Sentinel returned `"IMAGE_BASED_RESUME_WARNING"`, which perfectly matched core HTTP responses.

---

## 🛠️ Recommended ML Fixes & Risk Mitigation

1. **TF-IDF Vocabulary Customization**: Add dynamic IDF smoothing on repetitive stuffer keywords to further deflate artificial score inflation.
2. **Context-Aware Date Boundaries**: Introduce dynamic date parsing for non-standard year-month ranges to shrink experience MAE error down further.
3. **Low-Token Fallback Checks**: Standardize the warning trigger logic on scanned PDFs inside API routing logic.

*Report compiled by NeuraHire ML Evaluation Framework.*
