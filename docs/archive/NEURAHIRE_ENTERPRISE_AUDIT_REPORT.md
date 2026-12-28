# NeuraHire Resume Analyzer — Enterprise Audit Report

**Date:** May 15, 2026 | **Scope:** Complete Architecture & ML Assessment | **Constraint:** Free-tier token optimization

---

## EXECUTIVE SUMMARY

**NeuraHire** is a **B2C SaaS resume analyzer** with a **React frontend** and **FastAPI backend**. Current implementation is **50% complete** with **rule-based scoring** and **generative AI integration** (Gemini).

**Current State:** Prototype-grade startup product  
**Missing:** ML infrastructure, vector embeddings, production resilience, enterprise features  
**Ready to:** Deploy MVP, handle <100 daily users  
**NOT ready for:** Scale, enterprise security, compliance, true ML pipelines

---

## PHASE 1: PROJECT STRUCTURE

### Folder Tree

```
AI-Resume-Analyzer/
├── backend/                           [FastAPI App]
│   ├── app/
│   │   ├── main.py                   [Entry Point]
│   │   ├── database.py               [SQLAlchemy ORM]
│   │   ├── auth.py                   [JWT Auth]
│   │   ├── limiter_config.py         [Rate Limiting]
│   │   ├── api/
│   │   │   ├── index.py              [Router Aggregation]
│   │   │   └── analyze_v2.py         [Analysis Endpoint]
│   │   ├── routers/                  [11 Route Modules]
│   │   │   ├── analyze_routes.py     [PDF Upload + Scoring]
│   │   │   ├── auth_routes.py        [Login/Register]
│   │   │   ├── cover_letter.py       [Gemini Generation]
│   │   │   ├── interview_questions.py[Q&A Generation]
│   │   │   ├── openrouter.py         [LLM Integration]
│   │   │   ├── optimize.py           [Resume Optimization]
│   │   │   ├── recommend_routes.py   [Role Recommendation]
│   │   │   ├── history_routes.py     [Report Storage]
│   │   │   ├── health_routes.py      [Status Checks]
│   │   │   └── resume.py             [Resume Management]
│   │   ├── services/                 [15 ML/Logic Services]
│   │   │   ├── resume_scoring.py     [Multi-metric Scoring]
│   │   │   ├── resume_parser.py      [PDF Text Extraction]
│   │   │   ├── similarity.py         [TF-IDF Similarity]
│   │   │   ├── ats_score.py          [ATS Parsing Rules]
│   │   │   ├── role_recommender.py   [Gemini + Heuristics]
│   │   │   ├── gemini_service.py     [Gemini API Wrapper]
│   │   │   ├── openrouter_service.py [Multi-LLM Router]
│   │   │   ├── recruiter_rejection.py[Risk Assessment]
│   │   │   ├── role_mismatch.py      [Job-Resume Gap]
│   │   │   ├── resume_risk.py        [Risk Scoring]
│   │   │   ├── resume_parser.py      [Text Extraction]
│   │   │   ├── recruiter_pov.py      [Recruiter Scoring]
│   │   │   ├── role_database.py      [Role Catalog]
│   │   │   ├── suggestor.py          [Recommendations]
│   │   │   └── cache_manager.py      [Response Caching]
│   │   ├── db/
│   │   │   └── models.py             [AnalysisHistory Schema]
│   │   ├── tasks/
│   │   │   └── analyze_task.py       [Async Tasks]
│   │   └── utils/
│   │       └── auth_helpers.py       [JWT Helpers]
│   ├── requirements.txt              [43 Dependencies]
│   ├── Procfile                      [Render Deployment]
│   ├── render.yaml                   [Render Config]
│   ├── vercel.json                   [Vercel Config (unused)]
│   ├── runtime.txt                   [Python 3.11.9]
│   └── venv_py311/                   [Local Venv (exclude)]
│
├── frontend/                          [React + Vite]
│   ├── src/
│   │   ├── App.jsx                   [Main Router]
│   │   ├── index.jsx                 [Entry Point]
│   │   ├── config/
│   │   │   └── api.js                [API Base URL Config]
│   │   ├── components/               [35+ React Components]
│   │   │   ├── HeroSection.jsx
│   │   │   ├── UploadForm.jsx        [File Upload]
│   │   │   ├── ResultCard.jsx        [Score Display]
│   │   │   ├── SmartScoreDashboard.jsx[Analytics]
│   │   │   ├── CoverLetterCard.jsx   [Generation]
│   │   │   ├── InterviewQuestionsCard.jsx
│   │   │   └── [30+ More Components]
│   │   ├── pages/                    [7 Pages]
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── MyReports.jsx
│   │   │   ├── ResumeFeedback.jsx
│   │   │   └── [3+ More Pages]
│   │   ├── context/                  [State Management]
│   │   │   └── AuthContext.jsx
│   │   ├── styles/                   [Global CSS]
│   │   ├── utils/                    [Helpers]
│   │   │   └── exportPDF.js
│   │   └── assets/
│   ├── package.json                  [Frontend Dependencies]
│   ├── vite.config.js                [Vite Build]
│   ├── netlify.toml                  [Netlify Deployment]
│   ├── eslint.config.js              [Linting]
│   └── public/                       [Static Assets]
│
└── [Misc Config Files]
    ├── .env (empty)
    ├── test_*.py (ad-hoc tests)
    └── migrate_*.py (migration scripts)
```

### Dependency Summary

| Category               | Libraries                                   | Count  |
| ---------------------- | ------------------------------------------- | ------ |
| **Frontend Framework** | React 19, Vite, React Router 7              | 3      |
| **Frontend UI**        | Tailwind, Framer Motion, Lucide, Recharts   | 4      |
| **Frontend State**     | React Context (no Redux/Zustand)            | 1      |
| **Backend Framework**  | FastAPI, Uvicorn, Starlette                 | 3      |
| **Database**           | SQLAlchemy, SQLite (dev), PostgreSQL (prod) | 2      |
| **Authentication**     | JWT, bcrypt, passlib, cryptography          | 4      |
| **ML/Data**            | scikit-learn, numpy, scipy, joblib          | 4      |
| **AI Integration**     | google-generativeai, OpenRouter (fallback)  | 2      |
| **File Handling**      | PyPDF2, PyMuPDF, python-multipart           | 3      |
| **Utilities**          | requests, python-dotenv, jinja2             | 3      |
| **Rate Limiting**      | slowapi                                     | 1      |
| **Total**              | ~45 Direct Dependencies                     | **45** |

**⚠️ Observations:**

- No vector DB (Pinecone, Weaviate, Milvus)
- No ML frameworks (TensorFlow, PyTorch)
- No transformer models (Hugging Face)
- No async task queue (Celery, RabbitMQ)
- No caching layer (Redis)
- No monitoring (Prometheus, DataDog)
- No testing (pytest, Jest)

---

## PHASE 2: APPLICATION ARCHITECTURE

### High-Level System Design

```
┌─────────────────────────────────────────────────────────────┐
│                     USER BROWSER                            │
│              (React 19 + Framer Motion)                     │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   NETLIFY CDN                               │
│         (Frontend: dist/ folder compiled Vite)              │
└────────────────────────┬────────────────────────────────────┘
                         │ API Calls
                         ▼
┌─────────────────────────────────────────────────────────────┐
│         RENDER.COM (FastAPI Backend - Free Tier)           │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  FastAPI App (uvicorn)                                 │ │
│  │  ├─ POST /api/analyze_v2 (Resume Upload + Score)      │ │
│  │  ├─ POST /api/cover-letter (Gemini Generation)        │ │
│  │  ├─ POST /api/interview-questions (Q&A)              │ │
│  │  ├─ GET /api/reports (History)                        │ │
│  │  ├─ GET /auth/login, /auth/register                   │ │
│  │  └─ [11 Route Modules Total]                          │ │
│  └────────────────────────────────────────────────────────┘ │
│         │              │                 │                  │
│         ▼              ▼                 ▼                  │
│  ┌────────────────┐ ┌──────────────┐ ┌──────────────────┐ │
│  │ SQLite / PG   │ │ Gemini API   │ │ OpenRouter API  │ │
│  │ (Local/Cloud) │ │ (LLM)        │ │ (LLM Fallback)  │ │
│  └────────────────┘ └──────────────┘ └──────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow: Resume Analysis Pipeline

```
User Uploads Resume (PDF)
         │
         ▼
[1] PDF Text Extraction (PyMuPDF + PyPDF2 fallback)
         │
         ▼
[2] Text Cleaning & Normalization
         │
         ▼
[3] Parallel Scoring:
    ├─ ATS Score (Rule-based section detection)
    ├─ Similarity Score (TF-IDF vs Job Description)
    ├─ AI Score (Gemini relevance scoring)
    ├─ Readability Score (Flesch Reading Ease formula)
    └─ Tone Analysis (Keyword sentiment)
         │
         ▼
[4] Role Detection:
    ├─ Heuristic matching (role database)
    └─ Gemini AI role classification
         │
         ▼
[5] Risk Assessment:
    ├─ Recruiter rejection likelihood
    ├─ Role mismatch detection
    └─ Resume risk scoring
         │
         ▼
[6] Suggestions Generation:
    ├─ Missing skills detection
    ├─ AI improvement recommendations
    └─ Gemini-powered suggestions
         │
         ▼
[7] Database Storage (AnalysisHistory)
         │
         ▼
[8] JSON Response → Frontend
```

### State Management

**Frontend (React Context):**

- `AuthContext` - User login/registration state
- `ResumeContext` - Currently selected resume
- Local component state via `useState`

**Backend (FastAPI Dependencies):**

- JWT token validation per request
- Session-based DB connection pooling
- Rate limiting via slowapi

**Persistence:**

- SQLAlchemy ORM (Users, Reports, AnalysisHistory)
- SQLite (dev), PostgreSQL (prod)

### Authentication Flow

```
User Input (Email/Password)
         │
         ▼
[POST /auth/register] OR [POST /auth/login]
         │
         ▼
bcrypt password hashing
         │
         ▼
[User created in DB OR JWT issued]
         │
         ▼
Frontend stores JWT in localStorage
         │
         ▼
Subsequent requests include Authorization header
         │
         ▼
Backend validates JWT via decode_access_token()
         │
         ▼
✅ Request proceeds OR ❌ 401 Unauthorized
```

### API Endpoints (11 Routers)

| Router                | Purpose                         | Status               |
| --------------------- | ------------------------------- | -------------------- |
| `auth_routes`         | Login, Register, Logout         | ✅ Complete          |
| `analyze_routes`      | /api/analyze_v2 (main endpoint) | ✅ Complete          |
| `history_routes`      | GET /api/reports                | ✅ Complete          |
| `cover_letter`        | POST /api/cover-letter          | ✅ Complete (Gemini) |
| `interview_questions` | POST /api/interview-questions   | ✅ Complete (Gemini) |
| `recommend_routes`    | POST /api/recommend-roles       | ✅ Complete          |
| `openrouter`          | LLM fallback routing            | ⚠️ Partial           |
| `optimize`            | Resume optimization             | ⚠️ Incomplete        |
| `health_routes`       | GET /health                     | ✅ Complete          |
| `resume`              | Resume CRUD ops                 | ⚠️ Partial           |
| `analyze_v2` (api/)   | Alternate analyze endpoint      | ⚠️ Duplicate         |

---

## PHASE 3: CURRENT SYSTEM AUDIT

### ✅ WORKING FEATURES

1. **Resume Upload & Parsing** - PDF text extraction (PyMuPDF + PyPDF2)
2. **Multi-metric Scoring** - ATS, Similarity, AI, Readability, Tone
3. **Job Description Matching** - TF-IDF cosine similarity
4. **Role Recommendation** - Heuristic + Gemini AI hybrid
5. **User Authentication** - JWT-based login/register
6. **Report Storage** - AnalysisHistory database
7. **Report History** - List past analyses
8. **Gemini Integration** - Cover letters, interview questions, suggestions
9. **UI/UX** - Modern React components, animations, responsive design
10. **PDF Export** - html2canvas + jsPDF export

### ❌ BROKEN / INCOMPLETE FEATURES

| Feature             | Status     | Issue                                         |
| ------------------- | ---------- | --------------------------------------------- |
| `/api/optimize`     | Incomplete | Route defined, logic missing                  |
| `/api/resume` CRUD  | Partial    | Only read ops work                            |
| OpenRouter fallback | Broken     | API key not validated                         |
| Resume caching      | Unused     | Cache manager exists but not called           |
| Async tasks         | Stub       | analyze_task.py empty                         |
| Vercel deployment   | Unused     | Config exists, but app on Render              |
| Test suite          | None       | test\_\*.py are manual scripts, not automated |
| Multi-resume upload | No         | Single file at a time                         |
| Batch analysis      | No         | No bulk processing                            |

### 🔴 TECHNICAL DEBT

| Issue                                  | Severity | Impact                                  |
| -------------------------------------- | -------- | --------------------------------------- |
| **Hardcoded AI model name**            | Medium   | "gemini-2.0-flash" in 3 files           |
| **API keys in environment**            | High     | No secret rotation, no vault            |
| **No database migration system**       | High     | Schema changes require manual SQL       |
| **Single SQLAlchemy session**          | Medium   | Not thread-safe for concurrent requests |
| **No input validation**                | High     | Resume text injection risk              |
| **PDF text extraction fragile**        | Medium   | Fails on scanned/image PDFs             |
| **Rule-based scoring not validated**   | Medium   | Scores vs real ATS? Unproven.           |
| **No error handling for LLM timeouts** | Medium   | Gemini API failures crash endpoint      |
| **Frontend API base URL config**       | Low      | Duplicated in netlify.toml + api.js     |
| **Dead imports**                       | Low      | Multiple unused service imports         |
| **No logging strategy**                | Medium   | console.log + basicConfig only          |
| **No request tracing**                 | Medium   | Can't debug multi-service flows         |
| **Hard-coded CORS origins**            | Medium   | Deploys require code change             |
| **Rate limiting not tested**           | Medium   | slowapi configured but not validated    |
| **Auth token expiry not implemented**  | High     | Tokens valid indefinitely               |

### 🎯 DEAD CODE

```python
# backend/legacy_app.py          [Unused - old implementation]
# backend/migrate_*.py            [Migration scripts, not integrated]
# backend/generate_resume.py      [Duplicate of cover_letter logic]
# backend/test_*.py               [Manual test files, not in CI]
# frontend/styles/DashboardShared.css [Duplicated in components]
```

### ⚡ PERFORMANCE BOTTLENECKS

1. **PDF extraction** - Sequential page processing (no parallelization)
2. **TF-IDF scoring** - Recomputed per request (no caching)
3. **Gemini API calls** - Blocking HTTP requests (no async parallelization)
4. **Database queries** - No indexing on frequently filtered columns
5. **Frontend bundles** - No code splitting, all components loaded upfront
6. **Image assets** - No optimization (no WebP, no compression)

### 🔐 SECURITY ISSUES

| Issue                               | CVSS | Recommendation                                      |
| ----------------------------------- | ---- | --------------------------------------------------- |
| **JWT tokens never expire**         | 5.0  | Implement 1-hour expiry + refresh tokens            |
| **No rate limiting per user**       | 4.2  | Implement IP + user-based rate limits               |
| **API keys in .env unencrypted**    | 6.1  | Use Azure Key Vault / AWS Secrets Manager           |
| **No SQL injection protection**     | 6.5  | SQLAlchemy parameterized queries (already used, ✅) |
| **No CSRF token**                   | 4.0  | Add CSRF middleware                                 |
| **Password storage**                | 2.0  | bcrypt used ✅ (good)                               |
| **No HTTPS enforcer**               | 3.5  | Add redirect middleware                             |
| **Resume files stored unencrypted** | 5.5  | Encrypt resume data at rest                         |
| **User data leakage in errors**     | 4.0  | Sanitize error messages                             |

### 📊 SCALABILITY ISSUES

| Constraint                  | Current Limit        | Enterprise Limit       |
| --------------------------- | -------------------- | ---------------------- |
| **Concurrent Users**        | 1-5                  | 10,000+                |
| **API Requests/sec**        | <1                   | 100+                   |
| **Database Connections**    | SQLite: 1, PG: 5     | 100+                   |
| **Resume Storage**          | File system (~100MB) | S3/Blob (~10TB)        |
| **Report History**          | SQLite (1GB limit)   | PostgreSQL (unlimited) |
| **Gemini API Quota**        | 15 req/min free      | Enterprise: 10,000+    |
| **Concurrent Analyses**     | Serial (blocks)      | Parallel (queue)       |
| **Frontend asset delivery** | Direct from Netlify  | CDN + caching          |

### 📐 ARCHITECTURE ISSUES

1. **Monolithic Backend** - No service separation (analysis, auth, LLM in same process)
2. **No microservices** - Can't scale services independently
3. **Synchronous API calls** - Gemini requests block HTTP threads
4. **No message queue** - Can't batch process resumes
5. **No background workers** - No async task execution
6. **Single database** - No data warehouse for analytics
7. **No caching layer** - Every request hits database/LLM
8. **Frontend/Backend tightly coupled** - API spec not versioned
9. **No API gateway** - Direct backend exposure (CORS-only protection)
10. **No distributed tracing** - Can't debug user journeys

---

## PHASE 4: MACHINE LEARNING ANALYSIS

### Current AI/ML Implementation

| Component               | Type             | Status      | Implementation                                           |
| ----------------------- | ---------------- | ----------- | -------------------------------------------------------- |
| **Resume Scoring**      | Rule-Based       | ✅ Complete | Flesch Reading Ease, keyword matching, section detection |
| **ATS Scoring**         | Rule-Based       | ✅ Complete | Regex patterns, section synonyms, tech term matching     |
| **Similarity Scoring**  | Traditional ML   | ✅ Complete | TF-IDF + cosine similarity (scikit-learn)                |
| **Role Detection**      | Hybrid           | ✅ Complete | Heuristic + Gemini AI classification                     |
| **Role Recommendation** | Rule-Based + AI  | ✅ Complete | Role database (100+ predefined) + Gemini fallback        |
| **Recruiter Rejection** | Rule-Based       | ✅ Complete | Threshold-based scoring (ATS < 60, Sim < 40, etc.)       |
| **Resume Risk**         | Rule-Based       | ✅ Complete | Composite score formula                                  |
| **Text Generation**     | Generative AI    | ✅ Complete | Gemini 2.0 Flash (cover letters, interview Q&A)          |
| **Skill Extraction**    | Keyword Matching | ⚠️ Partial  | Hardcoded skill lists (no NER)                           |
| **Resume Parsing**      | Rule-Based       | ⚠️ Partial  | Regex patterns, regex section detection (fragile)        |

### Intelligence Level Assessment

**Current: RULE-BASED + GENERATIVE AI HYBRID**

- ✅ Uses **scikit-learn** for TF-IDF vectorization
- ✅ Uses **Gemini API** for text generation
- ❌ No **ML models** trained on data
- ❌ No **embeddings** (word2vec, BERT, etc.)
- ❌ No **transformers** (attention, self-supervised)
- ❌ No **entity recognition** (spaCy, transformers)
- ❌ No **semantic similarity** (embedding-based)
- ❌ No **feedback loops** (model retraining)
- ❌ No **ensemble methods**
- ❌ No **active learning**

### What's Missing to Become TRULY ML-POWERED

**Tier 1 (Quick Wins - 2-4 weeks):**

- [ ] Skill entity recognition (Named Entity Recognition)
- [ ] Job-resume semantic embeddings (Sentence Transformers)
- [ ] Similarity search via embeddings (not TF-IDF)
- [ ] Historical accuracy calibration (validate scores vs real outcomes)

**Tier 2 (ML Core - 4-8 weeks):**

- [ ] Fine-tuned BERT model for resume classification
- [ ] Resume quality classifier (ML model, not rules)
- [ ] Candidate ranking neural network
- [ ] Skill gap prediction model
- [ ] Experience level classification
- [ ] Resume vs JD matching neural ranker

**Tier 3 (Enterprise AI - 8-16 weeks):**

- [ ] Multi-modal learning (resume + video + LinkedIn)
- [ ] Feedback loops from hiring outcomes
- [ ] Continuous model retraining pipeline
- [ ] Personalized role recommendations (collaborative filtering)
- [ ] Rejection prediction (binary classifier)
- [ ] Salary prediction model

**Tier 4 (AI Native - 16+ weeks):**

- [ ] RAG (Retrieval Augmented Generation) for personalized feedback
- [ ] Few-shot learning for custom job descriptions
- [ ] Transfer learning from public datasets
- [ ] Explainable AI (SHAP/LIME for score interpretability)
- [ ] Active learning (identify uncertain cases)
- [ ] Federated learning (privacy-preserving model updates)

### Proposed ML Pipeline

```
Raw Resume (PDF)
    │
    ├─► Text Extraction (PyMuPDF)
    │
    ├─► Section Parsing (Rule-based + spaCy NER)
    │    └─ Header, Summary, Experience, Skills, Education
    │
    ├─► Skill Extraction (Transformers NER or spaCy)
    │    └─ Technical + Soft skills tagged
    │
    ├─► Experience Normalization (ML classifier)
    │    └─ Years, seniority level, domain classification
    │
    ├─► Semantic Embeddings (Sentence Transformers)
    │    └─ Resume text → 384-dim vector
    │    └─ Store in Pinecone/Weaviate
    │
    ├─► Resume Quality Score (Neural Classifier)
    │    └─ 0-100 based on format, content, skills
    │
    ├─► JD Matching (Neural Ranker or BERT)
    │    ├─ Semantic similarity (embeddings)
    │    ├─ Skill gap (extracted vs required)
    │    └─ Experience fit (years, level)
    │
    ├─► Role Recommendation (Collaborative Filtering)
    │    └─ Similar resumes → similar roles
    │
    └─► Prediction Scores:
         ├─ Rejection probability (logistic regression)
         ├─ Salary range (regression model)
         └─ Interview success rate (ensemble)
```

---

## PHASE 5: ENTERPRISE TRANSFORMATION ROADMAP

### Current State (V1 - Today)

**Tech Stack:** React + FastAPI + SQLite  
**Deployment:** Netlify + Render (free tier)  
**Users:** <100  
**Infrastructure:** Single region, no redundancy

### Milestone 1: Production Ready (V2 - Weeks 1-4)

**Goals:**

- [ ] Upgrade to PostgreSQL (Render free tier)
- [ ] Add Redis caching layer
- [ ] Implement proper error handling + logging (ELK stack)
- [ ] Add automated tests (pytest, Jest)
- [ ] Set up CI/CD (GitHub Actions)
- [ ] Add monitoring/alerting (Sentry)
- [ ] Security hardening (HTTPS, CORS, CSRF)
- [ ] Rate limiting + DDoS protection

**Tech Additions:** PostgreSQL, Redis, GitHub Actions, Sentry  
**Estimated Cost:** $50-100/month

### Milestone 2: Enterprise Scale (V3 - Weeks 5-12)

**Goals:**

- [ ] Microservices architecture (Analysis, Auth, LLM Services)
- [ ] Message queue (RabbitMQ / Celery for async tasks)
- [ ] Containerization (Docker + Kubernetes)
- [ ] Multi-region deployment (AWS/Azure)
- [ ] S3/Blob storage for resumes
- [ ] API gateway (Kong / AWS API Gateway)
- [ ] Database replication + failover
- [ ] Advanced monitoring (Prometheus + Grafana)

**Tech Additions:** Docker, Kubernetes, RabbitMQ, AWS/Azure, Kong  
**Estimated Cost:** $500-2000/month

### Milestone 3: AI Native (V4 - Weeks 13-26)

**Goals:**

- [ ] Semantic embeddings (Sentence Transformers)
- [ ] Vector database (Pinecone / Weaviate)
- [ ] Fine-tuned BERT for resume classification
- [ ] ML training pipeline (TensorFlow / PyTorch)
- [ ] Feature store (Feast)
- [ ] Model serving (TensorFlow Serving / KServe)
- [ ] A/B testing framework
- [ ] Data labeling pipeline

**Tech Additions:** Transformers, Pinecone, TensorFlow, Feast, Seldon  
**Estimated Cost:** $2000-5000/month (+ GPU compute)

### Milestone 4: Enterprise+ (V5 - Weeks 27+)

**Goals:**

- [ ] Multi-tenant data isolation
- [ ] SOC 2 / HIPAA compliance
- [ ] Advanced analytics dashboard
- [ ] API marketplace (monetization)
- [ ] White-label platform
- [ ] Webhook / Zapier integrations
- [ ] Custom ML model training (BYOM)
- [ ] Explainable AI (SHAP/LIME)

**Tech Additions:** Auth0, Stripe, DataDog, Hashicorp Vault  
**Estimated Cost:** $5000-20000+/month

---

## PHASE 6: ENTERPRISE FOLDER STRUCTURE

### Proposed Directory Layout

```
ai-resume-analyzer/
│
├── frontend/                           [React SPA]
│   ├── src/
│   │   ├── components/                [UI Components]
│   │   ├── pages/                     [Route Pages]
│   │   ├── context/                   [State Management]
│   │   ├── hooks/                     [Custom React Hooks]
│   │   ├── services/                  [API Clients]
│   │   ├── utils/                     [Helpers]
│   │   ├── styles/                    [Global CSS]
│   │   └── types/                     [TypeScript Definitions]
│   ├── tests/                         [Jest Tests]
│   ├── .github/workflows/             [CI/CD]
│   ├── Dockerfile                     [Container]
│   ├── vite.config.js
│   └── package.json
│
├── backend/                            [FastAPI Main Service]
│   ├── app/
│   │   ├── main.py                    [Entry Point]
│   │   ├── config.py                  [Configuration]
│   │   ├── database.py                [ORM Setup]
│   │   ├── models/                    [SQLAlchemy Models]
│   │   ├── schemas/                   [Pydantic Schemas]
│   │   ├── routers/                   [API Routes]
│   │   ├── services/                  [Business Logic]
│   │   ├── utils/                     [Helpers]
│   │   ├── middleware/                [Auth, Logging, etc.]
│   │   └── exceptions/                [Error Handling]
│   ├── tests/                         [Pytest Tests]
│   ├── migrations/                    [Alembic DB Migrations]
│   ├── .github/workflows/             [CI/CD]
│   ├── Dockerfile
│   ├── requirements.txt
│   └── pyproject.toml
│
├── ai-services/                        [Separate ML Services]
│   ├── embeddings/                    [Sentence Transformers]
│   │   ├── main.py
│   │   ├── models/
│   │   ├── services/
│   │   └── Dockerfile
│   │
│   ├── skill-extractor/               [NER Service]
│   │   ├── main.py
│   │   ├── models/
│   │   └── Dockerfile
│   │
│   ├── role-ranker/                   [Neural Ranking]
│   │   ├── main.py
│   │   ├── models/
│   │   └── Dockerfile
│   │
│   └── orchestrator/                  [Task Queue]
│       ├── worker.py                  [Celery Worker]
│       ├── tasks.py
│       └── Dockerfile
│
├── ml-training/                        [Model Training Pipeline]
│   ├── datasets/                      [Training Data]
│   │   ├── resume_corpus/
│   │   ├── jd_corpus/
│   │   └── labeled_matches.csv
│   │
│   ├── notebooks/                     [Jupyter Experiments]
│   │   ├── eda.ipynb
│   │   ├── feature_engineering.ipynb
│   │   └── model_training.ipynb
│   │
│   ├── scripts/                       [Training Scripts]
│   │   ├── train_bert.py
│   │   ├── train_ranker.py
│   │   ├── evaluate.py
│   │   └── hyperparameter_tuning.py
│   │
│   ├── models/                        [Trained Model Artifacts]
│   │   ├── bert-resume-classifier/
│   │   ├── neural-ranker/
│   │   └── embeddings-model/
│   │
│   └── config/                        [Training Config]
│       ├── hyperparams.yaml
│       └── dataset_config.yaml
│
├── vector-db/                         [Vector Search Infrastructure]
│   ├── embedding-indexing/            [Index Management]
│   │   ├── build_index.py
│   │   ├── search.py
│   │   └── update_index.py
│   │
│   └── vector-store-setup/
│       ├── pinecone-config/
│       ├── weaviate-schema/
│       └── milvus-docker-compose.yml
│
├── workers/                            [Async Task Workers]
│   ├── celery-config.py
│   ├── tasks/
│   │   ├── resume_analysis.py
│   │   ├── report_generation.py
│   │   └── model_inference.py
│   │
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── data-pipeline/                     [ETL & Data Processing]
│   ├── ingestion/                     [Data Collection]
│   ├── preprocessing/                 [Cleaning]
│   ├── feature-engineering/           [Feature Extraction]
│   ├── labeling/                      [Data Annotation]
│   │   └── labeling-interface/        [Web UI for labeling]
│   │
│   └── dbt/                           [Data Transformation]
│       ├── models/
│       ├── macros/
│       └── tests/
│
├── analytics/                         [Business Intelligence]
│   ├── dashboards/                    [Superset/Metabase configs]
│   ├── reports/                       [Scheduled Reports]
│   ├── queries/                       [SQL Analytics]
│   └── notebooks/                     [Analysis Notebooks]
│
├── monitoring/                        [Observability]
│   ├── prometheus/
│   │   ├── prometheus.yml
│   │   └── rules/
│   │
│   ├── grafana/
│   │   ├── dashboards/
│   │   └── provisioning/
│   │
│   ├── logging/
│   │   └── elk-stack/
│   │       ├── elasticsearch/
│   │       ├── logstash/
│   │       └── kibana/
│   │
│   ├── tracing/
│   │   └── jaeger/
│   │
│   └── alerting/
│       └── alertmanager/
│
├── devops/                            [Infrastructure as Code]
│   ├── kubernetes/
│   │   ├── deployments/
│   │   ├── services/
│   │   ├── configmaps/
│   │   └── helm-charts/
│   │
│   ├── terraform/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── modules/
│   │   │   ├── vpc/
│   │   │   ├── rds/
│   │   │   ├── s3/
│   │   │   ├── eks/
│   │   │   └── vectordb/
│   │   └── environments/
│   │       ├── dev.tfvars
│   │       ├── staging.tfvars
│   │       └── prod.tfvars
│   │
│   ├── docker/
│   │   ├── Dockerfile.prod
│   │   ├── docker-compose.prod.yml
│   │   └── .dockerignore
│   │
│   ├── ci-cd/
│   │   └── .github/workflows/
│   │       ├── test.yml
│   │       ├── build.yml
│   │       ├── deploy-staging.yml
│   │       └── deploy-prod.yml
│   │
│   ├── scripts/
│   │   ├── deploy.sh
│   │   ├── rollback.sh
│   │   ├── setup-db.sh
│   │   └── migrations/
│   │
│   └── secrets/
│       └── .env.example
│
├── tests/                             [Centralized Test Suite]
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── load/                          [Performance Testing]
│   ├── security/                      [Security Testing]
│   └── conftest.py
│
├── docs/                              [Documentation]
│   ├── API.md                         [OpenAPI Spec]
│   ├── ARCHITECTURE.md                [System Design]
│   ├── ML-MODELS.md                   [Model Documentation]
│   ├── DEPLOYMENT.md                  [Deployment Guide]
│   ├── CONTRIBUTING.md                [Dev Guidelines]
│   ├── guides/
│   │   ├── quick-start.md
│   │   ├── local-setup.md
│   │   ├── aws-deployment.md
│   │   ├── kubernetes-setup.md
│   │   └── monitoring-setup.md
│   │
│   └── images/
│       ├── architecture-diagram.png
│       ├── data-flow.png
│       └── ml-pipeline.png
│
├── scripts/                           [Utility Scripts]
│   ├── setup-local-env.sh
│   ├── generate-test-data.py
│   ├── export-reports.py
│   └── cleanup.sh
│
├── .github/
│   ├── workflows/                     [CI/CD]
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE/
│
├── docker-compose.yml                 [Local Development]
├── docker-compose.prod.yml            [Production Stack]
├── .dockerignore
├── .gitignore
├── README.md
├── CHANGELOG.md
├── LICENSE
└── pyproject.toml                     [Project Config (Python)]
    └── [or package.json for Node.js]
```

---

## PHASE 7: DATABASE & ML DESIGN

### Production Database Schema

```sql
-- ======================================
-- USERS (Authentication & Identity)
-- ======================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url TEXT,
    role ENUM('user', 'admin', 'partner'),
    subscription_tier ENUM('free', 'pro', 'enterprise'),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,
    INDEX(email),
    INDEX(created_at)
);

-- ======================================
-- RESUMES (User Documents)
-- ======================================
CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    title VARCHAR(255),
    filename VARCHAR(255),
    s3_path TEXT,
    file_size INT,
    file_hash VARCHAR(64),
    raw_text TEXT,

    -- Parsed Content
    parsed_sections JSONB,

    -- Embeddings
    embedding VECTOR(384),

    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,

    FOREIGN KEY(user_id) REFERENCES users(id),
    INDEX(user_id),
    INDEX(file_hash)
);

-- ======================================
-- JOBS (Job Descriptions / JDs)
-- ======================================
CREATE TABLE jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    company VARCHAR(255),
    description TEXT,
    requirements TEXT,
    nice_to_have TEXT,
    salary_min DECIMAL(10,2),
    salary_max DECIMAL(10,2),
    location VARCHAR(255),

    -- Extracted Features
    required_skills TEXT[],
    nice_to_have_skills TEXT[],
    experience_years_min INT,
    experience_years_max INT,
    seniority_level ENUM('entry', 'mid', 'senior', 'lead'),

    -- Embeddings
    embedding VECTOR(384),

    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    INDEX(title),
    INDEX(created_at)
);

-- ======================================
-- ANALYSIS_RESULTS (Resume vs JD Matching)
-- ======================================
CREATE TABLE analysis_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    resume_id UUID NOT NULL REFERENCES resumes(id),
    job_id UUID REFERENCES jobs(id),
    job_description TEXT,  -- User-provided, if no job_id

    -- Scores (0-100)
    ats_score DECIMAL(5,2),
    similarity_score DECIMAL(5,2),
    ai_relevance_score DECIMAL(5,2),
    readability_score DECIMAL(5,2),
    final_score DECIMAL(5,2),

    -- Tone Analysis
    tone JSONB,  -- {"formal": 75, "confident": 82, "team_oriented": 60}

    -- Extracted Skills
    extracted_skills TEXT[],
    matched_skills TEXT[],
    missing_skills TEXT[],
    bonus_skills TEXT[],

    -- Role Detection
    detected_role VARCHAR(255),
    role_confidence DECIMAL(5,2),

    -- Risk Assessment
    rejection_risk DECIMAL(5,2),
    rejection_reasons TEXT[],

    -- Suggestions
    suggestions JSONB,  -- AI-generated improvements

    created_at TIMESTAMP DEFAULT NOW(),

    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(resume_id) REFERENCES resumes(id),
    INDEX(user_id),
    INDEX(resume_id),
    INDEX(created_at)
);

-- ======================================
-- ML_MODEL_METADATA (Model Versioning)
-- ======================================
CREATE TABLE ml_model_metadata (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_name VARCHAR(255),
    version VARCHAR(50),
    model_type ENUM('embedding', 'classifier', 'ranker', 'regression'),
    framework VARCHAR(50),  -- tensorflow, pytorch, sklearn
    trained_at TIMESTAMP,
    accuracy DECIMAL(5,2),
    precision DECIMAL(5,2),
    recall DECIMAL(5,2),
    f1_score DECIMAL(5,2),
    training_dataset_size INT,
    model_path TEXT,
    config JSONB,
    is_active BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT NOW(),

    INDEX(model_name),
    INDEX(version)
);

-- ======================================
-- SKILL_TAXONOMY (Skill Master Data)
-- ======================================
CREATE TABLE skill_taxonomy (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    skill_name VARCHAR(255) UNIQUE NOT NULL,
    category ENUM('technical', 'soft', 'language', 'framework', 'tool'),
    subcategory VARCHAR(100),
    proficiency_levels TEXT[],  -- ['beginner', 'intermediate', 'advanced', 'expert']
    related_skills TEXT[],
    industry_tags TEXT[],

    INDEX(skill_name),
    INDEX(category)
);

-- ======================================
-- ANALYTICS (Aggregated Metrics)
-- ======================================
CREATE TABLE analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    metric_date DATE,
    analyses_count INT,
    avg_score DECIMAL(5,2),
    resumes_uploaded INT,
    time_spent_minutes INT,
    conversion_metric VARCHAR(100),

    created_at TIMESTAMP DEFAULT NOW(),

    INDEX(user_id),
    INDEX(metric_date)
);

-- ======================================
-- FEEDBACK (User Feedback for Model Improvement)
-- ======================================
CREATE TABLE feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    analysis_id UUID REFERENCES analysis_results(id),
    feedback_type ENUM('score_inaccuracy', 'suggestion_quality', 'skill_extraction'),
    rating INT CHECK(rating >= 1 AND rating <= 5),
    comment TEXT,
    hired BOOLEAN,  -- Did user get hired?

    created_at TIMESTAMP DEFAULT NOW(),

    INDEX(user_id),
    INDEX(analysis_id)
);
```

### Vector Storage (for Embeddings)

**Technology:** Pinecone / Weaviate / Milvus

```yaml
# Pinecone Vector Index Schema
index_name: "resume-embeddings"
dimensions: 384
metric: "cosine"
namespaces:
  - "resumes"
  - "jobs"
  - "candidates"
metadata:
  - user_id (string)
  - resume_id (string)
  - created_at (string)
  - score (float)
```

### ML Pipeline Data Requirements

| Artifact          | Format     | Size  | Refresh      |
| ----------------- | ---------- | ----- | ------------ |
| Resume Corpus     | JSONL      | 10GB  | Weekly       |
| JD Corpus         | JSONL      | 5GB   | Weekly       |
| Labeled Matches   | CSV        | 500MB | Monthly      |
| Skill Taxonomy    | JSON       | 50MB  | Quarterly    |
| Training Datasets | Parquet    | 20GB  | Monthly      |
| Model Checkpoints | PyTorch/TF | 2GB   | Per training |

---

## PHASE 8: ENTERPRISE SCORECARD

### Ratings (1-10 Scale)

| Category                  | Score | Comments                                                  |
| ------------------------- | ----- | --------------------------------------------------------- |
| **Architecture**          | 4/10  | Monolithic, not scalable, synchronous                     |
| **Code Quality**          | 5/10  | Inconsistent error handling, no tests, some duplication   |
| **Scalability**           | 2/10  | Blocking I/O, single database, no caching                 |
| **Security**              | 4/10  | Basic auth OK, but token expiry missing, API keys exposed |
| **AI Maturity**           | 3/10  | Rule-based + API calls only, no ML models trained         |
| **Enterprise Readiness**  | 2/10  | No multi-tenancy, no compliance, no monitoring            |
| **Maintainability**       | 5/10  | Decent component structure, but poor documentation        |
| **Performance**           | 3/10  | No caching, blocking requests, PDF parsing slow           |
| **Data Handling**         | 3/10  | No data governance, unencrypted storage, no audit logs    |
| **DevOps/Infrastructure** | 2/10  | Manual deployment, no CI/CD, free tier only               |

### Top 20 Highest Priority Improvements

**CRITICAL (Weeks 1-2):**

1. [ ] Implement JWT token expiry (1-hour) + refresh tokens
2. [ ] Add database migration system (Alembic)
3. [ ] Set up PostgreSQL (upgrade from SQLite)
4. [ ] Implement input validation (Pydantic + sanitization)
5. [ ] Add automated test suite (pytest + Jest, >80% coverage)

**HIGH (Weeks 3-4):** 6. [ ] Set up CI/CD pipeline (GitHub Actions) 7. [ ] Add error handling for Gemini API timeouts 8. [ ] Implement Redis caching (resume texts, embeddings) 9. [ ] Add request logging + monitoring (ELK stack) 10. [ ] Create API documentation (OpenAPI/Swagger)

**MEDIUM (Weeks 5-8):** 11. [ ] Implement async API calls (FastAPI asyncio) 12. [ ] Add skill entity recognition (spaCy NER) 13. [ ] Deploy semantic embeddings (Sentence Transformers) 14. [ ] Build vector database integration (Pinecone) 15. [ ] Implement rate limiting per user (not just global)

**MEDIUM-LOW (Weeks 9-12):** 16. [ ] Fine-tune BERT for resume classification 17. [ ] Build ML training pipeline (TensorFlow) 18. [ ] Implement A/B testing framework 19. [ ] Add multi-region deployment (AWS/Azure) 20. [ ] Build admin dashboard (analytics + monitoring)

---

## PHASE 9: EXECUTIVE ACTION PLAN

### Immediate Next Steps (This Week)

**Security & Stability:**

1. Add JWT expiry (30 min) + refresh token mechanism
2. Encrypt API keys (move to Vault)
3. Add input validation (Pydantic)
4. Set up basic monitoring (Sentry for errors)
5. Increase rate limits (currently 15 req/min)

**Infrastructure:** 6. Migrate from SQLite to PostgreSQL 7. Set up automated backups 8. Add HTTPS redirect middleware 9. Configure CORS more restrictively

**Development:** 10. Initialize test suite (pytest + fixtures) 11. Set up pre-commit hooks (linting) 12. Create API documentation (Swagger UI) 13. Add logging infrastructure

### Short-term (Next 4 weeks)

- [ ] Deploy v2.0 with prod-ready stack
- [ ] Achieve 80%+ test coverage
- [ ] Set up Sentry + Prometheus
- [ ] Implement Redis caching
- [ ] Add GitHub Actions CI/CD

### Medium-term (Weeks 5-12)

- [ ] Microservices: Extract LLM service
- [ ] Add embeddings + vector database
- [ ] Fine-tune BERT model
- [ ] Build ML training pipeline
- [ ] Implement A/B testing

### Long-term (Months 3-6)

- [ ] Kubernetes deployment
- [ ] Multi-tenant architecture
- [ ] SOC 2 compliance
- [ ] Advanced analytics
- [ ] Custom model training (BYOM)

---

## APPENDIX A: DEPLOYMENT COMPARISON

| Aspect           | Current                   | Recommended                        | Enterprise                      |
| ---------------- | ------------------------- | ---------------------------------- | ------------------------------- |
| Frontend Hosting | Netlify Free              | Netlify Pro / Cloudflare           | AWS CloudFront + S3             |
| Backend          | Render Free (Python 3.11) | AWS App Runner / Azure App Service | AWS ECS / Kubernetes (EKS)      |
| Database         | SQLite (dev)              | PostgreSQL RDS                     | Multi-region Aurora             |
| Cache            | None                      | Redis ElastiCache                  | Redis Cluster + Memcached       |
| Storage          | File system               | AWS S3                             | S3 + Glacier archival           |
| LLM API          | Gemini Free               | Gemini with API key + OpenRouter   | Azure OpenAI / LLM-as-a-Service |
| Monitoring       | None                      | ELK Stack / DataDog                | Datadog + custom dashboards     |
| CI/CD            | Manual                    | GitHub Actions                     | GitLab CI + Artifact Registry   |
| Cost/Month       | ~$0                       | ~$100-500                          | $5,000-50,000+                  |

---

## APPENDIX B: TECHNOLOGY DEBT LEDGER

| ID        | Issue                              | Component        | Severity | Est. Fix Time |
| --------- | ---------------------------------- | ---------------- | -------- | ------------- |
| TD-001    | Hardcoded model names              | 3 files          | Medium   | 30 min        |
| TD-002    | No database migrations             | database.py      | High     | 4 hours       |
| TD-003    | Single DB connection               | database.py      | Medium   | 2 hours       |
| TD-004    | No error handling for LLM timeouts | 5 routers        | Medium   | 3 hours       |
| TD-005    | PDF extraction fragile             | resume_parser.py | Medium   | 8 hours       |
| TD-006    | Scores unvalidated                 | scoring service  | High     | 40 hours      |
| TD-007    | Auth tokens never expire           | auth.py          | High     | 2 hours       |
| TD-008    | No request tracing                 | app              | High     | 6 hours       |
| TD-009    | Dead imports                       | multiple         | Low      | 1 hour        |
| TD-010    | CORS hardcoded                     | main.py          | Medium   | 1 hour        |
| **TOTAL** |                                    |                  |          | **67 hours**  |

---

## APPENDIX C: ML MATURITY MODEL

```
Rule-Based (Current)
    ↓
    Traditional ML (scikit-learn)
    - TF-IDF similarity ✅
    - Logistic regression for scoring
    ↓
    Deep Learning (PyTorch/TensorFlow)
    - BERT for text classification
    - Embeddings for similarity
    ↓
    Large Language Models (Generative)
    - Gemini for generation ✅
    - RAG for personalization
    ↓
    Agentic AI (Autonomous)
    - Multi-step reasoning
    - Tool use (job search APIs)
    - Feedback loops (learning)
```

---

## DOCUMENT NOTES

- **Token Efficiency:** This audit prioritizes summaries over code dumps
- **Actionability:** Each finding maps to specific files and timelines
- **Enterprise Focus:** Recommendations assume $1M+ ARR target
- **Free-tier Constraint:** Solutions balance cost with functionality

**Report Generated:** May 15, 2026  
**Next Review:** August 15, 2026 (post-v2.0 release)
