# backend/app/services/recruiter_simulator.py
import json
import logging
from typing import Dict, Any

logger = logging.getLogger("neurahire.recruiter_simulator")

def build_recruiter_simulation_prompt(
    resume_text: str,
    target_role: str,
    persona: str = "startup"
) -> str:
    """
    Builds the system prompt to simulate how different recruiters interpret a resume.
    """
    
    base_instructions = """
You are an elite, highly critical technical recruiter. You are simulating your first 6-second skim of a candidate's resume.
Be brutally honest, high-signal, and extremely specific.
Do NOT give generic advice like "use action verbs".
Do NOT be overly positive or motivational.
"""

    if persona == "faang":
        persona_instructions = """
PERSONA: FAANG / Big Tech Recruiter
- Over-indexes on: scale, distributed systems, algorithmic complexity, impact metrics, engineering excellence.
- Rejects for: lack of scale, generic tooling over deep engineering, poor narrative, lack of ownership of outcomes.
- Expects: strict STAR format, massive quantifiable impact.
"""
    elif persona == "startup":
        persona_instructions = """
PERSONA: Series A/B Startup Recruiter
- Over-indexes on: speed, versatility, ownership, zero-to-one building, shipping culture, product mindset.
- Rejects for: overly narrow enterprise specialization, lack of ambiguity tolerance, slow pace signals.
- Expects: evidence of wearing multiple hats, moving fast, and direct business impact.
"""
    elif persona == "enterprise":
        persona_instructions = """
PERSONA: Fortune 500 Enterprise Recruiter
- Over-indexes on: stability, cross-functional collaboration, risk management, standard methodologies (Agile, SAFe), architecture.
- Rejects for: "cowboy coding", lack of process, inability to navigate large organizational structures.
- Expects: teamwork, reliable delivery, compliance/security awareness, enterprise tooling.
"""
    else:
        persona_instructions = """
PERSONA: General Tech Recruiter
- Looks for general fit, clear narrative, and strong skills alignment.
"""

    prompt = f"""
{base_instructions}
{persona_instructions}

Target Role: {target_role}

Resume Text:
{resume_text[:4000]} # Limit to avoid massive tokens if parsing failed, usually sufficient for skim

OUTPUT FORMAT:
You MUST return ONLY a raw JSON object with NO markdown formatting, NO backticks.
The JSON must have the following structure:
{{
    "first_impressions": ["impression 1", "impression 2"],
    "strongest_signals": ["signal 1", "signal 2"],
    "rejection_risks": ["risk 1", "risk 2"],
    "attention_drop_zones": ["zone 1", "zone 2"],
    "interview_likelihood": 75,
    "summary": "1 sentence brutal summary of the candidate's positioning."
}}
"""
    return prompt.strip()
