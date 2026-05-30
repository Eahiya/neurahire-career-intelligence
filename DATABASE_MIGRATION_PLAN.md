# Database Migration Plan: SQLite to PostgreSQL

## Objective
Migrate the NeuraHire database from SQLite to PostgreSQL to support production-scale data, concurrent access, and native JSONB indexing.

## Current State
- **Database**: SQLite (`neurahire.db`).
- **Models**: `users`, `reports`, `analysis_history`.
- **ORM**: SQLAlchemy 2.0.

## Migration Steps

### 1. Environment Preparation
- Provision a PostgreSQL instance (e.g., Supabase, Neon, or RDS).
- Update `.env` with the new `DATABASE_URL`:
  ```env
  DATABASE_URL=postgresql://user:password@host:port/dbname
  ```

### 2. Dependency Update
- Add `psycopg2-binary` to `requirements.txt` to support PostgreSQL connection.

### 3. Schema Sync
- SQLAlchemy `metadata.create_all()` will handle basic table creation on the new DB.
- Ensure `JSON` columns in `AnalysisHistory` correctly map to PostgreSQL `JSONB` for better performance.

### 4. Data Migration
- Use a tool like `pgloader` or a custom script to dump SQLite data and load into PostgreSQL.
- Recommended command for `pgloader`:
  ```bash
  pgloader neurahire.db postgresql://user:password@host:port/dbname
  ```

### 5. Code Adjustments
- `app/database.py` already handles conditional `connect_args`.
- Verify any date/time queries for dialect differences (SQLAlchemy usually abstracts this).

## Rollback Plan
- Keep `neurahire.db` as a backup.
- Reverting `DATABASE_URL` in `.env` to the SQLite path will immediately restore the previous state.

## Risk Level
Medium (Data integrity during transfer is the main concern).
