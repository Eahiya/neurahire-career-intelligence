#!/usr/bin/env bash
# Production entrypoint: bring the database schema up to date, then serve.
set -euo pipefail
cd "$(dirname "$0")"

PORT_NUMBER=${PORT:-8000}

echo "Applying database migrations..."
python -m alembic upgrade head

echo "Starting FastAPI on port: ${PORT_NUMBER}"
exec python -m uvicorn app.main:app --host 0.0.0.0 --port "${PORT_NUMBER}"
