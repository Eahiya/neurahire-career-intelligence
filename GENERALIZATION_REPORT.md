# Generalization Report

## Scope

Validation-only stress test of current Smart Match intelligence. No UI, auth, route, backend contract, or schema changes were made.

## Method

Each scenario used a role-specific resume sample and a compact job description. Evaluation called `calculate_experimental_semantic_score()` directly and inspected:

- Expanded job profile
- Matched skills
- Missing skills
- Score
- Confidence
- Reasoning quality
- Repeated outputs
- Score inflation
- Hallucinated skills
- Generic explanations
- Overfitting to Data Analysis

Confidence mapping:
- `0-30`: Low
- `31-70`: Medium
- `71-100`: High

## Results

| Scenario | Score | Confidence | Matched Skills | Missing Skills | Reasoning Quality |
|---|---:|---|---|---|---|
| Data Analyst | 74.48 | High | Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Analytics | Statistics, ETL, Tableau, Advanced Statistics, Cloud Analytics | Relevant strengths, but reasoning sentence is generic |
| Machine Learning Engineer | 69.83 | Medium | Python, Machine Learning, Scikit-learn, TensorFlow, PyTorch, Pandas, NumPy | Statistics, MLOps, Model Deployment, Cloud ML, Experiment Tracking | Good skill/gap signal; generic reasoning |
| Backend Engineer | 72.33 | High | Python, FastAPI, SQL, PostgreSQL, Docker, AWS, APIs | JavaScript, Django, Node.js, CI/CD, Kubernetes | Good backend signal; generic reasoning |
| Formula 1 Data Analyst | 61.22 | Medium | Python, SQL, Power BI, Pandas, NumPy, Data Visualization, Statistics, Analytics | Excel, Tableau, ETL, Advanced Statistics, Cloud Analytics | Correct data analyst mapping, weak F1/telemetry awareness |
| Data Scientist | 53.07 | Medium | Python, Machine Learning, Scikit-learn, Pandas, NumPy, Statistics, SQL | TensorFlow, PyTorch, Data Visualization, MLOps, Model Deployment | Partially correct, but maps to ML Engineer rather than Data Scientist |
| AI Product Manager | 68.00 | Medium | Analytics, SQL | None | Inflated; role profile is missing and reasoning is generic |
| Cloud Engineer | 50.67 | Medium | AWS, CI/CD, Docker, Kubernetes | Azure, GCP | Partial direct skill extraction only; missing cloud role expansion |
| Cybersecurity Analyst | 68.00 | Medium | Python | None | Inflated; cybersecurity taxonomy missing |
| Frontend Developer | 50.67 | Medium | JavaScript, React | APIs | Partial direct skill extraction only; misses TypeScript, CSS, HTML, testing, accessibility |
| Quantitative Analyst | 47.73 | Medium | Python, Machine Learning, Pandas, NumPy, Statistics, Analytics, SQL | Scikit-learn, TensorFlow, PyTorch, MLOps, Model Deployment | Incorrectly expands toward ML Engineer |
| Student Intern | 68.00 | Medium | Analytics, Excel, Git, Python, SQL | None | Inflated; no intern-level role profile |
| Career Switcher | 68.00 | Medium | Analytics, Excel, Power BI, Python, SQL | None | Inflated; no transition/career-switcher profile |

## Expanded Job Profiles

### Data Analyst
- Roles: Data Analyst, Business Intelligence Analyst
- Skills: Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics, ETL, Tableau
- Projects: dashboard, analytics, reporting, visualization, data cleaning, insights
- Certifications: IBM Data Science, Data Science, Analytics

### Machine Learning Engineer
- Roles: Machine Learning Engineer, ML Engineer
- Skills: Python, Machine Learning, Scikit-learn, TensorFlow, PyTorch, Pandas, NumPy, Statistics
- Projects: model, prediction, classification, training, feature engineering
- Certifications: Machine Learning, Data Science, AI

### Backend Engineer
- Roles: Backend Engineer, Software Engineer
- Skills: Python, JavaScript, FastAPI, Django, Node.js, SQL, PostgreSQL, Docker, AWS, APIs, CI/CD, Kubernetes
- Projects: api, backend, database, service, authentication, system design
- Certifications: none

### Formula 1 Data Analyst
- Roles: Data Analyst, Business Intelligence Analyst
- Skills: Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics
- Projects: dashboard, analytics, reporting, visualization, data cleaning, insights
- Certifications: IBM Data Science, Data Science, Analytics
- Observation: no domain expansion for telemetry, motorsport, racing strategy, lap-time analytics.

### Data Scientist
- Roles: Machine Learning Engineer, ML Engineer
- Skills: Python, Machine Learning, Scikit-learn, TensorFlow, PyTorch, Pandas, NumPy, Statistics, Data Visualization, SQL
- Projects: model, prediction, classification, training, feature engineering
- Certifications: Machine Learning, Data Science, AI
- Observation: Data Scientist is being routed through the ML Engineer profile.

### AI Product Manager
- Roles: none
- Skills: Analytics, SQL
- Projects: none
- Certifications: none
- Observation: missing PM/product taxonomy.

### Cloud Engineer
- Roles: none
- Skills: AWS, Azure, CI/CD, Docker, GCP, Kubernetes
- Projects: none
- Certifications: none
- Observation: direct skill extraction works, but no cloud role model.

### Cybersecurity Analyst
- Roles: none
- Skills: Python
- Projects: none
- Certifications: none
- Observation: missing security taxonomy.

### Frontend Developer
- Roles: none
- Skills: APIs, JavaScript, React
- Projects: none
- Certifications: none
- Observation: missing frontend taxonomy despite clear JD terms.

### Quantitative Analyst
- Roles: Machine Learning Engineer, ML Engineer
- Skills: Python, Machine Learning, Scikit-learn, TensorFlow, PyTorch, Pandas, NumPy, Statistics, Analytics, SQL
- Projects: model, prediction, classification, training, feature engineering
- Certifications: Machine Learning, Data Science, AI
- Observation: over-routed to ML because the JD contains machine learning.

### Student Intern
- Roles: none
- Skills: Analytics, Excel, Git, Python, SQL
- Projects: none
- Certifications: none
- Observation: missing entry-level/intern taxonomy.

### Career Switcher
- Roles: none
- Skills: Analytics, Excel, Power BI, Python, SQL
- Projects: none
- Certifications: none
- Observation: missing career-transition taxonomy and gap model.

## Repeated Outputs

Repeated score pattern detected:
- AI Product Manager: 68.00
- Cybersecurity Analyst: 68.00
- Student Intern: 68.00
- Career Switcher: 68.00

Cause:
- Unsupported roles fall back to direct skill extraction.
- Empty project/certification targets are scored as fully satisfied.
- Reasoning text is identical across all scenarios.

## Score Inflation

Inflation detected in unsupported roles:
- Cybersecurity Analyst scores 68 with only Python matched.
- AI Product Manager scores 68 with only Analytics and SQL matched.
- Student Intern and Career Switcher score 68 with no missing skills.

Root cause:
- Missing taxonomy means the system has too few required dimensions.
- Optional target categories currently contribute perfect scores when empty.

## Hallucinated Or Overstated Skills

No direct hallucinated matched skills were observed; matched skills came from resume/JD text or taxonomy.

However, some strengths are overstated:
- `Analytics dashboard project experience` can appear when the evidence is generic analytics/project text, not necessarily a true dashboard.
- Quantitative Analyst inherits ML Engineer gaps such as MLOps and TensorFlow/PyTorch even when quant finance skills would be more relevant.

## Generic Explanations

Reasoning is currently repeated:

`Score combines semantic similarity, skill overlap, project relevance, and certification relevance.`

This is accurate as a scoring explanation but weak as candidate-facing reasoning. It does not explain why the candidate fits each specific role.

## Overfitting To Data Analysis

Partial overfitting detected.

Strong coverage:
- Data Analyst
- Formula 1 Data Analyst, though domain-specific telemetry terms are not modeled

Adjacent-role leakage:
- Data Scientist and Quantitative Analyst are routed through ML Engineer when machine learning appears.
- AI Product Manager receives analytics-only treatment.

Unsupported-role weakness:
- Cloud, Cybersecurity, Frontend, Student, Career Switcher lack proper role taxonomies.

## Failure Cases

1. **Unsupported role inflation**
   - AI Product Manager, Cybersecurity Analyst, Student Intern, and Career Switcher get medium scores despite thin role modeling.

2. **Repeated score artifact**
   - Multiple unsupported roles produce exactly `68.00`, indicating formula behavior rather than true semantic discrimination.

3. **Generic reasoning**
   - Reasoning quality is not role-specific.

4. **Domain specialization gap**
   - Formula 1 Data Analyst does not include telemetry, motorsport, lap time analysis, race strategy, or time-series signals in the expanded profile.

5. **Role misclassification**
   - Data Scientist and Quantitative Analyst are mapped to ML Engineer.

6. **Missing frontend/security/cloud taxonomy**
   - Direct keyword extraction is not enough for production-grade Smart Match.

## Final Verdict

Dynamic: **PARTIAL**

Readiness score: **58/100**

Smart Match now works for the explicitly modeled Data Analyst, ML Engineer, and Backend paths, and it has reasonable partial signal for adjacent technical roles. It does not yet truly generalize across arbitrary job descriptions. The next quality sprint should expand taxonomy coverage, penalize unsupported profiles, make empty dimensions neutral instead of perfect, and generate role-specific reasoning.
