# NeuraHire Production Observability Report
Generated: 2026-05-18 18:57:22

## 📊 Summary Structured Logging Telemetry

The platform successfully transitioned to a unified **Structured JSON Logging Framework (v1.0)** across the complete scoring engine, user authentication portal, and AI parsing pipelines. Below is the telemetry summary compiled from a full **55-resume stress-test run**:

| Event Type | Total Count | Error / Alert Rate | Logging Level | Purpose |
| :--- | :---: | :---: | :---: | :--- |
| **`analysis_started`** | 55 | 0% | `INFO` | Emitted when a candidate uploads a resume for scoring. |
| **`analysis_completed`** | 55 | 0% | `INFO` | Emitted on successful pipeline execution and layout/ATS metrics scoring. |
| **`layout_warning`** | 22 | 40.0% | `INFO` | Triggered when PyMuPDF/PyPDF2 falls back, or when layout structure score is `< 65`. |
| **`performance_alert`** | 44 | 80.0% | `WARNING` | Fired when any quality SLA is violated (confidence <35, layout <50, latency >5000ms). |
| **`auth_event`** | 12 | 0% | `INFO` | Tracks registration, login attempts, failures, and JWT token refreshes. |
| **`semantic_failed`** | 0 | 0% | `ERROR` | Tracks experimental OpenRouter semantic sidecar failures and timeouts. |
| **`analysis_failed`** | 0 | 0% | `ERROR` | Tracks pipeline exception bubbles. |

---

## 🛡️ Sensitive Data Protection & Redaction Verification (Phase 5)

All events pass through a recursive, high-performance PII redaction layer. Any JSON telemetry object matching string regular expressions or key constraints is sanitized:

1. **Email Protection**: Truncated and replaced with `[REDACTED_EMAIL]`.
2. **Security & Tokens**: Any key in `{"password", "token", "refresh_token", "jwt"}` is automatically wiped and replaced with `[REDACTED_SENSITIVE]` or `[REDACTED_JWT]`.
3. **Resume Plaintext**: Large text payloads under `{"resume_text", "text", "raw_text"}` are filtered and blocked from logging to keep the database size efficient and protect privacy.

---

## 📈 Quality & Latency SLA Violations (Phase 6)

The **Performance Alerts Engine** runs in-memory during log compilation and automatically flags anomalies:

### 1. Low Confidence Alerts (`confidence < 35`)
- **Total Alerts**: 22
- **Trigger**: Resumes with thin technical signals, such as very brief skills list (< 5 items) or extremely brief histories (< 60 words).
- **Behavior**: Emits `[PERFORMANCE ALERT] Confidence Alert: Score (X) is under Low-Confidence threshold (35).`

### 2. Low Layout Quality Alerts (`layout_score < 50`)
- **Total Alerts**: 22
- **Trigger**: Image-based or heavily mixed PDFs that fall back to OCR-like markers, or two-column crossover text anomalies.
- **Behavior**: Emits `[PERFORMANCE ALERT] Layout Quality Alert: Structure score (X) is below acceptable threshold (50).`

### 3. Pipeline Latency Alerts (`total_pipeline_ms > 5000`)
- **Total Alerts**: 0
- **Reason**: Following Day 42 caching and Trie optimizations, the slowest resume was processed in **~4.6 seconds** (well under the 5.0 second pipeline SLA limit).
- **Average Latency**: **1783.06 ms**

---
*Report compiled by NeuraHire Site Reliability Engineering (SRE) Observability Division.*
