# NeuraHire Architecture

## Overview
NeuraHire is an AI-powered resume analyzer built with a React frontend and a FastAPI backend. It uses AI services (Gemini, OpenRouter) to provide ATS scoring, feedback, and optimization suggestions.

## Tech Stack
- **Frontend**: React, Vite, Framer Motion, CSS.
- **Backend**: Python, FastAPI.
- **Database**: SQLite (current), preparing for PostgreSQL.
- **AI**: Gemini API, OpenRouter.

## Project Structure
- `frontend/`: React application.
- `backend/`: Python API service.

## Key Components
### Frontend
- `src/App.jsx`: Main entry point and routing.
- `src/context/AuthContext.jsx`: Authentication state management.
- `src/pages/ResumeFeedback.jsx`: Analysis results display.
- `src/components/UploadForm.jsx`: Resume upload logic.

### Backend
- `app/main.py`: API entry point.
- `app/auth.py`: Authentication logic (JWT).
- `app/database.py`: Database connection and session management.
- `app/routers/`: API route definitions.
- `app/services/`: Business logic and AI integrations.
