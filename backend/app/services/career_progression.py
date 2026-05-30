# backend/app/services/career_progression.py
import json

def build_career_missions_prompt(candidate_skills: list, candidate_role: str, health_score: int, recent_weaknesses: list) -> str:
    """
    Constructs a prompt to generate 3 highly targeted career missions.
    Missions must be actionable, professional, and not generic.
    """
    
    prompt = f"""You are an elite AI Career Strategist.
Generate 3 highly personalized, actionable "Career Missions" for this candidate to improve their market readiness.

CANDIDATE:
- Target Role: {candidate_role}
- Skills: {', '.join(candidate_skills) if candidate_skills else 'None explicitly parsed'}
- Career Health Score: {health_score}/100
- Recent Weaknesses Identified: {', '.join(recent_weaknesses) if recent_weaknesses else 'None'}

INSTRUCTIONS:
1. Generate exactly 3 missions.
2. Each mission must have a 'title' (short action phrase), 'reason' (why it matters for recruiter alignment), and 'impact' (e.g., "High", "Moderate").
3. DO NOT use generic productivity tasks (like "Update LinkedIn"). Focus on specific skill gaps, portfolio evidence, or ATS alignment.
4. Provide 'estimated_time' (e.g., "1 week", "2 days").

Return ONLY valid JSON in the exact format below, with no markdown formatting or backticks:
{{
  "missions": [
    {{
      "title": "Add measurable project outcomes to Resume",
      "reason": "Improves recruiter readability and proves business impact.",
      "impact": "High",
      "estimated_time": "2 days"
    }}
  ]
}}
"""
    return prompt

def build_weekly_report_prompt(candidate_role: str, health_score: int, unlocked_roles: list) -> str:
    """
    Constructs a prompt for a concise weekly career progression report.
    """
    prompt = f"""You are an elite AI Career Strategist.
Generate a professional, concise weekly career progression report for the candidate.

CANDIDATE CONTEXT:
- Target Role: {candidate_role}
- Current Career Health: {health_score}/100
- Newly Unlocked Opportunity Types: {', '.join(unlocked_roles) if unlocked_roles else 'None specifically tracked yet'}

INSTRUCTIONS:
1. Write a 3-4 sentence professional summary of their momentum.
2. Highlight 3 bullet points of "Key Improvements" or "Unlocks".
3. Provide a 1-sentence "Next Strategic Focus".
4. Tone must be recruiter-grade, strategic, avoiding generic motivational fluff.

Return ONLY valid JSON in the exact format below, with no markdown formatting or backticks:
{{
  "summary": "Your profile alignment for ML Engineering has strengthened this week, unlocking enterprise-tier analytics opportunities. Market readiness is growing.",
  "highlights": [
    "ATS readability improved by restructuring technical skills.",
    "Unlocked Mid-Level Data Analyst opportunities.",
    "Python integration experience recognized as a core strength."
  ],
  "next_focus": "Focus on deploying a containerized API to resolve the biggest deployment blocker."
}}
"""
    return prompt
