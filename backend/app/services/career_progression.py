# backend/app/services/career_progression.py

def _health_text(health_score) -> str:
    return f"{health_score}/100" if health_score is not None else "not measured yet (no resume checked)"


def build_career_missions_prompt(candidate_skills: list, candidate_role: str, health_score: int | None, recent_weaknesses: list) -> str:
    """
    Constructs a prompt to generate 3 highly targeted career missions.
    Missions must be actionable, professional, and not generic.
    """
    
    prompt = f"""You are an elite AI Career Strategist.
Generate 3 highly personalized, actionable "Career Missions" for this candidate to improve their market readiness.

CANDIDATE:
- Target Role: {candidate_role}
- Skills: {', '.join(candidate_skills) if candidate_skills else 'None explicitly parsed'}
- Career Health Score: {_health_text(health_score)}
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

def build_weekly_report_prompt(candidate_role: str, health_score: int | None, unlocked_roles: list) -> str:
    """
    Constructs a prompt for a concise weekly career progression report.
    """
    prompt = f"""You are an elite AI Career Strategist.
Generate a professional, concise weekly career progression report for the candidate.

CANDIDATE CONTEXT:
- Target Role: {candidate_role}
- Current Career Health: {_health_text(health_score)}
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

def build_twin_prompt(candidate_role: str, candidate_skills: list, target_role: str) -> str:
    prompt = f"""You are an elite AI Career Pathing Engine.
Based on the candidate's current profile, predict the career trajectory by analyzing similar 'twins' in the industry.

CANDIDATE CONTEXT:
- Current Base Role: {candidate_role}
- Target Next Role: {target_role if target_role else 'Senior ' + candidate_role}
- Core Skills: {', '.join(candidate_skills)[:200] if candidate_skills else 'General'}

INSTRUCTIONS:
1. Come up with a realistic 'twinsCount' (e.g. 500-1500).
2. Suggest the top 3 'topSkillsAcquired' that helped these twins transition to the target role.
3. Suggest a realistic 'averageSalaryIncrease' (e.g., "$25,000" or "20%").
4. Provide exactly 2 'insights' (1-2 sentences each) about what these twins did to succeed (e.g., certifications, interview prep, specific projects).

Return ONLY valid JSON in the exact format below, with no markdown formatting or backticks:
{{
  "twinsCount": 784,
  "baseRole": "{candidate_role}",
  "targetRole": "{target_role if target_role else 'Senior ' + candidate_role}",
  "topSkillsAcquired": ["Next.js", "System Design", "GraphQL"],
  "averageSalaryIncrease": "$28,500",
  "insights": [
    "82% of your twins completed a System Design mock interview before receiving an offer.",
    "Twins who added 'Next.js' to their skills section saw a 45% higher recruiter response rate."
  ]
}}
"""
    return prompt

def build_constellation_prompt(candidate_role: str, candidate_skills: list, target_role: str) -> str:
    prompt = f"""You are an elite AI Career Pathing Engine.
Generate a career constellation graph (nodes and links) for a candidate.

CANDIDATE CONTEXT:
- Current Role: {candidate_role}
- Target Role: {target_role if target_role else 'Senior ' + candidate_role}
- Current Skills: {', '.join(candidate_skills)[:100] if candidate_skills else 'General'}

INSTRUCTIONS:
1. Generate nodes for:
   - Group 1: 'You' (val: 20)
   - Group 2: Top 4 'Current Skills' (val: 10)
   - Group 3: 2 'Target Roles' (val: 25)
   - Group 4: 3 'Missing Skills' to reach target (val: 8)
2. Generate links:
   - 'You' connects to all Current Skills.
   - Current Skills connect to Target Roles they are relevant to.
   - Missing Skills connect to Target Roles they are relevant to.

Return ONLY valid JSON in the exact format below, with no markdown formatting or backticks:
{{
  "nodes": [
    {{"id": "You", "group": 1, "val": 20, "color": "#6366f1"}},
    {{"id": "React", "group": 2, "val": 10, "color": "#10b981"}},
    {{"id": "Senior Frontend", "group": 3, "val": 25, "color": "#f59e0b"}},
    {{"id": "System Design", "group": 4, "val": 8, "color": "#ef4444"}}
  ],
  "links": [
    {{"source": "You", "target": "React"}},
    {{"source": "React", "target": "Senior Frontend"}},
    {{"source": "System Design", "target": "Senior Frontend"}}
  ]
}}
"""
    return prompt

