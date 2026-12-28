# Smart Match Bugfix Report

## Scope

Production UI bugfix for `SmartMatchCard` only. No frontend redesign, no backend contract changes, and Smart Match remains enabled as an additive feature.

## Root Causes

1. **Contradictory confidence source**
   - UI trusted backend confidence directly.
   - Backend confidence is latency-based, so a `0%` score could still render as `High`.

2. **Internal language leaked into UI**
   - Reasoning text could include ML implementation terms such as `Embedding alignment detected`.

3. **Missing-data paths were too brittle**
   - Reasoning, strengths, missing skills, and role fit were read as if they always had final string/array shapes.

4. **Reasoning drawer crash**
   - Drawer rendered `motion.p` without importing `motion`, causing a click-time runtime crash.

5. **Empty reasoning rendered as no drawer**
   - Users had no stable affordance when reasoning was absent or still processing.

## Fixes

- Confidence is now derived from score on the frontend:
  - `0-30`: Low
  - `31-70`: Medium
  - `71-100`: High
- Unavailable score now renders `Processing` and does not show fake confidence.
- Reasoning is normalized through safe text extraction.
- Internal phrases are humanized before display.
- Missing technologies empty state now says `No critical skill gaps identified`.
- Reasoning drawer always renders for ready Smart Match data and falls back to `Detailed reasoning still processing`.
- Removed the undefined `motion.p` path and replaced it with safe plain rendering.
- Arrays, nested objects, nulls, and undefined values now pass through guards before rendering.

## Edge Cases Covered

- Null response.
- Undefined response.
- Processing response.
- Missing reasoning.
- Empty strengths and missing skill arrays.
- `0` score with backend `High` confidence.
- High score with backend `Low` confidence.
- Score unavailable.
- Internal reasoning phrase: `Embedding alignment detected`.

## Validation

- `npx.cmd eslint src\components\SmartMatchCard.jsx src\utils\apiClient.js`: passed.
- `npm.cmd run build`: passed.
- `SmartMatchCard.test.jsx`: expanded, but not executed because the frontend project does not currently install `vitest`, `@testing-library/react`, or `jsdom`.
- In-app browser smoke check was attempted, but browser automation failed to initialize its runtime assets in this local environment.

## Known Limitations

- Component tests need the frontend test runner dependencies and an npm script before they can run in CI.
- Backend confidence still exists in the response, but the UI intentionally ignores it for display consistency.
- Score processing is represented at the component level; no polling was added in this bugfix.
