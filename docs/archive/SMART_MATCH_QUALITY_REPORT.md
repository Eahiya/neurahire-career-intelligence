# Smart Match Quality Report

## Scope

Improved Smart Match intelligence quality without changing auth, routes, frontend layout, database schema, or ATS scoring.

## Root Cause

The old matcher compared full resume text against raw job text. For short inputs like `Data Analysis`, the job side had almost no signal, so embedding similarity could collapse toward zero even when the resume clearly contained Python, SQL, Pandas, NumPy, Power BI, analytics projects, and data science certifications.

The old output also returned generic internal phrases such as `Embedding alignment detected`, which was not useful to candidates.

## Fixes

- Added preprocessing before scoring:
  - Skills
  - Technologies
  - Roles
  - Experience/project keywords
  - Certifications
- Added taxonomy expansion for short job inputs:
  - `Data Analysis` expands to Data Analyst, Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics.
- Added hybrid scoring:
  - 40% normalized semantic evidence score
  - 30% skill overlap
  - 20% project relevance
  - 10% certification relevance
- Added deterministic scoring fallback by default so Smart Match does not hang or collapse when external embeddings are unavailable.
- External Gemini embeddings are now opt-in through `ENABLE_EXPERIMENTAL_EMBEDDINGS=true`.
- Improved strengths:
  - `Strong Python + SQL foundation`
  - `Analytics dashboard project experience`
  - `Relevant data science certifications`
- Improved missing skills:
  - Returns concrete technologies such as Tableau, ETL, Advanced Statistics, Cloud Analytics.
- Updated bridge persistence to store human-facing reasoning and score breakdown.

## Before vs After

### Data Analysis Resume

Resume evidence:
- Python
- SQL
- Pandas
- NumPy
- Power BI
- Analytics projects
- IBM Data Science certifications

Job description:
- `Data Analysis`

Before:
- Score: approximately 0%
- Strength: `Embedding alignment detected`
- Gaps: generic or empty

After:
- Score: `66.11%`
- Matched skills: Python, SQL, Power BI, Pandas, NumPy, Data Visualization, Analytics
- Missing technologies: Excel, Statistics, Tableau, ETL, Advanced Statistics
- Strengths:
  - Strong Python + SQL foundation
  - Hands-on data analysis toolkit experience
  - Analytics dashboard project experience
  - Relevant data science certifications

## Validation

- `python -m pytest app\experimental\test_experimental.py -q`
  - Result: 10 passed
- `python -m pytest tests\test_intelligence.py tests\test_main.py -q`
  - Result: 9 passed

## Scenario Coverage

- Data Analyst: realistic score in requested 65-90 range.
- ML Engineer: verifies Python/ML toolkit match and concrete MLOps gaps.
- Backend: verifies API/backend/database/cloud evidence.
- Career Switcher: partial but not zero match.
- Student: partial but not inflated match.

## Known Limitations

- This is still taxonomy-driven and should be expanded over time.
- Deterministic evidence scoring is the safe default; external embeddings remain opt-in until latency and reliability are proven.
- The taxonomy is in code for this quality fix and should later move to a versioned shared taxonomy module.
