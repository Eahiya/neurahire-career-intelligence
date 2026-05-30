# backend/app/services/career_trajectory.py

def build_career_trajectory_prompt(
    candidate_skills: list, 
    candidate_role: str,
    candidate_level: str = "Mid-Level",
    candidate_bio: str = ""
) -> str:
    """
    Constructs a highly structured prompt to predict career trajectories,
    using qualitative labels and strict JSON formatting to prevent hallucinations.
    """
    
    prompt = f"""You are an elite AI Career Strategist.
Evaluate the candidate's current profile and predict realistic adjacent career trajectories.

CANDIDATE PROFILE:
- Current Target Role: {candidate_role}
- Career Level: {candidate_level}
- Parsed Skills: {', '.join(candidate_skills) if candidate_skills else 'None explicitly parsed'}
- Context/Bio: {candidate_bio if candidate_bio else 'Not provided'}

INSTRUCTIONS FOR INTELLIGENT TRAJECTORY:
1. Provide 3-4 'trajectory_roles' that represent realistic adjacent or next-step careers for this candidate, considering their specific context and level.
2. For each trajectory, provide a 'transition_readiness' (0-100 percentage).
3. For each trajectory, list 2-3 'missing_skills'.
4. Provide a 'trajectory_confidence' label ONLY: "High", "Moderate", "Emerging", or "Limited".
5. Provide overall 'market_demand' and 'competition_level' as qualitative labels (e.g. "High", "Moderate", "Low"). DO NOT use fake percentages.
6. Recommend 3 'next_steps' to unlock these pathways. Ensure these steps are highly contextualized to their bio and current level, avoiding generic advice.

Return ONLY valid JSON in the exact format below, with no markdown formatting or backticks:
{{
  "trajectory_confidence": "High",
  "market_demand": "High",
  "competition_level": "Moderate",
  "trajectory_roles": [
    {{
      "role": "Machine Learning Engineer",
      "transition_readiness": 65,
      "missing_skills": ["Docker", "Model Deployment"]
    }}
  ],
  "next_steps": [
    "Learn Docker for containerization",
    "Add a deployment project to your portfolio"
  ]
}}
"""
    return prompt
