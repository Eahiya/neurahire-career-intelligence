# Intelligence Data Flow: Shadow Mode v2.0

## Overview
This document describes the decoupled "Sidecar" architecture used to persist experimental intelligence telemetry without affecting production performance or data integrity.

## The Pipeline

### 1. Resume Upload & Parsing
- **Trigger**: User uploads a PDF resume via `/api/analyze_v2`.
- **Process**: `extract_text_from_pdf` generates raw text.

### 2. Traditional Analysis (Production)
- **Process**: `resume_scoring_pipeline` calculates keyword-based scores (ATS, Tone, Readability).
- **Process**: `AnalysisHistory` entry is created and committed to the database.
- **Output**: The production `analysis_id` is captured.

### 3. Response Delivery
- **Action**: The API returns the traditional scores and feedback to the user immediately.
- **Latency**: Minimal; unaffected by intelligence logic.

### 4. Shadow Intelligence (Background)
- **Trigger**: FastAPI `BackgroundTasks` starts `get_experimental_semantic_score_safe`.
- **Process**: 
    - LLM/Embedding calls are made with exponential backoff and a 5s timeout.
    - Semantic similarity is calculated against the Job Description.

### 5. Sidecar Persistence (IntelligenceMetadata)
- **Trigger**: Completion of background intelligence task.
- **Process**: 
    - Telemetry (score, latency, failure reason) is written to the `intelligence_metadata` table.
    - Linked to `analysis_history` via `analysis_id`.
- **Isolation**: Wrapped in a standalone `SessionLocal` context and global `try/except`. A failure here never rolls back the parent analysis.

## Visual Flow
```mermaid
sequenceDiagram
    participant User
    participant API as analyze_v2
    participant DB as SQLite/PG
    participant BG as Background Task
    participant AI as Gemini API

    User->>API: Upload Resume
    API->>DB: Save AnalysisHistory
    DB-->>API: analysis_id
    API-->>User: Return Traditional Scores
    Note right of API: Response Sent!
    
    API->>BG: Trigger Intelligence
    loop Retries
        BG->>AI: Fetch Embeddings
        AI-->>BG: Vector Data
    end
    BG->>DB: Save IntelligenceMetadata (Linked to analysis_id)
```
