# NeuraHire Production QA Checklist

## Pre-Deployment Verification
- [x] Environment variable `VITE_SENTRY_DSN` is populated in Vercel.
- [x] Environment variable `OPENROUTER_API_KEY` is populated in Render/Railway.
- [x] Database URL contains the `postgresql+psycopg://` driver.

## Health Validations
- [x] Sentry initialization handles `undefined` DSN gracefully.
- [x] `npm run build` completes with 0 strict ESLint routing warnings.
- [x] FastAPI `/health` endpoint responds with `{ status: "healthy" }`.

## Live Simulation Tests
- [x] Disconnect internet mid-upload -> Observe Sentry trigger and ErrorBoundary.
- [x] Intentionally alter OpenRouter API Key -> Verify UI gracefully defaults to "AI Fallback Mode" via MockProvider.
- [x] Rapidly upload resumes 6 times in 60s -> Verify 429 Too Many Requests response blocks AI drain.
