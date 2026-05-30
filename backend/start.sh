#!/usr/bin/env bash
set -e

# if Render doesn't expose PORT, default to 8000
PORT_NUMBER=${PORT:-8000}
echo "Starting FastAPI on port: ${PORT_NUMBER}"

# run uvicorn with the evaluated numeric port
exec python -m uvicorn app.main:app --host 0.0.0.0 --port "${PORT_NUMBER}"
