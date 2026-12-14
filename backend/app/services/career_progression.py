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

def build_weekly_report_prompt(candidate_role: str, health_score: int | None, ats_history: list) -> str:
    """
    Prompt for a short progress report. ats_history is the user's real ATS
    scores, oldest first; the model must describe only what they show.
    """
    if len(ats_history) >= 2:
        history = ", ".join(str(round(v)) for v in ats_history)
        history_line = f"ATS scores of their resume checks, oldest to newest: {history}"
    elif ats_history:
        history_line = f"One resume check so far, ATS score {round(ats_history[0])}. No change can be measured yet."
    else:
        history_line = "No resume checks yet."
    prompt = f"""You are a career coach.
Write a short progress report for this candidate.

CANDIDATE CONTEXT:
- Target role: {candidate_role}
- Career health: {_health_text(health_score)}
- {history_line}

INSTRUCTIONS:
1. 'summary': 2-3 sentences on where they stand, using only the facts above.
2. 'highlights': up to 3 short points. Only state a change if the scores above show it. Do not claim
   new opportunities, unlocked roles, or improvements that the data does not show.
3. 'next_focus': one sentence on the single most useful thing to do next.
4. Be plain and specific; no motivational filler.

Return ONLY valid JSON, with no markdown formatting or backticks:
{{
  "summary": "Your latest resume scores 73 for ATS, up from 63 on your first check. The skills section is now the strongest part.",
  "highlights": ["ATS score rose from 63 to 73 across two checks."],
  "next_focus": "Add numbers to your experience bullets, then check again."
}}
"""
    return prompt

def build_twin_prompt(candidate_role: str, candidate_skills: list, target_role: str) -> str:
    """Ask for a suggested path to the next role. No statistics: the model has no
    data about real people, so counts, percentages and salaries would be invented."""
    target = target_role if target_role else "Senior " + candidate_role
    prompt = f"""You are a career coach.
Suggest how this candidate could move from their current role to the target role.

CANDIDATE CONTEXT:
- Current role: {candidate_role}
- Target role: {target}
- Skills found in their resume: {', '.join(candidate_skills)[:200] if candidate_skills else 'not known'}

INSTRUCTIONS:
1. 'skills': the 3 skills most worth adding for the target role that are not already listed above.
2. 'steps': exactly 2 concrete steps (one sentence each), such as a project to build or a topic to prepare for interviews.
3. Do NOT include numbers of people, percentages, salaries, response rates or any other statistic,
   and do not claim what other people did. You have no such data.

Return ONLY valid JSON, with no markdown formatting or backticks:
{{
  "skills": ["System Design", "Kubernetes", "GraphQL"],
  "steps": [
    "Build and deploy a small service end to end, then write up the design decisions.",
    "Practise explaining one past project's trade-offs in under two minutes."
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

