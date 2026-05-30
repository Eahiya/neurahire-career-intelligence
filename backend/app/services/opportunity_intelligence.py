# backend/app/services/opportunity_intelligence.py
import json

def build_opportunity_insight_prompt(
    opportunity: dict, 
    candidate_skills: list, 
    candidate_role: str,
    candidate_level: str = "Mid-Level",
    candidate_bio: str = ""
) -> str:
    """
    Constructs a highly structured prompt to generate AI Opportunity Insights 
    using qualitative labels, preventing hallucinations.
    """
    
    title = opportunity.get('title', 'Unknown Role')
    company = opportunity.get('company', 'Unknown Company')
    req_skills = opportunity.get('required_skills', [])
    
    prompt = f"""You are an elite AI Career Strategist and Tech Recruiter.
Evaluate the candidate's fit for the following opportunity.

CANDIDATE PROFILE:
- Target Role: {candidate_role}
- Career Level: {candidate_level}
- Skills: {', '.join(candidate_skills) if candidate_skills else 'None explicitly parsed'}
- Context/Bio: {candidate_bio if candidate_bio else 'Not provided'}

OPPORTUNITY:
- Role: {title}
- Company: {company}
- Required Skills: {', '.join(req_skills) if req_skills else 'General technical requirements'}

INSTRUCTIONS FOR PREMIUM RECRUITER INTELLIGENCE:
1. Provide a 'readiness_score' (0-100) based strictly on skill overlap and relevance.
2. Provide 'recruiter_confidence' as a qualitative label ONLY: "High", "Moderate", "Emerging", or "Limited".
3. Provide 3 to 4 'recruiter_reasoning' bullet points explaining WHY this is a match or mismatch. 
   CRITICAL RULE: You MUST reference actual profile context (skills, bio) and how they align with the role. Do not use generic fluff like "Your profile matches". Be highly specific (e.g., "Your experience with X strongly aligns with Y responsibilities").
4. List 'missing_skills' that the candidate must learn for this role.
5. Identify the 'biggest_blocker' and 'fastest_improvement' as short actionable phrases.

Return ONLY valid JSON in the exact format below, with no markdown formatting or backticks:
{{
  "readiness_score": 85,
  "recruiter_confidence": "High",
  "recruiter_reasoning": [
    "Strong Python overlap aligns well with the backend stack",
    "Missing containerization experience is a slight risk for deployment"
  ],
  "missing_skills": ["Docker", "Kubernetes"],
  "biggest_blocker": "Lack of deployment experience",
  "fastest_improvement": "Build a simple Dockerized API"
}}
"""
    return prompt

