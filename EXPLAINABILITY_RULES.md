# Explainability Rules: AI Communication Standards

## 1. Principles of Certainty
- **Rule**: Never use absolute language (e.g., "You are 100% qualified").
- **Alternative**: Use probabilistic or suggestive language (e.g., "Your profile shows high alignment with...", "You appear to be a strong fit for...").

## 2. Handling Low Confidence
- **Rule**: If `resume_text` length is < 200 words, trigger a "Limited Data" warning.
- **Rule**: If semantic match is below 30%, explicitly state that the profile may be a "Career Pivot" or "Out of Scope."

## 3. Clarity over Complexity
- **Rule**: Avoid technical AI jargon (e.g., "Cosine similarity," "Dense vectors," "Embeddings").
- **Alternative**: Use human-centric terms (e.g., "Conceptual match," "Relevance score," "Experience mapping").

## 4. Failure Handling
- **Rule**: If the semantic extraction fails, fall back to "Keyword Match only" and inform the user that "Deep Analysis is currently unavailable."
- **Rule**: Never display "0" as a score unless the input is blank; use "Under Review" or "Needs more data."

## 5. Trust & Misleading Language
- **Rule**: Do not hide the traditional ATS score. The Smart Match is an *additional* insight, not a replacement.
- **Rule**: Clearly label Smart Match as "Experimental" or "AI-Powered Insight" to manage user expectations.
