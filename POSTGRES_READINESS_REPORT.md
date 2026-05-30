# PostgreSQL Production Readiness Report

## 1. Schema & Model Audit

An in-depth structural audit of NeuraHire’s existing SQLite models (`User`, `Report`, `AnalysisHistory`, `IntelligenceMetadata`, `CandidateProfile`, `CareerMemory`) was executed to prepare for enterprise-grade PostgreSQL performance.

### A. Duplicate Fields & Data Redundancy
* **Core Score Duplication**: The legacy `Report` table stores `similarity_score`, `ai_score`, and `ats_score`. The `AnalysisHistory` table duplicate-stores `ats_score`, `similarity_score`, and `ai_score`.
  * *Production Recommendation*: Once the database migration completes, phase out the `Report` table entirely, consolidating all history queries to use the modern, version-controlled `AnalysisHistory` records.
* **Target & Competency Overlap**: `CandidateProfile` holds `target_roles` and `skills_summary` while `CareerMemory` records `target_roles_history` and `skills_history`.
  * *Production Recommendation*: Maintain both but separate their logical roles. `CandidateProfile` represents active **user-curated intentions** (e.g., target salary, manual skills), while `CareerMemory` acts as a **system-generated chronological ledger** updated automatically via AI telemetry.

### B. Relationship Weaknesses
* **Missing Explicit Cascades**: Foreign keys in `analysis_history`, `intelligence_metadata`, `candidate_profiles`, and `career_memories` lack explicit `ondelete="CASCADE"` constraints. Deleting a user profile will leave orphaned metadata or fail due to referential integrity violations.
* **Loose Querying**: Relations between sidecar models (e.g., `CandidateProfile` and `CareerMemory`) are queried dynamically inside service logic rather than mapping clean SQLAlchemy `relationship()` bindings.

### C. Future Migration Risks
* **Implicit JSON Parsing**: SQLite dynamically accepts strings or arrays for JSON fields. PostgreSQL strictly validates JSON structure upon insert. If legacy data has malformed lists or plain text in JSON fields, the migration will throw parse violations.

---

## 2. Sidecar Architecture Assessment

### Is the Sidecar Strategy sustainable?
**Yes, it is highly sustainable.** The decision to separate `IntelligenceMetadata`, `CandidateProfile`, and `CareerMemory` from the primary `User` authentication table is an architectural best practice.

### Architectural Rationale:
1. **Decoupled Telemetry**: Heavy read/write operations during AI analysis or recommendation generation do not lock the mission-critical `users` table, ensuring the UI/login flow is never sluggish.
2. **Horizontal Scaling**: In high-load production, the sidecar tables can be partitioned or moved to an isolated database instance without touching user core tables.
3. **Database Normalization**: Separating system memory from core authentication prevents bloating the main table, keeping authentication fetches extremely slim and memory-efficient.

---

## 3. PostgreSQL Optimization Strategies

### A. JSONB Upgrades
Replace all standard `JSON` types in SQLAlchemy models with PostgreSQL native `JSONB` for binary serialization, enabling index support and faster queries.

| Model | Column | Data Type | Production Action |
| :--- | :--- | :--- | :--- |
| `AnalysisHistory` | `recommended_roles` | `JSON` → `JSONB` | Native JSONB |
| `IntelligenceMetadata` | `insights` | `JSON` → `JSONB` | Native JSONB |
| `CareerMemory` | `skills_history` | `JSON` → `JSONB` | Native JSONB |
| `CareerMemory` | `milestones` | `JSON` → `JSONB` | Native JSONB |

### B. Query & Index Suggestions
To support instant timeline renderings and coaching recommendations, the following indexes are required:

1. **GIN Index (Generalized Inverted Index)**:
   ```sql
   CREATE INDEX idx_history_recommended_roles ON analysis_history USING gin (recommended_roles);
   CREATE INDEX idx_memory_skills_history ON career_memories USING gin (skills_history);
   CREATE INDEX idx_metadata_insights ON intelligence_metadata USING gin (insights);
   ```
2. **Composite B-Tree Indexes**:
   Optimize historical timeline reads (chronological ordering) by indexing foreign key + date pairs:
   ```sql
   CREATE INDEX idx_history_user_date ON analysis_history (user_id, created_at DESC);
   ```
3. **Unique Index**:
   Keep `resume_hash` checks fast to identify pre-existing resumes:
   ```sql
   CREATE UNIQUE INDEX idx_history_resume_hash ON analysis_history (resume_hash) WHERE resume_hash IS NOT NULL;
   ```

### C. Constraints & Cascades
Production-safe model upgrades to ensure referential safety:

```python
# AnalysisHistory FK
user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

# IntelligenceMetadata FK
analysis_id = Column(Integer, ForeignKey("analysis_history.id", ondelete="CASCADE"), nullable=False)

# CandidateProfile / CareerMemory FK
user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)
```
