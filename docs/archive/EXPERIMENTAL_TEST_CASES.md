# Experimental Test Cases: Intelligence Layer Validation

## Scenario 1: The Fresh Graduate (Entry Level)
- **Profile**: Computer Science student with 2 internships, 0 full-time roles.
- **Goal**: Verify if `career_level` correctly identifies "Entry" and if `role_predictions` suggest "Junior" or "Associate" roles.

## Scenario 2: The Senior Backend Specialist
- **Profile**: 10+ years in Java/Spring, focused on high-scale systems.
- **Goal**: Verify extraction of leadership qualities and "Lead" or "Staff" role predictions.

## Scenario 3: The Career Switcher (Teacher -> Data Analyst)
- **Profile**: Education degree, recently completed a Data Science bootcamp.
- **Goal**: Verify if the system detects the "Target" role vs. the "Historical" roles.

## Scenario 4: The ML/AI Engineer
- **Profile**: Focused on PyTorch, Transformers, and LLMs.
- **Goal**: Test extraction of niche technical skills and domain-specific role predictions (e.g., MLOps).

## Scenario 5: The "Low-Quality" Resume
- **Profile**: Single page, lots of typos, vague job descriptions.
- **Goal**: Test the robustness of the LLM parser and the graceful handling of sparse data.

## Scenario 6: The Minimalist/Executive Resume
- **Profile**: High-level impact statements, minimal bullet points, no "Skills" section.
- **Goal**: Verify if the system can infer skills from impact statements.

## Scenario 7: The Non-Tech Professional (Project Manager)
- **Profile**: Focused on Agile, Scrum, and Stakeholder Management.
- **Goal**: Verify extraction of soft skills and process-oriented expertise.

## Scenario 8: The "Keyword Stuffer"
- **Profile**: 100+ skills listed in a block at the bottom.
- **Goal**: Verify if the Intelligence Layer can distinguish between "mentioned" and "demonstrated" skills.

## Scenario 9: The Multi-Disciplinary Freelancer
- **Profile**: Mix of Design, Frontend, and Marketing.
- **Goal**: Test `role_predictions` for a "Hybrid" or "Generalist" career path.

## Scenario 10: The Short-Tenure "Job Hopper"
- **Profile**: 5 jobs in 3 years.
- **Goal**: Verify if `growth_score` or `career_level` is negatively or accurately affected by tenure frequency.
