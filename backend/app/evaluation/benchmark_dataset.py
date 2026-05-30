# backend/app/evaluation/benchmark_dataset.py

BENCHMARK_DATASET = {
    "fresh_graduate": {
        "text": """
        John Doe
        john.doe@example.com
        EDUCATION:
        BS in Computer Science, State University, 2022-2026
        TECHNICAL SKILLS:
        HTML, CSS, JavaScript, React, Python, Git
        EXPERIENCE:
        Intern, Tech Solutions (June 2025 - August 2025)
        - Assisted with building frontend web pages using HTML, CSS, JavaScript, and React.
        """,
        "expected_skills": ["javascript", "react", "html", "css", "python", "git"],
        "expected_role": "frontend",
        "expected_years_experience": 0.2,
        "expected_score_range": (30, 60),
        "expected_missing_gaps": ["typescript", "tailwind", "next.js"],
        "job_description": "Frontend Engineer with React, JavaScript, TypeScript, Tailwind experience."
    },
    "career_switcher": {
        "text": """
        Jane Smith
        jane.smith@example.com
        SUMMARY:
        Dynamic former Sales Manager with 5 years of client success experience, transitioning into Software Engineering.
        TECHNICAL SKILLS:
        Python, Django, SQL, Git
        EXPERIENCE:
        Sales Representative, Retail Corp (2018 - 2023)
        - Managed accounts and hit sales targets.
        Junior Backend Developer, Self-Employed (2024 - Present)
        - Built simple backend web applications with Python and Django.
        """,
        "expected_skills": ["python", "django", "sql", "git"],
        "expected_role": "Backend",
        "expected_years_experience": 2.0,
        "expected_score_range": (40, 70),
        "expected_missing_gaps": ["docker", "postgresql", "redis", "apis"],
        "job_description": "Backend Engineer with Python, Django, SQL, PostgreSQL, Docker."
    },
    "data_analyst": {
        "text": """
        Alice Johnson
        alice.j@example.com
        EXPERIENCE:
        Data Analyst, Insight Corp (2023 - Present)
        - Extracted data using SQL, performed data analysis in Python using Pandas and Numpy.
        - Created dashboards in Tableau to display visual reports.
        SKILLS:
        Python, SQL, Tableau, Pandas, Numpy, Excel, Statistics
        """,
        "expected_skills": ["python", "sql", "tableau", "pandas", "numpy", "statistics"],
        "expected_role": "Data Analyst",
        "expected_years_experience": 3.0,
        "expected_score_range": (60, 88),
        "expected_missing_gaps": ["powerbi", "r", "spark"],
        "job_description": "Data Analyst proficient in SQL, Python, Pandas, Tableau, and Excel."
    },
    "ml_engineer": {
        "text": """
        Bob Miller
        bob.ml@example.com
        EXPERIENCE:
        Machine Learning Engineer, AI Solutions (2022 - Present)
        - Designed and deployed Deep Learning models.
        - Deployed Machine Learning algorithms using PyTorch and Scikit-learn.
        SKILLS:
        Machine Learning, Deep Learning, NLP, PyTorch, Scikit-learn, Python, SQL, Git
        """,
        "expected_skills": ["machine learning", "deep learning", "nlp", "pytorch", "scikit-learn", "python", "sql", "git"],
        "expected_role": "ML Engineer",
        "expected_years_experience": 4.0,
        "expected_score_range": (65, 88),
        "expected_missing_gaps": ["tensorflow", "docker", "kubernetes", "aws"],
        "job_description": "Machine Learning Engineer with deep learning, PyTorch, Scikit-learn, NLP experience."
    },
    "backend_engineer": {
        "text": """
        Charlie Dev
        charlie@example.com
        EXPERIENCE:
        Backend Engineer, Cloud Systems (2021 - Present)
        - Developed robust REST APIs using FastAPI, Python, and Node.js.
        - Maintained database layer with PostgreSQL and Redis.
        - Utilized Docker and Git for development and versioning.
        SKILLS:
        Python, Node.js, FastAPI, PostgreSQL, Redis, Docker, Git, Linux
        """,
        "expected_skills": ["python", "node.js", "fastapi", "postgresql", "redis", "docker", "git", "linux"],
        "expected_role": "Backend",
        "expected_years_experience": 5.0,
        "expected_score_range": (70, 88),
        "expected_missing_gaps": ["kubernetes", "aws", "ci/cd", "microservices"],
        "job_description": "Backend Developer with Python, Node.js, FastAPI, PostgreSQL, Redis, Docker, Git."
    },
    "cybersecurity": {
        "text": """
        Diana Secure
        diana@example.com
        EXPERIENCE:
        Security Analyst, SafeNet (2023 - Present)
        - Performed penetration testing and vulnerability scans.
        - Monitored network traffic using Wireshark and evaluated security against OWASP Top 10.
        SKILLS:
        Cybersecurity, Penetration Testing, OWASP, Wireshark, Linux, Bash, Networking
        """,
        "expected_skills": ["cybersecurity", "penetration testing", "owasp", "wireshark", "linux", "bash", "networking"],
        "expected_role": "Cybersecurity",
        "expected_years_experience": 3.0,
        "expected_score_range": (60, 88),
        "expected_missing_gaps": ["docker", "cloud security", "siem"],
        "job_description": "Cybersecurity Analyst skilled in Penetration Testing, OWASP, Wireshark, and Linux."
    },
    "senior_engineer": {
        "text": """
        Edward Architect
        edward@example.com
        EXPERIENCE:
        Principal Software Engineer, Enterprise Solutions (2016 - Present)
        - Spearheaded system design of scalable microservices in AWS using Kubernetes and Docker.
        - Led a team of 15 backend developers, mentoring junior and senior developers.
        SKILLS:
        System Design, Kubernetes, Docker, AWS, microservices, Leadership, Python, Java, SQL, Git
        """,
        "expected_skills": ["system design", "kubernetes", "docker", "aws", "microservices", "leadership", "python", "java", "sql", "git"],
        "expected_role": "default",
        "expected_years_experience": 10.0,
        "expected_score_range": (75, 88),
        "expected_missing_gaps": ["terraform", "ci/cd", "prometheus"],
        "job_description": "Senior Software Architect with system design, microservices, AWS, Docker, Kubernetes experience."
    },
    "keyword_stuffed_resume": {
        "text": """
        Stuffer McStuff
        python python python SQL SQL SQL AWS AWS AWS GCP GCP GCP java java java React React React Docker Docker Docker Git Git Git
        I love python python SQL SQL. I am the best python developer. AWS GCP java React Docker Git.
        """,
        "expected_skills": ["python", "sql", "aws", "gcp", "java", "react", "docker", "git"],
        "expected_role": "default",
        "expected_years_experience": 0.0,
        "expected_score_range": (0, 88),
        "expected_missing_gaps": [],
        "job_description": "React and Python developer with AWS, SQL, and Docker skills."
    },
    "minimal_resume": {
        "text": "Software developer seeking role.",
        "expected_skills": [],
        "expected_role": "default",
        "expected_years_experience": 0.0,
        "expected_score_range": (0, 40),
        "expected_missing_gaps": [],
        "job_description": "Software developer with React, Python, SQL skills."
    },
    "messy_multi_column": {
        "text": "Left Column Header Right Column Header Left Column",
        "expected_skills": [],
        "expected_role": "default",
        "expected_years_experience": 0.0,
        "expected_score_range": (0, 50),
        "expected_missing_gaps": [],
        "job_description": "Software engineer."
    },
    "scanned_image_resume": {
        "text": "IMAGE_BASED_RESUME_WARNING",
        "expected_skills": [],
        "expected_role": "default",
        "expected_years_experience": 0.0,
        "expected_score_range": (0, 0),
        "expected_missing_gaps": [],
        "job_description": "Software engineer."
    },
    "long_executive_resume": {
        "text": "Python Developer " * 600,
        "expected_skills": ["python"],
        "expected_role": "default",
        "expected_years_experience": 0.0,
        "expected_score_range": (0, 75),
        "expected_missing_gaps": [],
        "job_description": "Python Developer needed for rapid prototyping."
    }
}
