# NeuraHire Model Relationship Map

Below is the database relationship map representing NeuraHire's production sidecar schema architecture.

```mermaid
erDiagram
    User ||--o{ Report : "has"
    User ||--o{ AnalysisHistory : "has"
    User ||--|| CandidateProfile : "possesses (sidecar)"
    User ||--|| CareerMemory : "possesses (sidecar)"
    
    AnalysisHistory ||--|| IntelligenceMetadata : "annotates (sidecar)"

    User {
        Integer id PK
        String name
        String email
        String password
    }

    Report {
        Integer id PK
        String report_id UK
        Float similarity_score
        Float ai_score
        Float ats_score
        String matched_skills
        String missing_skills
        String suggestions
        Integer user_id FK
    }

    AnalysisHistory {
        Integer id PK
        Integer user_id FK
        String resume_name
        String resume_hash
        Integer resume_version
        Float ats_score
        Float similarity_score
        Float ai_score
        Float readability_score
        JSON tone
        Float final_score
        JSON recommended_roles
        JSON confidence_scores
        DateTime created_at
    }

    IntelligenceMetadata {
        Integer id PK
        Integer analysis_id FK
        Float semantic_score
        Integer cache_hit
        Integer latency_ms
        String embedding_provider
        String failure_reason
        JSON insights
        DateTime created_at
    }

    CandidateProfile {
        Integer id PK
        Integer user_id FK "UK"
        JSON career_interests
        JSON target_roles
        String bio
        String github_url
        String linkedin_url
        JSON skills_summary
        DateTime created_at
    }

    CareerMemory {
        Integer id PK
        Integer user_id FK "UK"
        JSON target_roles_history
        JSON skills_history
        JSON career_readiness_history
        JSON career_momentum_history
        JSON resume_versions
        JSON milestones
        DateTime updated_at
    }
```

---

## Relationship Overview & Cardinallities

1. **User ↔ AnalysisHistory (1:N)**: An individual candidate uploads multiple resumes over time. Deleting a User cascadingly purges all historical analyses.
2. **AnalysisHistory ↔ IntelligenceMetadata (1:1)**: A dedicated performance sidecar mapping deep semantic analytics. This maintains high normalization levels on standard history fields.
3. **User ↔ CandidateProfile (1:1)**: A persistent static profile sidecar containing user metadata (bio, target goals, LinkedIn/Github links).
4. **User ↔ CareerMemory (1:1)**: A long-term state-tracking memory ledger containing historical progress indices, milestone chips, and narrative descriptions.
