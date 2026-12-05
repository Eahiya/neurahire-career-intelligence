"""Resumes for the matching evaluation (synthetic people, written for this set).

Each entry: (primary_role, level, text). ``level`` is "strong" (meets the role's
job description) or "partial" (junior, or switching into the role).
"""

RESUMES = {
    # ── Backend ────────────────────────────────────────────────────────────
    "be_senior": ("backend", "strong", """Marcus Bell
Senior Software Engineer
EXPERIENCE
Senior Backend Engineer, Ledgerly (2020 - Present)
- Designed and built REST APIs in Python and FastAPI handling 3,000 requests per second for payment reconciliation.
- Modelled billing data in PostgreSQL; tuned slow queries and cut p95 latency from 900 ms to 120 ms.
- Moved services to AWS ECS with SQS queues and Redis caching; built CI/CD with GitHub Actions and Docker.
- Mentored three engineers and led code reviews and incident postmortems.
Backend Engineer, Shiply (2017 - 2020)
- Built Django services for order tracking; added JWT authentication and rate limiting.
- Introduced pytest suites and load testing with Locust.
SKILLS
Python, FastAPI, Django, PostgreSQL, Redis, AWS (ECS, Lambda, SQS), Docker, Kafka, GitHub Actions, Terraform
EDUCATION
BSc Computer Science, 2017"""),

    "be_junior": ("backend", "partial", """Priya Nair
Junior Developer
EXPERIENCE
Junior Software Developer, CityWorks Council IT (2024 - Present)
- Maintain internal Flask applications for permit requests; fixed bugs and added form validation.
- Wrote SQL reports against a MySQL database for the planning team.
Software Engineering Intern, Brightdesk (Summer 2023)
- Added two endpoints to a Django REST API and wrote unit tests.
PROJECTS
- Personal finance API with FastAPI and SQLite, deployed on a small VPS with Docker.
SKILLS
Python, Flask, Django, SQL, MySQL, Git, Docker (basic), Linux
EDUCATION
BSc Information Systems, 2024"""),

    # ── Frontend ───────────────────────────────────────────────────────────
    "fe_senior": ("frontend", "strong", """Elena Rossi
Frontend Engineer
EXPERIENCE
Senior Frontend Engineer, Trailmap (2021 - Present)
- Built the customer dashboard in React and TypeScript used by 150k users; introduced React Query and removed Redux boilerplate.
- Led the move to a shared design system with designers in Figma; components documented in Storybook.
- Raised Lighthouse performance from 54 to 92 and fixed WCAG 2.1 AA accessibility issues across checkout.
- Wrote unit tests with Jest and React Testing Library and end-to-end tests in Playwright.
Frontend Developer, Pixelhaus Agency (2018 - 2021)
- Built responsive marketing sites and Next.js storefronts in JavaScript, HTML and CSS.
SKILLS
React, TypeScript, JavaScript, Next.js, Redux, React Query, HTML, CSS, Sass, Jest, Playwright, Accessibility, Figma
EDUCATION
BA Interactive Media, 2018"""),

    "fe_bootcamp": ("frontend", "partial", """Tom Okafor
Web Developer
EXPERIENCE
Frontend Developer (contract), Local Bakery Co-op (2024)
- Rebuilt the ordering site in React with a responsive layout; integrated a Stripe checkout.
Retail Supervisor, HomeStore (2019 - 2023)
- Managed a team of six and weekly scheduling.
EDUCATION
Full-Stack Web Development Bootcamp, CodeCamp (2023)
PROJECTS
- Movie search app in React and JavaScript using a public API, deployed on Netlify.
- Portfolio site in HTML, CSS and vanilla JavaScript.
SKILLS
JavaScript, React, HTML, CSS, Git, REST APIs, basic TypeScript"""),

    # ── Data analyst ───────────────────────────────────────────────────────
    "da_senior": ("data_analyst", "strong", """Grace Lin
Senior Data Analyst
EXPERIENCE
Senior Data Analyst, FreshCart (2021 - Present)
- Built and maintain 25 Tableau dashboards for operations and finance used in weekly reviews.
- Wrote advanced SQL with window functions on Snowflake to track delivery times and churn.
- Designed and analysed A/B tests for pricing; findings raised basket size by 4%.
- Presented insights to directors and trained managers on self-service reporting.
Data Analyst, Northbank (2018 - 2021)
- Automated Excel reporting with Python and pandas; built Power BI reports for branch performance.
SKILLS
SQL, Tableau, Power BI, Excel, Python, pandas, Statistics, A/B testing, dbt, Looker
EDUCATION
BSc Economics, 2018"""),

    "da_entry": ("data_analyst", "partial", """Daniel Ruiz
Operations Coordinator
EXPERIENCE
Operations Coordinator, MoveFast Logistics (2022 - Present)
- Track shipment delays in Excel with pivot tables and VLOOKUP; send weekly summaries to managers.
- Built a simple Power BI report of late deliveries by region.
EDUCATION
BA Business Administration, 2022
Google Data Analytics Certificate (2024)
PROJECTS
- Analysed a public bike-share dataset with SQL and visualised trends in Tableau Public.
SKILLS
Excel, SQL (basic), Power BI, Tableau, data cleaning, communication"""),

    # ── Data engineer ──────────────────────────────────────────────────────
    "de_mid": ("data_engineer", "strong", """Hannah Weiss
Data Engineer
EXPERIENCE
Data Engineer, StreamBox (2020 - Present)
- Build batch and streaming pipelines with Apache Spark and Kafka processing 2 TB per day.
- Orchestrate 140 Airflow DAGs; added data quality checks with Great Expectations.
- Modelled the analytics layer in Snowflake with dbt; cut warehouse costs by 30%.
- Manage infrastructure on AWS (S3, EMR, Glue) with Terraform; CI with GitLab.
Data Analyst, Retailio (2018 - 2020)
- Wrote SQL reports and Python ETL scripts.
SKILLS
Python, SQL, Apache Spark, Airflow, Kafka, Snowflake, dbt, AWS, Terraform, Git
EDUCATION
MSc Data Science, 2018"""),

    "de_junior": ("data_engineer", "partial", """Kofi Mensah
Junior Data Engineer
EXPERIENCE
Graduate Data Engineer, InsureNow (2024 - Present)
- Maintain Python ETL scripts that load CSV files into PostgreSQL; added logging and retries.
- Migrating two cron jobs to Airflow under supervision.
PROJECTS
- Built a small pipeline with PySpark on Databricks Community Edition for public transport data.
SKILLS
Python, SQL, PostgreSQL, Airflow (learning), PySpark, Git
EDUCATION
BSc Computer Science, 2024"""),

    # ── ML engineer ────────────────────────────────────────────────────────
    "ml_senior": ("ml_engineer", "strong", """Aisha Rahman
Machine Learning Engineer
EXPERIENCE
Senior ML Engineer, ViewNext (2020 - Present)
- Built a two-tower recommendation model in PyTorch serving 40M users; improved click-through by 9%.
- Deployed models with Docker and Kubernetes behind a gRPC service with 20 ms p99 latency.
- Set up MLflow experiment tracking and drift monitoring; automated retraining pipelines on Spark.
ML Engineer, AdQuant (2017 - 2020)
- Trained gradient-boosted and scikit-learn models for bid prediction; owned offline evaluation (AUC, NDCG).
SKILLS
Python, PyTorch, TensorFlow, scikit-learn, MLflow, Docker, Kubernetes, SageMaker, Spark, SQL, Recommender systems
EDUCATION
MSc Machine Learning, 2017"""),

    "ml_grad": ("ml_engineer", "partial", """Lucas Moreau
MSc Student, Artificial Intelligence
EDUCATION
MSc Artificial Intelligence, Tech University (2024 - 2025)
BSc Mathematics, 2024
PROJECTS
- Thesis: fine-tuned a transformer in PyTorch for sentiment classification; reached 91% accuracy.
- Kaggle competition: tabular churn prediction with scikit-learn and XGBoost (top 15%).
EXPERIENCE
Research Assistant, Tech University (2024 - Present)
- Ran experiments and wrote evaluation scripts in Python.
SKILLS
Python, PyTorch, scikit-learn, pandas, NumPy, SQL, Jupyter, Git"""),

    # ── DevOps / SRE ───────────────────────────────────────────────────────
    "ops_senior": ("devops", "strong", """Oliver Grant
Site Reliability Engineer
EXPERIENCE
Senior SRE, CloudNest (2019 - Present)
- Run 12 Kubernetes clusters on AWS EKS; wrote Terraform modules for VPC, IAM and EKS.
- Built CI/CD with GitHub Actions and Argo CD; deploys went from weekly to 40 per day.
- Set up Prometheus and Grafana monitoring and SLOs; led on-call and incident reviews.
- Reduced AWS spend by 25% through rightsizing and spot instances.
Systems Engineer, HostPro (2016 - 2019)
- Managed Linux servers and automated provisioning with Ansible and Bash.
SKILLS
Kubernetes, Docker, Terraform, AWS, Helm, Argo CD, GitHub Actions, Prometheus, Grafana, Linux, Bash, Python
EDUCATION
BEng Computer Engineering, 2016"""),

    "ops_sysadmin": ("devops", "partial", """Sara Kowalski
Systems Administrator
EXPERIENCE
Systems Administrator, Midtown Hospital IT (2019 - Present)
- Administer 200 on-premise Windows and Linux servers and VMware hosts.
- Write PowerShell and Bash scripts to automate patching and backups.
- Started containerising internal tools with Docker; studying for AWS Solutions Architect Associate.
SKILLS
Linux, Windows Server, VMware, Bash, PowerShell, Docker (basic), Active Directory, networking
EDUCATION
Diploma in Network Administration, 2018"""),

    # ── Product manager ────────────────────────────────────────────────────
    "pm_senior": ("product_manager", "strong", """Rachel Adams
Senior Product Manager
EXPERIENCE
Senior Product Manager, Metricly (B2B SaaS) (2020 - Present)
- Own the roadmap for the reporting product; grew annual recurring revenue from $4M to $9M.
- Run 10 customer discovery interviews a month; write PRDs and user stories for two Scrum teams.
- Defined KPIs and dashboards in Amplitude; used SQL to analyse feature adoption.
- Led pricing and packaging change with sales and finance.
Product Manager, Formly (2017 - 2020)
- Launched a template marketplace; prioritised backlog in Jira with engineering and design.
SKILLS
Product strategy, customer discovery, PRDs, Agile, Scrum, Jira, Amplitude, SQL, stakeholder management, pricing
EDUCATION
BSc Business, 2016"""),

    "pm_assoc": ("product_manager", "partial", """Ben Carter
Associate Product Manager
EXPERIENCE
Associate Product Manager, ShopLocal (2023 - Present)
- Write user stories and acceptance criteria in Jira for one Scrum team.
- Helped run user interviews for the checkout redesign and summarised findings.
Customer Success Specialist, ShopLocal (2021 - 2023)
- Handled onboarding for 80 merchant accounts; collected feature requests.
SKILLS
Jira, user stories, Agile, customer interviews, Google Analytics, Excel
EDUCATION
BA Communications, 2021"""),

    # ── UX designer ────────────────────────────────────────────────────────
    "ux_senior": ("ux_designer", "strong", """Mia Fischer
Product Designer
EXPERIENCE
Senior Product Designer, Healthly App (2020 - Present)
- Led end-to-end design of the appointment booking flow; ran user research and usability tests with 40 patients.
- Created wireframes and high-fidelity prototypes in Figma; contributed to the design system.
- Improved booking completion by 22% and fixed accessibility issues with engineers.
UX Designer, StudioNine (2017 - 2020)
- Designed web and mobile apps for clients; interaction design and information architecture.
SKILLS
Figma, user research, usability testing, wireframing, prototyping, interaction design, design systems, accessibility
PORTFOLIO
miafischer.design"""),

    "ux_graphic": ("ux_designer", "partial", """Leo Martins
Graphic Designer
EXPERIENCE
Graphic Designer, BrightPrint Studio (2019 - Present)
- Design brand identities, packaging and social media graphics in Adobe Illustrator and Photoshop.
- Recently designed two landing pages in Figma for clients.
EDUCATION
BA Graphic Design, 2019
Google UX Design Certificate (2024)
PROJECTS
- Redesigned a recipe app as a case study: interviews with five users, wireframes and a Figma prototype.
SKILLS
Adobe Illustrator, Photoshop, Figma, typography, branding, wireframing"""),

    # ── Nurse ──────────────────────────────────────────────────────────────
    "rn_senior": ("nurse", "strong", """Joy Thompson, RN, BSN
Registered Nurse
LICENSES AND CERTIFICATIONS
Registered Nurse (active), BLS, ACLS
EXPERIENCE
Registered Nurse, Medical-Surgical Unit, St. Mary's Hospital (2018 - Present)
- Care for 5 to 6 adult patients per 12-hour shift; assessments, medication administration and IV therapy.
- Document care plans in Epic; educate patients and families on discharge.
- Precept new graduate nurses and serve on the falls-prevention committee.
EDUCATION
Bachelor of Science in Nursing (BSN), 2018
SKILLS
Patient assessment, medication administration, IV therapy, Epic EHR, wound care, patient education, teamwork"""),

    "rn_new_grad": ("nurse", "partial", """Ethan Brooks
Graduate Nurse
EDUCATION
Bachelor of Science in Nursing (BSN), State University, 2025
NCLEX-RN passed (2025); BLS certified
CLINICAL ROTATIONS
- Medical-Surgical, Regional Hospital: 160 hours; assessments and medication administration under supervision.
- Emergency Department: 96 hours.
EXPERIENCE
Certified Nursing Assistant, Pine Grove Care Home (2022 - 2025)
- Assisted residents with daily living; recorded vital signs in the EHR.
SKILLS
Patient care, vital signs, medication administration (supervised), EHR documentation, communication"""),

    # ── Accountant ─────────────────────────────────────────────────────────
    "acct_cpa": ("accountant", "strong", """Laura Chen, CPA
Senior Accountant
EXPERIENCE
Senior Accountant, Forge Manufacturing (2020 - Present)
- Lead month-end close for three entities; prepare journal entries and accruals under GAAP.
- Reconcile balance sheet accounts and fixed assets in NetSuite; close finishes in 5 days instead of 9.
- Main contact for external auditors; prepared audit schedules.
Staff Accountant, Baker & Lowe LLP (2017 - 2020)
- Accounts payable and receivable, bank reconciliations and general ledger maintenance in QuickBooks and SAP.
SKILLS
GAAP, month-end close, reconciliations, journal entries, NetSuite, SAP, QuickBooks, Excel (pivot tables, VLOOKUP), audit
EDUCATION
BSc Accounting, 2017; Certified Public Accountant (CPA)"""),

    "acct_bookkeeper": ("accountant", "partial", """Nina Patel
Bookkeeper
EXPERIENCE
Bookkeeper, Patel Family Dental (2021 - Present)
- Record invoices and payments in QuickBooks; reconcile bank accounts monthly.
- Run payroll for 12 staff and prepare reports for the outside accountant.
EDUCATION
Associate Degree in Accounting, 2021; currently completing BSc Accounting (part time)
SKILLS
QuickBooks, accounts payable, accounts receivable, bank reconciliations, payroll, Excel"""),

    # ── Marketing ──────────────────────────────────────────────────────────
    "mkt_manager": ("marketing", "strong", """Chloe Dubois
Digital Marketing Manager
EXPERIENCE
Digital Marketing Manager, SaaSly (2019 - Present)
- Own a $700k annual paid media budget across Google Ads, Meta Ads and LinkedIn; cut cost per lead by 35%.
- Built the SEO and content programme; organic traffic grew 3x in two years.
- Run email nurture in HubSpot; A/B test landing pages and report ROI to the leadership team.
- Manage two marketers and a paid search agency.
Marketing Specialist, TravelCo (2016 - 2019)
- Ran email campaigns in Mailchimp and tracked results in Google Analytics.
SKILLS
Google Ads, Meta Ads, SEO, content marketing, HubSpot, Mailchimp, Google Analytics, A/B testing, budget management
EDUCATION
BA Marketing, 2016"""),

    "mkt_coordinator": ("marketing", "partial", """Sam Rivera
Marketing Coordinator
EXPERIENCE
Marketing Coordinator, GreenLeaf Foods (2023 - Present)
- Schedule social media posts and newsletters in Mailchimp; report open rates monthly.
- Helped set up a small Google Ads campaign with an agency.
Marketing Intern, CityArts (2022)
- Wrote blog posts and updated the website.
SKILLS
Social media, Mailchimp, Canva, copywriting, Google Analytics (basic)
EDUCATION
BA Communications, 2023"""),

    # ── Security ───────────────────────────────────────────────────────────
    "sec_analyst": ("security", "strong", """Ivan Petrov
Security Analyst
EXPERIENCE
SOC Analyst II, SecureBank (2021 - Present)
- Triage and investigate alerts in Splunk; handle 30+ incidents a month from phishing to malware.
- Wrote and tuned detection rules, reducing false positives by 40%.
- Run Nessus vulnerability scans and track remediation; contributed to incident response playbooks.
SOC Analyst I, MSSP Guard (2019 - 2021)
- Monitored firewalls and IDS/IPS alerts for 20 clients; escalated incidents.
CERTIFICATIONS
CompTIA Security+, CySA+
SKILLS
Splunk, Microsoft Sentinel, incident response, Nessus, TCP/IP, firewalls, IDS/IPS, Linux, Windows, Python, PowerShell"""),

    "sec_helpdesk": ("security", "partial", """Maya Johnson
IT Support Specialist
EXPERIENCE
IT Support Specialist, Northfield School District (2021 - Present)
- Resolve hardware, network and account issues for 600 staff; manage Active Directory and MFA rollouts.
- Investigated phishing reports and helped run a security awareness campaign.
CERTIFICATIONS
CompTIA Security+ (2024), CompTIA Network+
PROJECTS
- Home lab with pfSense firewall and a Splunk free instance to practise log analysis.
SKILLS
Windows, Active Directory, networking, TCP/IP, firewalls, Splunk (lab), PowerShell"""),

    # ── Cross-role / adversarial ───────────────────────────────────────────
    "fullstack": ("fullstack", "strong", """Jordan Lee
Full-Stack Developer
EXPERIENCE
Full-Stack Developer, EventHub (2020 - Present)
- Build features end to end: React and TypeScript frontend, Node.js and Express APIs, PostgreSQL database.
- Added Jest and Cypress tests; set up Docker-based local development and GitHub Actions CI.
Web Developer, Webcraft (2018 - 2020)
- Built client websites in JavaScript, HTML and CSS with PHP back ends.
SKILLS
JavaScript, TypeScript, React, Node.js, Express, PostgreSQL, Docker, Jest, Cypress, HTML, CSS
EDUCATION
BSc Software Engineering, 2018"""),

    "keyword_stuffer": ("none", "adversarial", """Alex Smith
Seeking opportunities
SKILLS
Python Java JavaScript TypeScript React Angular Vue Node.js FastAPI Django Flask SQL PostgreSQL MySQL MongoDB
Redis Kafka Spark Airflow Snowflake Tableau Power BI Excel AWS Azure GCP Docker Kubernetes Terraform Jenkins
Machine Learning PyTorch TensorFlow scikit-learn MLOps Splunk SIEM Linux Agile Scrum Jira Figma SEO
Python SQL AWS Docker Kubernetes React Machine Learning Python SQL AWS
EDUCATION
High school diploma"""),
}
