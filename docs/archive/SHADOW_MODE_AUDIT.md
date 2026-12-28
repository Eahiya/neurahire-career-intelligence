# Shadow Mode Reliability Audit: Intelligence Layer

## 1. Integration Safety
- **Mechanism**: FastAPI `BackgroundTasks`.
- **Verdict**: **SAFE**. The `add_task` call happens after the database commit and before the return statement. Since the task is `async` and performs IO-bound work (API requests), it yields control to the event loop, ensuring the main response is not blocked.
- **Isolation**: All intelligence logic is wrapped in a `try/except` block within the bridge. Failures do not propagate to the user-facing response.

## 2. Service Audit (`intelligence_bridge.py`)
- **Timeouts**: The 5.0s timeout is appropriate. It prevents long-running "zombie" background tasks from accumulating during API outages.
- **Fallback**: Correctly returns `None`, allowing the system to proceed without experimental data.
- **Memory Risk**: **LOW (Current)**. The `EmbeddingCache` uses a dictionary. For high-traffic production, this should be replaced with a `collections.deque` or a size-limited LRU cache to prevent unbounded growth.
- **Logging**: High quality. Errors are logged with context, enabling post-mortem analysis of API failures.

## 3. Telemetry Analysis (from `SEMANTIC_SHADOW_REPORT.md`)
- **Average Latency**: ~1100ms (excluding timeouts).
- **Failure Rate**: 40% in initial sample (1 Timeout, 1 API Error). Note: This is skewed by the intentional API key validation testing.
- **Semantic Score Distribution**: Generally higher (+5% to +15%) for candidates with deep domain expertise, suggesting better concept-mapping than keyword-matching.
- **Comparison with TF-IDF**: Semantic scoring shows less sensitivity to keyword repetition and higher sensitivity to role-based conceptual alignment.

## 4. Confidence Level
**MEDIUM-HIGH**
The infrastructure is robust and safe. The "Medium" rating is due to the inherent dependency on external API stability and the current unbound memory cache.

## 5. Recommendation
**Ready for Smart Match UI (with Hardening)**.
Before exposing to users, I recommend:
1. Moving `EmbeddingCache` to a size-limited LRU implementation.
2. Implementing a persistent telemetry table in PostgreSQL to collect more than just markdown samples.
3. Adding a "Semantic Confidence" flag based on the score delta.
