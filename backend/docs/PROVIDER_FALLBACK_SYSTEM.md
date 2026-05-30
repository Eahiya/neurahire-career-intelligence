# Provider Fallback System & Circuit Breaker

To ensure 99.99% uptime of generative AI capabilities, NeuraHire implements a multi-tier fallback system accompanied by a Circuit Breaker.

## Priority Waterfall
When an LLM request is dispatched, the gateway evaluates providers in this order:
1. **Primary**: As defined by `LLM_PROVIDER` in `.env`.
2. **Secondary**: The alternative cloud provider (e.g., if OpenRouter is primary, Gemini is secondary).
3. **Local Fallback**: `MockProvider` which returns cached/heuristic data safely.

## Circuit Breaker Logic
Hammering a failing provider leads to degraded latency and potential ban-risks. 
The `CircuitBreaker` in `llm_gateway.py` prevents this:
- **Threshold**: 5 consecutive failures.
- **Window**: 60 seconds.
- **Action**: If triggered, the circuit opens for 60 seconds. All traffic bypasses the cloud providers and routes directly to the Local Fallback.
- **Recovery**: After 60 seconds, the circuit closes and normal traffic resumes.

## Response Metadata
To maintain transparency with the client application, all JSON responses from the `LLMGateway` are injected with metadata:
```json
{
  "_metadata": {
    "provider": "OpenRouterProvider",
    "degraded_mode": false,
    "request_id": "123e4567-e89b-12d3-a456-426614174000"
  },
  "score": 85,
  ...
}
```
If the fallback is triggered, `"provider": "fallback-local"` and `"degraded_mode": true`.
