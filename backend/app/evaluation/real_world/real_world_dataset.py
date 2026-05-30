# backend/app/evaluation/real_world/real_world_dataset.py
"""
Real-World Diverse Evaluation Corpus v1.0
-----------------------------------------
Contains 50 distinct realistic resumes representing fresh graduates, career switchers,
specialists, managers, executives, interns, messy PDFs, and scanned styles.
"""

REAL_WORLD_DATASET = [
    # === 1. FRESH GRADUATES ===
    {
        "name": "fresh_grad_1",
        "category": "Fresh Graduates",
        "text": "Recent CS Graduate. BS in Computer Science, 2025. Academic projects: Web app using Python and Flask. Skills: Python, Flask, HTML, CSS.",
        "expected_skills": ["python", "flask", "html", "css"],
        "expected_roles": ["general", "backend developer"],
        "expected_years_experience": 0.0,
        "expected_score_range": (15, 55),
        "job_description": "Backend Developer with Python, Flask, Docker experience.",
        "notes": "Standard fresh graduate with small academic projects."
    },
    {
        "name": "fresh_grad_2_weak",
        "category": "Fresh Graduates",
        "text": "High school graduate seeking entry-level opportunity. No professional experience. Hard worker.",
        "expected_skills": [],
        "expected_roles": ["general"],
        "expected_years_experience": 0.0,
        "expected_score_range": (0, 25),
        "job_description": "Software Engineer with Python and SQL.",
        "notes": "Extremely weak profile, minimal text."
    },
    {
        "name": "fresh_grad_3_strong",
        "category": "Fresh Graduates",
        "text": "B.S. in Computer Engineering from Stanford, GPA 3.9. Software Engineering Intern at Google. Projects: Distributed systems in Go, cloud apps on AWS. Skills: Go, Python, AWS, Docker.",
        "expected_skills": ["python", "aws", "docker"],
        "expected_roles": ["general", "backend developer"],
        "expected_years_experience": 0.5,
        "expected_score_range": (40, 80),
        "job_description": "Cloud Developer with Python, AWS, Docker.",
        "notes": "Highly competitive graduate with internship experience."
    },
    {
        "name": "fresh_grad_4_messy",
        "category": "Fresh Graduates",
        "text": "John Doe - resume - fresh.grad@email.com\nSkills:\nJava, Python, Javascript, React\nEDUCATION:\nState Uni (2021-2025)\nPROJECTS:\n* Made a react site\n* Python script to clean data",
        "expected_skills": ["java", "python", "javascript", "react"],
        "expected_roles": ["general", "frontend developer", "backend developer"],
        "expected_years_experience": 0.0,
        "expected_score_range": (20, 60),
        "job_description": "Frontend Developer with React, Javascript, HTML.",
        "notes": "Messy formatting with plain list blocks."
    },
    {
        "name": "fresh_grad_5_scanned",
        "category": "Fresh Graduates",
        "text": "[IMAGE OR SCANNED LAYOUT]\nName: Sarah Lee\nGraduated: June 2025\nMajor: Information Systems\nSkills: SQL, Tableau, Excel, Python\nSeeking: Data Analyst role",
        "expected_skills": ["sql", "tableau", "python"],
        "expected_roles": ["general", "data analyst"],
        "expected_years_experience": 0.0,
        "expected_score_range": (15, 55),
        "job_description": "Junior Data Analyst with SQL, Tableau, Python.",
        "notes": "Simulated scanned resume parsed text."
    },

    # === 2. CAREER SWITCHERS ===
    {
        "name": "career_switcher_1",
        "category": "Career Switchers",
        "text": "Former retail store manager with 5 years experience in sales and customer service. Transitioned to tech, completed Bootcamp in 2025. Skills: Javascript, React, Node.js, SQL.",
        "expected_skills": ["javascript", "react", "node.js", "sql"],
        "expected_roles": ["general", "frontend developer"],
        "expected_years_experience": 1.0,
        "expected_score_range": (20, 60),
        "job_description": "Full Stack Developer with Javascript, React, Node.js, SQL.",
        "notes": " bootcamp graduate transitioning from retail."
    },
    {
        "name": "career_switcher_2_culinary",
        "category": "Career Switchers",
        "text": "Culinary Chef with 7 years kitchen experience. Transitioning into software engineering. Finished Web Dev course in Python and Django. Skills: Python, Django, SQL.",
        "expected_skills": ["python", "django", "sql"],
        "expected_roles": ["general"],
        "expected_years_experience": 0.5,
        "expected_score_range": (10, 45),
        "job_description": "Backend Developer with Python, Django, SQL.",
        "notes": "Culinary switcher with strong primary non-tech domain."
    },
    {
        "name": "career_switcher_3_finance",
        "category": "Career Switchers",
        "text": "Financial Analyst with 4 years experience in excel modeling and auditing. Completed Data Science course. Skills: Python, Pandas, SQL, Tableau, R.",
        "expected_skills": ["python", "pandas", "sql", "tableau"],
        "expected_roles": ["general", "data analyst"],
        "expected_years_experience": 2.0,
        "expected_score_range": (30, 70),
        "job_description": "Data Analyst with SQL, Tableau, Python.",
        "notes": "Finance professional shifting to data analysis."
    },
    {
        "name": "career_switcher_4_medical",
        "category": "Career Switchers",
        "text": "Registered Nurse with 6 years experience in hospital clinical care. Decided to learn cybersecurity. Self-taught Wireshark, Linux, and network security basics.",
        "expected_skills": ["wireshark", "linux", "networking"],
        "expected_roles": ["general"],
        "expected_years_experience": 0.5,
        "expected_score_range": (5, 40),
        "job_description": "Cybersecurity Analyst with Wireshark, Linux, networking experience.",
        "notes": "Clinical nurse switcher with minor security self-learning."
    },
    {
        "name": "career_switcher_5_marketing",
        "category": "Career Switchers",
        "text": "Marketing Director with 8 years experience in digital marketing campaigns. Switcher seeking Product Manager roles. Managed cross-functional teams and Agile sprints. Skills: Agile, Scrum, Jira.",
        "expected_skills": ["agile", "scrum", "jira"],
        "expected_roles": ["general", "product manager"],
        "expected_years_experience": 3.0,
        "expected_score_range": (30, 75),
        "job_description": "Product Manager with Agile, Scrum, Jira.",
        "notes": "Marketing leader shifting to product management."
    },

    # === 3. DATA ANALYSTS ===
    {
        "name": "data_analyst_1",
        "category": "Data Analysts",
        "text": "Data Analyst with 3 years experience. Leveraged SQL and Tableau to build executive business dashboards. Skills: SQL, Tableau, Excel, Python, Pandas.",
        "expected_skills": ["sql", "tableau", "python", "pandas"],
        "expected_roles": ["data analyst"],
        "expected_years_experience": 3.0,
        "expected_score_range": (40, 85),
        "job_description": "Data Analyst with SQL, Tableau, Python.",
        "notes": "Standard mid-level Data Analyst."
    },
    {
        "name": "data_analyst_2_senior",
        "category": "Data Analysts",
        "text": "Senior Data Analyst with 6 years experience. Led a team of analysts, optimized SQL warehouse queries, built ETL pipelines using Python and Airflow. Skills: SQL, Python, Pandas, Airflow, Tableau, PowerBI.",
        "expected_skills": ["sql", "python", "pandas", "tableau", "powerbi"],
        "expected_roles": ["data analyst"],
        "expected_years_experience": 6.0,
        "expected_score_range": (50, 88),
        "job_description": "Senior Data Analyst with SQL, Python, Tableau, PowerBI.",
        "notes": "Senior Data Analyst with SQL performance tuning expertise."
    },
    {
        "name": "data_analyst_3_weak",
        "category": "Data Analysts",
        "text": "Data Entry clerk with 1 year experience typing data into Excel spreadsheets. Seeking transition.",
        "expected_skills": [],
        "expected_roles": ["general", "data analyst"],
        "expected_years_experience": 1.0,
        "expected_score_range": (5, 30),
        "job_description": "Data Analyst with SQL and Python.",
        "notes": "Very weak entry analyst candidate."
    },
    {
        "name": "data_analyst_4_messy",
        "category": "Data Analysts",
        "text": "RESUME - JANE SMITH\nEXPERIENCE:\n2022-Pres: Analyst at TechCorp\n- SQL data pulls\n- Python scripting\n- Tableau visualizations\nSkills: SQL, Python, Tableau",
        "expected_skills": ["sql", "python", "tableau"],
        "expected_roles": ["data analyst"],
        "expected_years_experience": 4.0,
        "expected_score_range": (35, 75),
        "job_description": "Data Analyst with SQL, Python, Tableau.",
        "notes": "Messy formatting with plain list blocks."
    },
    {
        "name": "data_analyst_5_bi",
        "category": "Data Analysts",
        "text": "BI Developer with 4 years experience. Specialized in data warehouse modeling and PowerBI dashboards. Skills: SQL, PowerBI, Tableau, Excel, Data Warehousing.",
        "expected_skills": ["sql", "powerbi", "tableau"],
        "expected_roles": ["data analyst"],
        "expected_years_experience": 4.0,
        "expected_score_range": (40, 80),
        "job_description": "Business Intelligence Analyst with SQL, PowerBI, Tableau.",
        "notes": "BI-focused data analyst."
    },

    # === 4. ML ENGINEERS ===
    {
        "name": "ml_engineer_1",
        "category": "ML Engineers",
        "text": "Machine Learning Engineer with 3 years experience. Developed deep learning models in PyTorch and deployed them on AWS. Skills: Python, PyTorch, TensorFlow, Scikit-learn, AWS.",
        "expected_skills": ["python", "pytorch", "tensorflow", "scikit-learn", "aws"],
        "expected_roles": ["machine learning engineer", "research scientist"],
        "expected_years_experience": 3.0,
        "expected_score_range": (45, 88),
        "job_description": "ML Engineer with Python, PyTorch, AWS experience.",
        "notes": "Solid ML engineer with deep learning expertise."
    },
    {
        "name": "ml_engineer_2_senior",
        "category": "ML Engineers",
        "text": "Senior ML Engineer with 7 years experience. Built NLP and computer vision systems. Led ML Platform teams, deployed pipelines using Kubernetes. Skills: Python, PyTorch, Kubernetes, Docker, AWS, Spark.",
        "expected_skills": ["python", "pytorch", "kubernetes", "docker", "aws"],
        "expected_roles": ["machine learning engineer", "research scientist"],
        "expected_years_experience": 7.0,
        "expected_score_range": (55, 88),
        "job_description": "Senior Machine Learning Engineer with Python, PyTorch, AWS, Kubernetes.",
        "notes": "Highly qualified senior ML Engineer."
    },
    {
        "name": "ml_engineer_3_weak",
        "category": "ML Engineers",
        "text": "CS Student who ran a PyTorch tutorial on MNIST dataset. Wants to be ML Researcher.",
        "expected_skills": ["pytorch"],
        "expected_roles": ["general", "machine learning engineer"],
        "expected_years_experience": 0.0,
        "expected_score_range": (5, 35),
        "job_description": "ML Engineer with Python, PyTorch.",
        "notes": "Extremely weak candidate with no actual production experience."
    },
    {
        "name": "ml_engineer_4_two_column",
        "category": "ML Engineers",
        "text": "Dr. Alex Carter | ML Research\nSkills:\nPython, PyTorch, Scikit-learn\nEXPERIENCE:\nResearch Scientist - 2021-Pres\n- Built LLM pipelines\n- Fine-tuned transformer models",
        "expected_skills": ["python", "pytorch", "scikit-learn"],
        "expected_roles": ["machine learning engineer", "research scientist"],
        "expected_years_experience": 5.0,
        "expected_score_range": (45, 85),
        "job_description": "ML Researcher with Python, PyTorch, LLMs.",
        "notes": "Two-column PDF style parsed text."
    },
    {
        "name": "ml_engineer_5_data_sci",
        "category": "ML Engineers",
        "text": "Data Scientist with 4 years experience. Developed predictive machine learning models in Python and Scikit-learn. Skills: Python, Scikit-learn, SQL, Pandas, Tableau.",
        "expected_skills": ["python", "scikit-learn", "sql", "pandas", "tableau"],
        "expected_roles": ["machine learning engineer", "data analyst"],
        "expected_years_experience": 4.0,
        "expected_score_range": (40, 80),
        "job_description": "Data Scientist with Python, Scikit-learn, SQL.",
        "notes": "Classic data science specialist."
    },

    # === 5. BACKEND ENGINEERS ===
    {
        "name": "backend_engineer_1",
        "category": "Backend Engineers",
        "text": "Backend Engineer with 4 years experience. Engineered microservices in Python, Django, and deployed on Docker. Skills: Python, Django, Flask, PostgreSQL, Docker, Redis.",
        "expected_skills": ["python", "django", "flask", "postgresql", "docker", "redis"],
        "expected_roles": ["backend developer"],
        "expected_years_experience": 4.0,
        "expected_score_range": (45, 88),
        "job_description": "Backend Developer with Python, Django, PostgreSQL, Docker.",
        "notes": "Standard mid-level backend developer."
    },
    {
        "name": "backend_engineer_2_senior",
        "category": "Backend Engineers",
        "text": "Senior Backend Engineer with 8 years experience. Scaled high-throughput services. Designed PostgreSQL databases, microservice architectures using Kubernetes. Skills: Python, Go, PostgreSQL, Docker, Kubernetes, AWS, Kafka.",
        "expected_skills": ["python", "postgresql", "docker", "kubernetes", "aws", "kafka"],
        "expected_roles": ["backend developer"],
        "expected_years_experience": 8.0,
        "expected_score_range": (55, 88),
        "job_description": "Senior Backend Developer with Python, PostgreSQL, AWS, Docker, Kubernetes.",
        "notes": "High-caliber senior backend architect."
    },
    {
        "name": "backend_engineer_3_weak",
        "category": "Backend Engineers",
        "text": "Junior developer with 6 months experience updating small WordPress plugins. Knows HTML.",
        "expected_skills": ["html"],
        "expected_roles": ["general", "backend developer"],
        "expected_years_experience": 0.5,
        "expected_score_range": (5, 30),
        "job_description": "Backend Developer with Python, SQL.",
        "notes": "Extremely weak developer with no backend skills."
    },
    {
        "name": "backend_engineer_4_two_column",
        "category": "Backend Engineers",
        "text": "SOPHIE CHEN | BACKEND\nSkills:\nPython, Django, PostgreSQL, Git\nEXPERIENCE:\n2022-Pres: Backend Engineer at TechSoft\n- Maintained REST APIs",
        "expected_skills": ["python", "django", "postgresql", "git"],
        "expected_roles": ["backend developer"],
        "expected_years_experience": 4.0,
        "expected_score_range": (40, 80),
        "job_description": "Backend Developer with Python, Django, PostgreSQL.",
        "notes": "Two-column resume representation."
    },
    {
        "name": "backend_engineer_5_cloud",
        "category": "Backend Engineers",
        "text": "Cloud Engineer with 5 years experience. Specialized in Python, Docker, and Kubernetes on AWS. Skills: Python, Docker, Kubernetes, AWS, Terraform, Git.",
        "expected_skills": ["python", "docker", "kubernetes", "aws", "terraform", "git"],
        "expected_roles": ["backend developer"],
        "expected_years_experience": 5.0,
        "expected_score_range": (45, 85),
        "job_description": "Cloud Engineer with AWS, Docker, Kubernetes, Python.",
        "notes": "Cloud and platform-focused backend developer."
    },

    # === 6. CYBERSECURITY ===
    {
        "name": "cybersecurity_1",
        "category": "Cybersecurity",
        "text": "Cybersecurity Analyst with 3 years experience. Performed network security audits, vulnerability scanning, and incident response. Skills: Wireshark, Linux, Networking, Security, Pentesting.",
        "expected_skills": ["wireshark", "linux", "networking", "security"],
        "expected_roles": ["cybersecurity analyst"],
        "expected_years_experience": 3.0,
        "expected_score_range": (40, 80),
        "job_description": "Cybersecurity Analyst with Wireshark, Linux, Security audits.",
        "notes": "Mid-level Security Analyst."
    },
    {
        "name": "cybersecurity_2_senior",
        "category": "Cybersecurity",
        "text": "Senior Security Engineer with 7 years experience. Managed security operations, designed IAM strategies, performed advanced penetration testing. Skills: Linux, Networking, Security, Wireshark, Pentesting, AWS, Kubernetes.",
        "expected_skills": ["linux", "networking", "security", "wireshark", "aws", "kubernetes"],
        "expected_roles": ["cybersecurity analyst"],
        "expected_years_experience": 7.0,
        "expected_score_range": (50, 88),
        "job_description": "Senior Security Analyst with Wireshark, Linux, AWS Security.",
        "notes": "Highly skilled senior security professional."
    },
    {
        "name": "cybersecurity_3_weak",
        "category": "Cybersecurity",
        "text": "IT Support technician looking to do cybersecurity. Resets passwords all day.",
        "expected_skills": [],
        "expected_roles": ["general", "cybersecurity analyst"],
        "expected_years_experience": 1.0,
        "expected_score_range": (5, 30),
        "job_description": "Cybersecurity Analyst with Linux and Security tools.",
        "notes": "Weak entry candidate transitioning from IT Support."
    },
    {
        "name": "cybersecurity_4_messy",
        "category": "Cybersecurity",
        "text": "SEC RESUME\nSkills: Linux, Wireshark, Security\nEXP:\nIT Sec Analyst - 2 years\n- Monitored firewall logs\n- Scanned ports using Wireshark",
        "expected_skills": ["linux", "wireshark", "security"],
        "expected_roles": ["cybersecurity analyst"],
        "expected_years_experience": 2.0,
        "expected_score_range": (30, 70),
        "job_description": "Security Analyst with Wireshark, Linux, Security.",
        "notes": "Messy formatting with plain list blocks."
    },
    {
        "name": "cybersecurity_5_cloud",
        "category": "Cybersecurity",
        "text": "Cloud Security Specialist with 4 years experience. Integrated AWS IAM, Kubernetes security profiles, and compliance audits. Skills: AWS, Kubernetes, Linux, Security, Terraform.",
        "expected_skills": ["aws", "kubernetes", "linux", "security", "terraform"],
        "expected_roles": ["cybersecurity analyst"],
        "expected_years_experience": 4.0,
        "expected_score_range": (40, 85),
        "job_description": "Cloud Security Specialist with AWS, Kubernetes, Security.",
        "notes": "Cloud infrastructure security specialist."
    },

    # === 7. DESIGNERS ===
    {
        "name": "designer_1",
        "category": "Designers",
        "text": "UI/UX Designer with 4 years experience. Created user journeys, mockups, and interactive prototypes. Skills: Figma, Wireframing, User Research, Responsive Design.",
        "expected_skills": ["figma", "wireframing", "responsive design"],
        "expected_roles": ["general", "ui/ux designer"],
        "expected_years_experience": 4.0,
        "expected_score_range": (35, 80),
        "job_description": "UI/UX Designer with Figma, Wireframing, User Research.",
        "notes": "Standard UI/UX Designer."
    },
    {
        "name": "designer_2_senior",
        "category": "Designers",
        "text": "Senior UI/UX Designer with 8 years experience. Designed complex SaaS portals, ran usability testing labs, managed a team of designers. Skills: Figma, Wireframing, Responsive Design, User Research, A/B Testing.",
        "expected_skills": ["figma", "wireframing", "responsive design", "a/b testing"],
        "expected_roles": ["general", "ui/ux designer"],
        "expected_years_experience": 8.0,
        "expected_score_range": (45, 88),
        "job_description": "Senior Designer with Figma, User Research, A/B Testing.",
        "notes": "Highly experienced product designer."
    },
    {
        "name": "designer_3_weak",
        "category": "Designers",
        "text": "Drawing artist seeking UX designer role. Draws cartoons on ipad.",
        "expected_skills": [],
        "expected_roles": ["general", "ui/ux designer"],
        "expected_years_experience": 0.0,
        "expected_score_range": (5, 25),
        "job_description": "UI/UX Designer with Figma.",
        "notes": "Extremely weak candidate with no digital product design experience."
    },
    {
        "name": "designer_4_messy",
        "category": "Designers",
        "text": "DESIGN RESUME - MARK\nSkills: Figma, Wireframing\nEXP:\nProduct Designer - 3 years\n- Made prototypes in Figma",
        "expected_skills": ["figma", "wireframing"],
        "expected_roles": ["general", "ui/ux designer"],
        "expected_years_experience": 3.0,
        "expected_score_range": (25, 70),
        "job_description": "UI/UX Designer with Figma, Wireframing.",
        "notes": "Messy formatting with plain list blocks."
    },
    {
        "name": "designer_5_frontend",
        "category": "Designers",
        "text": "Design Engineer with 3 years experience. Bridges the gap between UI design and frontend code. Skills: Figma, HTML, CSS, Javascript, React.",
        "expected_skills": ["figma", "html", "css", "javascript", "react"],
        "expected_roles": ["general", "ui/ux designer", "frontend developer"],
        "expected_years_experience": 3.0,
        "expected_score_range": (35, 75),
        "job_description": "Frontend Designer with Figma, React, CSS.",
        "notes": "Design-focused frontend coder."
    },

    # === 8. MANAGERS ===
    {
        "name": "manager_1",
        "category": "Managers",
        "text": "Technical Project Manager with 5 years experience. Directed agile development projects, managed sprint backlogs, and stakeholder expectations. Skills: Agile, Scrum, Jira, Project Management.",
        "expected_skills": ["agile", "scrum", "jira", "project management"],
        "expected_roles": ["general", "product manager"],
        "expected_years_experience": 5.0,
        "expected_score_range": (40, 85),
        "job_description": "Technical Project Manager with Agile, Scrum, Jira, Project Management.",
        "notes": "Standard Project Manager."
    },
    {
        "name": "manager_2_senior",
        "category": "Managers",
        "text": "Senior Program Manager with 9 years experience. Led multi-million dollar software programs, managed cross-functional product roadmaps. Skills: Project Management, Agile, Scrum, Jira, Leadership.",
        "expected_skills": ["project management", "agile", "scrum", "jira", "leadership"],
        "expected_roles": ["general", "product manager"],
        "expected_years_experience": 9.0,
        "expected_score_range": (45, 88),
        "job_description": "Senior Program Manager with Agile, Jira, Leadership, Project Management.",
        "notes": "Senior strategic manager."
    },
    {
        "name": "manager_3_weak",
        "category": "Managers",
        "text": "Assistant manager at retail clothing store. Managed cashiers.",
        "expected_skills": [],
        "expected_roles": ["general"],
        "expected_years_experience": 2.0,
        "expected_score_range": (5, 30),
        "job_description": "Product Manager with Agile and Scrum.",
        "notes": "Weak candidate transitioning from retail management."
    },
    {
        "name": "manager_4_two_column",
        "category": "Managers",
        "text": "EMILY DAVIS | PM\nSkills:\nAgile, Scrum, Jira\nEXPERIENCE:\nProject Manager - 2021-Pres\n- Managed 3 software teams",
        "expected_skills": ["agile", "scrum", "jira"],
        "expected_roles": ["general", "product manager"],
        "expected_years_experience": 5.0,
        "expected_score_range": (35, 80),
        "job_description": "Project Manager with Agile, Scrum, Jira.",
        "notes": "Two-column resume layout."
    },
    {
        "name": "manager_5_product",
        "category": "Managers",
        "text": "Product Manager with 4 years experience. Defined product specifications, collaborated with design and engineering teams. Skills: Agile, Scrum, Jira, Product Management, Roadmapping.",
        "expected_skills": ["agile", "scrum", "jira", "product management"],
        "expected_roles": ["general", "product manager"],
        "expected_years_experience": 4.0,
        "expected_score_range": (40, 80),
        "job_description": "Product Manager with Agile, Scrum, Jira, Product Management.",
        "notes": "Classic technical Product Manager."
    },

    # === 9. EXECUTIVES ===
    {
        "name": "executive_1",
        "category": "Executives",
        "text": "VP of Engineering with 12 years experience. Managed engineering organizations of 100+ developers. Managed budgets, roadmap strategy, and recruitment. Skills: Leadership, Project Management, Agile, Scrum.",
        "expected_skills": ["leadership", "project management", "agile", "scrum"],
        "expected_roles": ["general"],
        "expected_years_experience": 12.0,
        "expected_score_range": (40, 88),
        "job_description": "Director of Engineering with Leadership, Project Management experience.",
        "notes": "High-level Executive profile."
    },
    {
        "name": "executive_2_cto",
        "category": "Executives",
        "text": "Chief Technology Officer (CTO) with 15 years experience. Set global technology vision, managed budgets, oversaw security operations and system architectures. Skills: Leadership, Cloud Computing, Security, Agile.",
        "expected_skills": ["leadership", "cloud computing", "security", "agile"],
        "expected_roles": ["general"],
        "expected_years_experience": 15.0,
        "expected_score_range": (45, 88),
        "job_description": "Chief Technology Officer with Leadership, Cloud Computing, Security.",
        "notes": "Highest-tier executive architect."
    },
    {
        "name": "executive_3_weak",
        "category": "Executives",
        "text": "Seeking C-level role. Hard worker, likes to talk to people.",
        "expected_skills": [],
        "expected_roles": ["general"],
        "expected_years_experience": 5.0,
        "expected_score_range": (5, 30),
        "job_description": "VP of Engineering with Leadership skills.",
        "notes": "Extremely weak profile with pure buzzwords."
    },
    {
        "name": "executive_4_long",
        "category": "Executives",
        "text": "EXECUTIVE SUMMARY\nHighly accomplished technology executive with 20 years of experience leading engineering teams.\nManaged 200+ employees globally. Drove microservice migrations and AWS cloud deployments.\nSkills: Leadership, Project Management, Cloud Computing, AWS, Agile.",
        "expected_skills": ["leadership", "project management", "cloud computing", "aws", "agile"],
        "expected_roles": ["general"],
        "expected_years_experience": 20.0,
        "expected_score_range": (50, 88),
        "job_description": "VP of Technology with AWS, Leadership, Cloud Computing.",
        "notes": "Long executive resume format."
    },
    {
        "name": "executive_5_director",
        "category": "Executives",
        "text": "Director of Product Management with 10 years experience. Led software product line, managed PM teams, set product strategies. Skills: Leadership, Product Management, Agile, Scrum, Jira.",
        "expected_skills": ["leadership", "product management", "agile", "scrum", "jira"],
        "expected_roles": ["general", "product manager"],
        "expected_years_experience": 10.0,
        "expected_score_range": (45, 88),
        "job_description": "Director of Product Management with Agile, Jira, Leadership.",
        "notes": "Executive product leader."
    },

    # === 10. INTERNS ===
    {
        "name": "intern_1",
        "category": "Interns",
        "text": "Seeking Software Engineering Internship. Currently in B.S. CS, junior year. Skills: Python, Javascript, React, Git, Github.",
        "expected_skills": ["python", "javascript", "react", "git", "github"],
        "expected_roles": ["general", "frontend developer", "backend developer"],
        "expected_years_experience": 0.0,
        "expected_score_range": (20, 60),
        "job_description": "Software Engineer Intern with React, Javascript, Python.",
        "notes": "Standard junior student intern."
    },
    {
        "name": "intern_2_weak",
        "category": "Interns",
        "text": "Student looking for any job. Need money.",
        "expected_skills": [],
        "expected_roles": ["general"],
        "expected_years_experience": 0.0,
        "expected_score_range": (0, 20),
        "job_description": "Software Development Intern.",
        "notes": "Extremely weak intern search."
    },
    {
        "name": "intern_3_strong",
        "category": "Interns",
        "text": "M.S. in CS at Carnegie Mellon. Past SWE intern at Amazon, solved complex scale issues using Java and AWS. Skills: Java, AWS, Python, Git, Docker.",
        "expected_skills": ["java", "aws", "python", "git", "docker"],
        "expected_roles": ["general", "backend developer"],
        "expected_years_experience": 0.5,
        "expected_score_range": (35, 75),
        "job_description": "Backend Developer Intern with Java, AWS, Git.",
        "notes": "High-powered master's student intern."
    },
    {
        "name": "intern_4_messy",
        "category": "Interns",
        "text": "INTERN SEARCH - ALEX\nSkills: Python, Javascript\nEXP:\nCS student at Local College\n- Wrote a python scraper\n- Used github for collaboration",
        "expected_skills": ["python", "javascript", "github"],
        "expected_roles": ["general", "backend developer"],
        "expected_years_experience": 0.0,
        "expected_score_range": (20, 55),
        "job_description": "SWE Intern with Python, Javascript.",
        "notes": "Messy formatting with plain list blocks."
    },
    {
        "name": "intern_5_data",
        "category": "Interns",
        "text": "Seeking Data Analyst Internship. Student with coursework in SQL and Excel. Skills: SQL, Excel, Python, Pandas, Tableau.",
        "expected_skills": ["sql", "python", "pandas", "tableau"],
        "expected_roles": ["general", "data analyst"],
        "expected_years_experience": 0.0,
        "expected_score_range": (20, 60),
        "job_description": "Data Analyst Intern with SQL, Tableau, Python.",
        "notes": "Data analyst student intern."
    },
    
    # === 11. HYBRID & MULTI-DOMAIN RESUMES ===
    {
        "name": "designer_frontend_hybrid",
        "category": "Hybrid Resumes",
        "text": "=== SECTION: SUMMARY ===\nHybrid Product Designer and Frontend Developer with 3 years of experience.\n=== SECTION: SKILLS ===\nFigma, UI design, UX wireframing, React, Javascript, HTML, CSS.\n=== SECTION: EXPERIENCE ===\nProduct Designer & Developer at DesignTech (2023 - Present)\n- Designed interactive UI wireframes and high-fidelity mockups in Figma.\n- Implemented modular frontend components using React and Javascript.\n=== SECTION: EDUCATION ===\nB.S. in Interaction Design & Computer Science, 2023.",
        "expected_skills": ["figma", "react", "javascript", "html", "css"],
        "expected_roles": ["ui/ux designer", "frontend developer", "general"],
        "expected_years_experience": 3.0,
        "expected_score_range": (45, 85),
        "job_description": "UI/UX Designer who can write clean React code.",
        "notes": "Hybrid designer & frontend dev with UI/UX + React signals."
    },
    {
        "name": "security_cloud_hybrid",
        "category": "Hybrid Resumes",
        "text": "=== SECTION: SUMMARY ===\nCloud Security Specialist with 4 years of experience safeguarding AWS workloads.\n=== SECTION: SKILLS ===\nAWS, Cloud Security, Penetration Testing, Wireshark, Firewalls, Python.\n=== SECTION: EXPERIENCE ===\nCybersecurity Architect at CloudSecure (2022 - Present)\n- Managed AWS IAM policies and performed cloud network penetration testing using Wireshark.\n=== SECTION: EDUCATION ===\nB.S. in Information Security, 2022.\n=== SECTION: CERTIFICATIONS ===\nAWS Certified Security Specialty, CompTIA Security+.",
        "expected_skills": ["aws", "penetration testing", "wireshark", "python"],
        "expected_roles": ["cybersecurity analyst", "cloud security architect", "general"],
        "expected_years_experience": 4.0,
        "expected_score_range": (45, 88),
        "job_description": "Security Specialist with cloud penetration testing expertise.",
        "notes": "Hybrid cloud & security candidate."
    },
    {
        "name": "research_engineering_hybrid",
        "category": "Hybrid Resumes",
        "text": "=== SECTION: SUMMARY ===\nAI Research Scientist and ML Engineer with 5 years of experience in deep learning.\n=== SECTION: SKILLS ===\nPython, PyTorch, TensorFlow, Scikit-learn, Machine Learning, Research Publications.\n=== SECTION: EXPERIENCE ===\nML Research Scientist at AI Labs (2021 - Present)\n- Formulated deep learning network architectures in PyTorch and published 3 papers at NeurIPS.\n=== SECTION: EDUCATION ===\nM.S. in Computer Science (AI Track), Carnegie Mellon University, 2021.",
        "expected_skills": ["python", "pytorch", "tensorflow", "scikit-learn"],
        "expected_roles": ["machine learning engineer", "research scientist", "general"],
        "expected_years_experience": 5.0,
        "expected_score_range": (50, 88),
        "job_description": "Machine Learning Engineer with deep learning research experience.",
        "notes": "Hybrid research & ML engineering candidate."
    },
    {
        "name": "multi_domain_pm_dev",
        "category": "Hybrid Resumes",
        "text": "=== SECTION: SUMMARY ===\nTechnical Product Manager and Full Stack Developer with 6 years of experience.\n=== SECTION: SKILLS ===\nAgile, Scrum, Jira, Product Management, React, Node.js, SQL.\n=== SECTION: EXPERIENCE ===\nTechnical PM & Tech Lead at StartupCo (2020 - Present)\n- Conducted agile sprint planning and managed product roadmaps using Jira.\n- Developed core full-stack features using React, Node.js, and SQL.\n=== SECTION: EDUCATION ===\nB.S. in Computer Science, 2020.",
        "expected_skills": ["agile", "scrum", "jira", "product management", "react", "node.js", "sql"],
        "expected_roles": ["product manager", "full stack developer", "general"],
        "expected_years_experience": 6.0,
        "expected_score_range": (45, 88),
        "job_description": "Technical Product Manager with software development background.",
        "notes": "Multi-domain PM & SWE candidate."
    },
    {
        "name": "multi_domain_data_ml",
        "category": "Hybrid Resumes",
        "text": "=== SECTION: SUMMARY ===\nData Analyst and Machine Learning Developer with 4 years of experience.\n=== SECTION: SKILLS ===\nSQL, Python, Pandas, Tableau, Machine Learning, Scikit-learn.\n=== SECTION: EXPERIENCE ===\nAnalytics & ML Specialist at RetailCorp (2022 - Present)\n- Formulated Tableau business dashboards and pulled raw sales data using SQL.\n- Created predictive ML models in Python using Scikit-learn.\n=== SECTION: EDUCATION ===\nB.S. in Statistics, 2022.",
        "expected_skills": ["sql", "python", "pandas", "tableau", "scikit-learn"],
        "expected_roles": ["data analyst", "machine learning engineer", "general"],
        "expected_years_experience": 4.0,
        "expected_score_range": (40, 85),
        "job_description": "Data Analyst who can also build predictive ML models.",
        "notes": "Multi-domain Data Analyst & ML Engineer candidate."
    }
]
