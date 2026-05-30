# NeuraHire: AI-Powered Career Intelligence & Recruitment Platform

NeuraHire is an enterprise-grade AI recruiting and career intelligence platform. It provides deep, actionable insights into candidate profiles, AI-driven simulated interviews, and advanced resume analysis tools. 

Designed with a premium "Apple Vision Pro/Linear-grade" user interface, NeuraHire redefines the standard for HR-tech software by prioritizing visual excellence, deep spatial UI dynamics, and real-time AI capabilities.

## 🚀 Key Features

*   **Intelligence Simulation Chamber:** A state-of-the-art AI interview cockpit where users can configure target roles and difficulty to practice with dynamic AI recruiter personas. The interface features multi-layered glass assessments, ambient glow telemetry, and segmented mode controls.
*   **Resume Analysis & Insights:** Deep parsing and intelligence scoring of user resumes. Provides an actionable breakdown of career trajectory, tech stacks, and domain expertise.
*   **Career Intelligence Vision:** AI-driven tracking of career progression, highlighting strengths, vulnerabilities, and targeted growth opportunities.
*   **Smart Matching:** Advanced semantic alignment engine that matches candidates against precise industry requirements and job descriptions.

## 🛠️ Technology Stack

*   **Frontend:** React, Vite, Vanilla CSS (Premium design system). Features highly customized CSS with `backdrop-filter`, `cubic-bezier` animations, and layered `box-shadow` structures.
*   **Backend:** Python, FastAPI, SQLAlchemy, Alembic (for database migrations).
*   **Database:** SQLite / PostgreSQL.
*   **AI Engine:** Integrates deep language models for evaluating context, extracting skills, and powering the Intelligence Simulation dialogue.

## 📁 Project Structure

```
.
├── backend/                  # Python/FastAPI server & AI logic
│   ├── app/                  # Application routing, models, and schemas
│   ├── alembic/              # Database migration scripts
│   ├── tests/                # Pytest suites for testing intelligence logic
│   └── requirements.txt      # Python dependencies
├── frontend/                 # React/Vite web application
│   ├── src/
│   │   ├── components/       # Reusable React components (UI/UX)
│   │   ├── pages/            # Core views (AIInterview, Dashboard, etc.)
│   │   └── styles/           # Global and component-specific CSS modules
│   └── package.json          # Node dependencies
└── ...
```

## 🏁 Getting Started

### Prerequisites

*   Node.js (v18+)
*   Python (3.11+)

### Backend Setup

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Create and activate a virtual environment:
    ```bash
    python -m venv venv
    source venv/bin/activate  # On Windows use `venv\Scripts\activate`
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Run database migrations (if applicable):
    ```bash
    alembic upgrade head
    ```
5.  Start the FastAPI development server:
    ```bash
    uvicorn app.main:app --reload
    ```

### Frontend Setup

1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Vite development server:
    ```bash
    npm run dev
    ```

## 🎨 Design Philosophy

NeuraHire utilizes a strict, custom design system (`design-system.css`). We prioritize:
*   **Visual Excellence:** Avoiding generic flat designs in favor of deep gradient overlays, sculpted corner radii, and machinated border reflections.
*   **Dynamic Interfaces:** Elements react spatially to the user. From ambient background elements (`orbPulse`) to micro-animations on hover states (`translateY(-2.5px)`), the UI feels alive.
*   **Semantic UI:** Consistent typography and color-coded telemetry provide clear, rapid cognition for recruiters and candidates alike.

## 📝 License

Proprietary Software. All rights reserved.
