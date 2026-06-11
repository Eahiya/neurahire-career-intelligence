# Inline AI Engine Report

## Architecture
Transitioned from full-page AI rewrite modals to hyper-localized, context-aware `ResumeActionBar.jsx` pills that float dynamically over individual bullet points when hovered.

## Action Capabilities
Users can trigger the following commands instantly on any single bullet:
1. **Rewrite Stronger**: Streams a localized OpenRouter completion rewriting the specific text into an impact-driven narrative.
2. **Quantify**: Injects placeholder metric patterns (e.g., "increased X by Y%") prompting the user to remember their actual KPIs.
3. **Shorten**: Concisely truncates bloated text to respect the 1-page ATS golden rule.
4. **Recruiter Polish**: Adjusts tone and vocabulary to align with enterprise expectations.

## Shimmer UX
Implemented CSS-driven shimmer gradients (`bullet-block--streaming shimmer`) to visually mask loading latency while the FastAPI streaming chunks flow directly into the textarea, resulting in a zero-block, fluid writing experience.
