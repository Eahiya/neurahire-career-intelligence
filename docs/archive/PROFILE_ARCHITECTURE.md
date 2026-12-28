# Career Profile Architecture: Future Evolution

## Current State (Phase 1)
The Career Profile is currently implemented as a sidecar infrastructure layer to avoid breaking the core Dashboard and Authentication flows. 
- **Frontend**: Basic placeholder route (`/career-profile`) integrated into the global navigation (dropdown & mobile drawer).
- **Backend**: An isolated `CandidateProfile` SQLAlchemy model linked to `users.id` via Foreign Key, explicitly designed NOT to alter the `User` auth schema.

## Core Schema (CandidateProfile)
- `user_id` (Integer, FK -> users.id, Unique)
- `career_interests` (JSON)
- `target_roles` (JSON)
- `bio` (String)
- `github_url` (String)
- `linkedin_url` (String)
- `skills_summary` (JSON)
- `created_at` (DateTime)

## Future Implementation Roadmap

### Phase 2: Data Hydration & API Integration
1. **API Endpoints**: 
   - `GET /api/profile` (fetch current user's profile)
   - `PUT /api/profile` (update profile)
2. **Onboarding Flow**: Allow new users to set initial `target_roles` and `career_interests`.
3. **Frontend Integration**: Replace placeholder text in `CareerProfile.jsx` with actual user data fetched from the API.

### Phase 3: AI-Driven Auto-Updates
1. **Smart Extraction**: When a user uploads a resume, the Smart Match engine extracts a `skills_summary` and updates the profile automatically (if missing).
2. **Timeline Generation**: Parse the resume timeline into the profile to allow persistent visual tracking over time.

### Phase 4: Proactive Intelligence
1. **Learning Recommendations**: Use the profile's `skills_summary` and `target_roles` to proactively suggest courses, certifications, or project topics.
2. **Personalized Analysis**: The core analyzer will cross-reference the uploaded resume against the user's persistent `target_roles` to provide highly contextualized feedback, rather than relying strictly on ad-hoc job descriptions.

## Risk Management & Guardrails
- **Decoupled Auth**: The `User` model handles auth; `CandidateProfile` handles intelligence. This prevents heavy JSON columns from slowing down authentication or session management.
- **Opt-in Syncing**: AI should never aggressively overwrite manual user inputs (`bio`, `target_roles`).
