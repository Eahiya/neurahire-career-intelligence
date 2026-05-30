# Career Memory System Report

## 1. Data Flow Architecture

The Career Memory System uses a completely decoupled, sidecar storage architecture mapping directly to the primary user database:

```mermaid
graph TD
    User([User Client]) -->|Requests Profile| API[Profile Routes /api/profile]
    API -->|Calls Profile Service| CPS[career_profile_service.py]
    CPS -->|Queries DB| AH[AnalysisHistory Table]
    CPS -->|Queries DB| IM[IntelligenceMetadata Table]
    CPS -->|Invokes Engine| CGE[career_growth_engine.py]
    CPS -->|Invokes Memory Service| CMS[career_memory_service.py]
    
    CMS -->|Sync / Write| CM[CareerMemory Table]
    CMS -->|Returns Story & Milestones| CPS
    CPS -->|Dynamic Hydrated JSON| API
    API -->|Aggregated Career Payload| User
```

### Flow Steps:
1. When a user requests the `/api/profile` route, `career_profile_service.py` is invoked.
2. The service queries all histories and metadata associated with `user_id`.
3. It passes this information to `career_memory_service.py` to synchronize state.
4. `career_memory_service.py` runs a chronological comparison (oldest upload vs. newest upload) to compute:
   - **Growth Story**: A natural language narrative describing the user's targeted career shift or competency level acceleration.
   - **Achievements / Milestones**: Dynamic items such as `First Resume Analyzed`, `High Readiness Unlocked` (score > 80), or `Core Skills Added`.
   - **Progress Badges**: Chips like `Fast Improver`, `Skill Collector`, and `High Achiever`.
5. These values are saved into the sidecar `CareerMemory` database table for persistence and returned back to the hydration pipeline for frontend rendering.

---

## 2. Memory Strategy

- **Historical Deduplication**: To keep db size minimal, only high-level summary structures (skills arrays, score indices, and milestone strings) are serialized as standard JSON fields inside `career_memories`. We avoid copying heavy raw ATS match bodies or paragraph summaries.
- **Graceful Fallbacks (Phase 5)**:
  - **New Users**: Generates a welcoming growth story advising them to upload their first file and loads a default "Welcome to NeuraHire" milestone chip.
  - **Single Resume Users**: Detects exactly 1 history row, setting a "mapping track established" narrative baseline and a single initialization milestone card.
  - **Historical Timeline Gaps**: Handles missing records gracefully by converting missing model inputs to standard structural default objects.

---

## 3. Future Opportunities

1. **Semantic Drift Alerts**: Evaluate changes in semantic embeddings across consecutive uploads to flag if a candidate's focus is unintentionally drifting away from their main target roles.
2. **Dynamic Accomplishment Verification**: Integrate with open professional platforms (like LinkedIn or Github) to verify recommended action accomplishments in real time and automatically push milestone achievements to the candidate's career timeline.
3. **AI Narrative Synthesis**: Integrate lightweight LLM calls to translate historical milestone strings into full, customized cover letter paragraphs or interview intro answers.
