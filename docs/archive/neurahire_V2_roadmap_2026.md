# NeuraHire V2 Roadmap

## Vision
Transform NeuraHire from a resume analysis tool into an AI-powered Career Intelligence Platform.

Current:
Resume → Score → Suggestions

Target:
Career Data → Intelligence → Predictions → Growth Tracking

---

# V2 Objectives

1. Stabilize current architecture
2. Improve reliability and security
3. Introduce true ML capabilities
4. Create a differentiated user experience
5. Build a scalable foundation

---

# Phase 1 — Stability First (Week 1–2)

## Backend
- Add JWT expiry (30–60 min)
- Add refresh token flow
- Migrate SQLite → PostgreSQL
- Add request validation with Pydantic
- Add structured logging
- Add global error handlers
- Remove dead code

## Frontend
- Error boundaries
- Loading states
- Retry handling
- Environment cleanup

## Testing
- Authentication tests
- Upload tests
- Resume analysis tests
- API integration tests

Success metric:
80% stability with no major failures.

---

# Phase 2 — ML Layer (Week 3–5)

Current:
Rules + TF-IDF + Gemini

Target:
Semantic understanding

Tasks:

- Integrate spaCy skill extraction
- Add Sentence Transformers
- Create embeddings pipeline
- Resume vector generation
- Job description vector generation
- Semantic matching system
- Similarity ranking improvements

Pipeline:

Resume PDF
↓
Text Extraction
↓
Skill Extraction
↓
Embeddings
↓
Semantic Matching
↓
AI Recommendations

Success metric:
More accurate matching and role recommendations.

---

# Phase 3 — Career Intelligence Dashboard (Week 6–8)

Features:

Resume version tracking
Skill growth tracking
Historical score trends
Role-fit evolution
Career readiness score
Personalized suggestions

Dashboard widgets:

- ATS trend graph
- Skill heat map
- Resume evolution timeline
- Hiring readiness indicator
- Missing skills tracker

Goal:
Turn NeuraHire into a recurring-use product.

---

# Technical Debt Backlog

Critical:

- JWT expiry
- Database migration system
- Better error handling
- Testing infrastructure

Medium:

- Redis cache
- Async processing
- Resume processing optimization

Low:

- UI cleanup
- Refactoring

---

# Future Architecture

User
↓
React Frontend
↓
FastAPI Backend
↓
Resume Service
↓
ML Service
↓
Embedding Service
↓
PostgreSQL + Vector Database

---

# Success Metrics

Technical:
- <2s API response target
- >80% test coverage
- <1% failure rate

Product:
- User retention
- Resume uploads/week
- Repeat usage

AI:
- Matching accuracy
- Recommendation quality
- User feedback score

---

# V3 Direction

- RAG system
- Personalized recommendations
- Learning from user feedback
- Candidate intelligence profiles
- Fine-tuned models
- Enterprise analytics

NeuraHire Goal:
Become an AI Career Intelligence ecosystem, not just a resume analyzer.