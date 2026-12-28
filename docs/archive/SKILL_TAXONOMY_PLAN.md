# Skill Taxonomy Plan: Standardizing Career Data

## Objective
To normalize heterogeneous skill strings into a standardized taxonomy, enabling accurate cross-profile analytics and gap analysis.

## Core Categories

### 1. Programming Languages
- **Scope**: Core syntax and runtimes.
- **Examples**: Python, JavaScript, TypeScript, Go, Rust, Java, C++, Ruby.

### 2. Frameworks
- **Scope**: Application scaffolds.
- **Examples**: React, Next.js, Django, FastAPI, Spring Boot, Angular, Vue, Express.

### 3. Libraries
- **Scope**: Utility and specialized modules.
- **Examples**: Redux, Pandas, NumPy, Scikit-learn, PyTorch, TensorFlow, Axios.

### 4. Cloud & Infrastructure
- **Scope**: Deployment and platform services.
- **Examples**: AWS (S3, EC2, Lambda), Azure, GCP, Docker, Kubernetes, Terraform.

### 5. Databases & Storage
- **Scope**: Data persistence and caching.
- **Examples**: PostgreSQL, MongoDB, Redis, MySQL, DynamoDB, Elasticsearch.

### 6. Tools & Dev-Environment
- **Scope**: Productivity and workflow.
- **Examples**: Git, GitHub Actions, Jira, Figma, Postman, VS Code.

### 7. Soft Skills & Methodologies
- **Scope**: Behavioral and process expertise.
- **Examples**: Agile, Scrum, Leadership, Communication, Stakeholder Management.

### 8. Certifications
- **Scope**: Verified credentials.
- **Examples**: AWS Certified Solutions Architect, PMP, CKAD.

## Tagging Structure (Future Implementation)
Each skill in the database will follow this schema:
- `id`: UUID
- `name`: Standardized name (e.g., "React")
- `category`: Enum (Framework, Language, etc.)
- `aliases`: List of strings (e.g., ["React.js", "ReactJS"])
- `relevance`: 0.0 - 1.0 (Dynamic market value score)

## Normalization Logic
1. **Extraction**: LLM identifies a candidate has "React.js".
2. **Lookup**: System checks `aliases` for "React.js".
3. **Mapping**: System tags the profile with standard skill `id` for "React".
4. **Analysis**: Gap analysis compares standardized `ids` between Resume and Job Description.
