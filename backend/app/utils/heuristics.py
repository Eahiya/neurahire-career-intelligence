# backend/app/utils/heuristics.py
# ============================================================
# Centralized Heuristics & Constants
# Contains AI fallback roles, tuning parameters, and rules
# ============================================================

ROLE_BUCKETS = {
    "data": {
        "keywords": ["data analyst", "data analysis", "bi analyst", "analytics"],
        "improvements": [
            {"title": "Quantify your insights", "description": "Use KPIs, revenue impact, and trend metrics to demonstrate the business value of your analyses.", "impact": "High", "difficulty": "Easy", "time": "30 minutes"},
            {"title": "Highlight your tool stack", "description": "Surface SQL, Python, Power BI, Tableau, and Pandas prominently in your skills and project sections.", "impact": "High", "difficulty": "Easy", "time": "15 minutes"},
            {"title": "Showcase dashboards and reports", "description": "Mention specific dashboards built, stakeholder audiences served, and decisions influenced.", "impact": "Medium", "difficulty": "Medium", "time": "1 hour"},
            {"title": "Explain data-to-decision pipeline", "description": "Describe how your analysis directly influenced business strategy or operational changes.", "impact": "High", "difficulty": "Medium", "time": "45 minutes"},
        ],
        "keywords_list": ["SQL", "Python", "Tableau", "Power BI", "Excel", "Pandas", "DAX", "ETL", "KPIs"],
        "reasoning": "Data Analyst roles are highly competitive. Recruiters screen for quantified business impact, tool proficiency, and the ability to tell stories with data.",
        "market_signals": ["SQL proficiency", "Python for data analysis", "Business intelligence tools", "Storytelling with data"],
        "score": 82,
    },
    "data_scientist": {
        "keywords": ["data scientist", "data science"],
        "improvements": [
            {"title": "Demonstrate model ownership end-to-end", "description": "Show your involvement from data collection and feature engineering through training, evaluation, and deployment.", "impact": "High", "difficulty": "Medium", "time": "1 hour"},
            {"title": "Add evaluation metrics", "description": "Cite specific metrics like accuracy, F1, AUC-ROC, RMSE, or precision/recall for each model you've built.", "impact": "High", "difficulty": "Easy", "time": "20 minutes"},
            {"title": "Highlight experimentation culture", "description": "Mention A/B testing, hypothesis-driven experimentation, and how you validated model performance in production.", "impact": "High", "difficulty": "Medium", "time": "45 minutes"},
            {"title": "Showcase statistical depth", "description": "Include statistical techniques like regression, Bayesian inference, or causal analysis to signal senior-level thinking.", "impact": "Medium", "difficulty": "Hard", "time": "2 hours"},
        ],
        "keywords_list": ["Python", "Statistics", "Machine Learning", "Experimentation", "Tableau", "MLOps", "SQL", "TensorFlow", "PyTorch", "Scikit-learn"],
        "reasoning": "Profiles targeting Data Scientist roles perform substantially better when measurable business impact and experimentation ownership are clearly demonstrated. Recruiters prioritize candidates who bridge research and production.",
        "market_signals": ["Python", "SQL", "ML frameworks", "Statistical modeling", "A/B testing", "MLOps"],
        "score": 88,
    },
    "ml": {
        "keywords": ["machine learning", " ml ", "artificial intelligence", "ai engineer"],
        "improvements": [
            {"title": "Specify algorithms and architectures", "description": "Name the specific ML algorithms, neural network architectures, or ensemble methods you've used.", "impact": "High", "difficulty": "Easy", "time": "20 minutes"},
            {"title": "Add deployment experience", "description": "Mention model serving, REST APIs, containerization, or cloud deployment (SageMaker, Vertex AI, etc.).", "impact": "High", "difficulty": "Medium", "time": "45 minutes"},
            {"title": "Quantify model performance", "description": "State exact metrics with baselines — 'improved model accuracy from 72% to 91%' is far more compelling than 'built ML models'.", "impact": "High", "difficulty": "Easy", "time": "30 minutes"},
            {"title": "Show production scale", "description": "Mention how many inference requests per day, dataset sizes, or latency requirements your models handle.", "impact": "Medium", "difficulty": "Medium", "time": "30 minutes"},
        ],
        "keywords_list": ["PyTorch", "TensorFlow", "Scikit-learn", "MLOps", "CUDA", "Transformers", "LangChain", "Vector DBs", "Python"],
        "reasoning": "ML Engineer roles demand proof of production-grade experience. Academic projects matter less than demonstrated ability to ship models at scale.",
        "market_signals": ["LLM fine-tuning", "MLOps pipelines", "GPU computing", "Model serving APIs", "RAG systems"],
        "score": 85,
    },
    "backend": {
        "keywords": ["backend", "server-side", "api developer", "backend engineer", "backend developer"],
        "improvements": [
            {"title": "Highlight API design patterns", "description": "Mention REST, GraphQL, gRPC, authentication flows (JWT/OAuth), and rate limiting strategies.", "impact": "High", "difficulty": "Easy", "time": "30 minutes"},
            {"title": "Show database architecture skills", "description": "Discuss schema design, query optimization, indexing strategies, and your experience with SQL/NoSQL.", "impact": "High", "difficulty": "Medium", "time": "45 minutes"},
            {"title": "Add CI/CD and testing", "description": "Include unit testing, integration testing, and CI/CD pipelines — recruiters look for engineering maturity.", "impact": "Medium", "difficulty": "Easy", "time": "20 minutes"},
            {"title": "Quantify system performance", "description": "Mention throughput, latency, uptime SLAs, or request volumes your systems handle.", "impact": "High", "difficulty": "Medium", "time": "30 minutes"},
        ],
        "keywords_list": ["Python", "Node.js", "FastAPI", "Django", "PostgreSQL", "Redis", "Docker", "REST API", "Microservices"],
        "reasoning": "Backend roles demand system design thinking. Recruiters favor candidates who demonstrate scalability, reliability, and clean API design over those who only list languages.",
        "market_signals": ["Cloud-native backends", "Microservices", "GraphQL", "Async processing", "Observability"],
        "score": 83,
    },
    "frontend": {
        "keywords": ["frontend", "ui developer", "web developer", "frontend engineer"],
        "improvements": [
            {"title": "Lead with performance wins", "description": "Cite specific Core Web Vitals improvements, bundle size reductions, or rendering optimizations.", "impact": "High", "difficulty": "Medium", "time": "45 minutes"},
            {"title": "Highlight modern framework depth", "description": "Go beyond listing React/Vue/Angular — specify state management, SSR/SSG, hooks, and optimization patterns.", "impact": "High", "difficulty": "Easy", "time": "30 minutes"},
            {"title": "Add accessibility and UX ownership", "description": "Mention WCAG compliance, ARIA implementation, and user testing involvement.", "impact": "Medium", "difficulty": "Easy", "time": "20 minutes"},
            {"title": "Link live portfolio", "description": "A live, high-quality portfolio dramatically improves recruiter conversion rates for frontend roles.", "impact": "High", "difficulty": "Medium", "time": "1 week"},
        ],
        "keywords_list": ["React", "TypeScript", "Next.js", "Vite", "TailwindCSS", "Framer Motion", "CSS", "Web Performance", "Accessibility"],
        "reasoning": "Frontend hiring is highly visual. Recruiters expect candidates to demonstrate product thinking, performance awareness, and polished UI craft — not just framework knowledge.",
        "market_signals": ["React ecosystem", "TypeScript", "Next.js SSR", "Component libraries", "Web performance"],
        "score": 81,
    },
    "devops": {
        "keywords": ["devops", "cloud engineer", "sre", "platform engineer", "infrastructure"],
        "improvements": [
            {"title": "Demonstrate IaC proficiency", "description": "Highlight Terraform, Pulumi, or CloudFormation usage — especially for production infrastructure.", "impact": "High", "difficulty": "Medium", "time": "45 minutes"},
            {"title": "Show reliability engineering", "description": "Mention SLOs, SLAs, incident response, runbooks, and on-call experience.", "impact": "High", "difficulty": "Medium", "time": "45 minutes"},
            {"title": "Quantify CI/CD pipeline impact", "description": "State deployment frequency improvements, rollback capability, or build time reductions.", "impact": "High", "difficulty": "Easy", "time": "30 minutes"},
            {"title": "Surface observability work", "description": "Mention Prometheus, Grafana, Datadog, or OpenTelemetry implementations and what you measured.", "impact": "Medium", "difficulty": "Medium", "time": "30 minutes"},
        ],
        "keywords_list": ["Kubernetes", "Docker", "Terraform", "AWS", "GCP", "CI/CD", "Prometheus", "Helm", "Linux"],
        "reasoning": "DevOps and SRE roles are evaluated on reliability track record. Recruiters look for candidates who have owned incidents, improved deployment velocity, and reduced MTTR.",
        "market_signals": ["Platform engineering", "GitOps", "FinOps", "Security-as-code", "Service mesh"],
        "score": 84,
    },
    "product": {
        "keywords": ["product manager", "product owner", "pm ", "senior pm"],
        "improvements": [
            {"title": "Lead with product metrics", "description": "Quantify outcomes: DAU/MAU growth, revenue impact, conversion rate improvements, or churn reduction.", "impact": "High", "difficulty": "Easy", "time": "30 minutes"},
            {"title": "Show cross-functional leadership", "description": "Describe how you aligned engineering, design, and business stakeholders on complex product decisions.", "impact": "High", "difficulty": "Medium", "time": "45 minutes"},
            {"title": "Include discovery process", "description": "Mention user research methods, customer interviews, or data-driven discovery that shaped your roadmap.", "impact": "Medium", "difficulty": "Medium", "time": "1 hour"},
            {"title": "Add PRD or case study links", "description": "Concrete artifacts (PRDs, case studies, shipped features) demonstrate PM craft more than job descriptions.", "impact": "High", "difficulty": "Hard", "time": "1 week"},
        ],
        "keywords_list": ["Roadmapping", "OKRs", "User Research", "A/B Testing", "Stakeholder Management", "Agile", "PRD", "Go-to-Market"],
        "reasoning": "Product Manager hiring is outcome-driven. Recruiters filter heavily for measurable product impact and evidence of structured problem-solving frameworks.",
        "market_signals": ["AI product experience", "Growth metrics", "API products", "Platform thinking", "Data literacy"],
        "score": 80,
    },
    "generic": {
        "keywords": [],
        "improvements": [
            {"title": "Quantify every achievement", "description": "Replace duty descriptions with measurable outcomes: percentages, dollar amounts, team sizes, or time savings.", "impact": "High", "difficulty": "Easy", "time": "1 hour"},
            {"title": "Align summary with role", "description": "Write a role-specific professional summary that mirrors the job description's language and priorities.", "impact": "High", "difficulty": "Easy", "time": "30 minutes"},
            {"title": "Add ATS keywords strategically", "description": "Identify the top 10 keywords from the job description and ensure they appear naturally in your resume.", "impact": "High", "difficulty": "Easy", "time": "20 minutes"},
            {"title": "Include real-world projects", "description": "Add 2–3 portfolio projects, internships, or case studies with measurable outcomes.", "impact": "Medium", "difficulty": "Hard", "time": "1 week"},
        ],
        "keywords_list": ["Leadership", "Problem Solving", "Communication", "Project Management", "Stakeholder Alignment"],
        "reasoning": "Regardless of role, recruiters consistently prioritize candidates who can demonstrate impact through quantified achievements and role-aligned language.",
        "market_signals": ["Cross-functional collaboration", "Data-driven decision making", "Remote work", "Continuous learning"],
        "score": 75,
    },
}
