# AI Infrastructure Architecture

## Overview
NeuraHire uses a centralized, provider-agnostic LLM orchestration architecture. All generative AI requests from the frontend route through FastAPI controllers into a single unified `LLMGateway`. 

## Request Flow
1. **Frontend Call**: The client invokes an API route (e.g. `POST /api/optimize-role`).
2. **Controller**: The FastAPI router extracts parameters and passes them to `llm_gateway.generate()` or `generate_stream()`.
3. **Sanitization**: The `prompt_sanitizer` strips control characters, mitigates prompt injection, and truncates the input if necessary.
4. **Gateway Dispatch**: The `LLMGateway` generates a `request_id` and selects the primary provider configured via `LLM_PROVIDER`.
5. **Circuit Breaker**: If the primary provider has failed 5 times within 60 seconds, it is temporarily bypassed.
6. **Execution**: The provider executes the network call (using asynchronous `httpx.AsyncClient`).
7. **Metadata Injection**: The gateway appends `_metadata` (including latency, request ID, provider name, and degraded state) to JSON responses.
8. **Return**: The response flows back through the controller to the client.

## Component Structure
- `app/services/llm_gateway.py`: The core router and circuit breaker.
- `app/providers/*_provider.py`: The concrete implementations (e.g., `OpenRouterProvider`, `GeminiProvider`).
- `app/utils/prompt_sanitizer.py`: Security pipeline for inputs.
- `app/utils/heuristics.py`: Fallback logic and scoring constants.
