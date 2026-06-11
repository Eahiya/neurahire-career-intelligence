# backend/app/services/role_recommender.py
"""
Role Recommendation System v3.0
-------------------------------
Universal role detection using hybrid AI + heuristic approach.
Supports 100+ predefined roles plus dynamic AI-powered role detection.
"""

import os
import re
import json
import time
import logging
import asyncio
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
from typing import Dict, List, Tuple, Optional

from .role_database import ROLE_SKILLS_DATABASE, get_all_roles, get_role_skills
from .performance_monitor import track_performance
from app.services.llm_gateway import llm_gateway

logger = logging.getLogger("neurahire.role_recommender")

# ===========================================================
# 🔹 Thread-Safe Sync Execution Helper
# ===========================================================
def _run_sync(coro):
    """Safely run async coroutines inside synchronous contexts, even when uvicorn loop is active."""
    try:
        loop = asyncio.get_event_loop()
    except RuntimeError:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
    
    if loop.is_running():
        with ThreadPoolExecutor(max_workers=1) as executor:
            future = executor.submit(lambda: asyncio.run(coro))
            return future.result()
    else:
        return loop.run_until_complete(coro)


# ===========================================================
# 🔹 Utility helpers
# ===========================================================
def _clean_text(text: str) -> str:
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s\+\#\/\-\.]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def ai_detect_roles(resume_text: str, top_n: int = 5) -> List[Tuple[str, float]]:
    """
    Use Centralized LLM Gateway to dynamically detect job roles from resume content.
    Returns list of (role, confidence) tuples.
    """
    prompt = f"""Analyze this resume and identify the TOP {top_n} most suitable job roles.

RESUME TEXT:
{resume_text[:4000]}

INSTRUCTIONS:
1. Identify specific job titles/roles that match the candidate's skills and experience
2. Consider both technical and non-technical roles
3. Return ONLY a JSON array in this exact format:
[
  {{"role": "Job Title", "confidence": 0.95, "reasoning": "brief explanation"}},
  {{"role": "Another Role", "confidence": 0.87, "reasoning": "brief explanation"}}
]

RULES:
- Role names should be standard industry job titles
- Confidence must be 0.0 to 1.0. If you are not confident, SCORE IT LOW.
- Be specific (e.g., "Senior Frontend Developer" not just "Developer")
- SEMANTIC GROUNDING: ONLY recommend roles strictly supported by the actual skills present. Do NOT hallucinate tech stacks or invent career paths.
- NO markdown, NO explanations outside JSON
"""

    try:
        max_retries = 2
        for attempt in range(max_retries):
            try:
                # Dispatch using synchronous thread execution
                coro = llm_gateway.generate(prompt=prompt, temperature=0.3)
                text = _run_sync(coro).strip()
                
                text = text.replace("```json", "").replace("```", "").strip()
                
                try:
                    roles_data = json.loads(text)
                    valid_roles = []
                    
                    if isinstance(roles_data, list):
                        role_list = roles_data
                    elif isinstance(roles_data, dict) and "roles" in roles_data:
                        role_list = roles_data["roles"]
                    else:
                        role_list = []
                        
                    for r in role_list:
                        if "role" in r and "confidence" in r:
                            conf = float(r["confidence"])
                            # Phase 10: Reject hallucinated or low-confidence recommendations
                            if conf >= 0.60:
                                valid_roles.append((r["role"], conf))
                    
                    return valid_roles
                except json.JSONDecodeError:
                    logger.warning("⚠️ AI role detection returned invalid JSON")
                    return []
                    
            except Exception as e:
                error_msg = str(e).lower()
                if "quota" in error_msg or "429" in error_msg or "rate" in error_msg or "resourceexhausted" in error_msg:
                    if attempt < max_retries - 1:
                        time.sleep(2 ** attempt)
                        continue
                raise
        
        return []
        
    except Exception as e:
        logger.error(f"❌ AI role detection error: {e}")
        return []


def ai_extract_skills_for_role(role: str, resume_text: str) -> List[str]:
    """
    Use Centralized LLM Gateway to extract relevant skills for a specific role from resume.
    """
    prompt = f"""For the job role "{role}", extract ALL relevant skills from this resume.

RESUME TEXT:
{resume_text[:3000]}

INSTRUCTIONS:
1. Extract skills that are specifically relevant to the role: {role}
2. Include both technical skills and soft skills
3. Return ONLY a JSON array of skill strings:
["skill1", "skill2", "skill3", ...]

RULES:
- Use standard industry terminology
- Include specific tools, technologies, and methodologies
- NO markdown, NO explanations
"""

    try:
        coro = llm_gateway.generate(prompt=prompt, temperature=0.2)
        text = _run_sync(coro).strip()
        
        text = text.replace("```json", "").replace("```", "").strip()
        
        try:
            skills = json.loads(text)
            if isinstance(skills, list):
                return [s.lower().strip() for s in skills if isinstance(s, str)]
        except json.JSONDecodeError:
            pass
            
        return []
        
    except Exception as e:
        logger.warning(f"⚠️ AI skill extraction error for {role}: {e}")
        return []


def extract_keywords(resume_text: str) -> List[str]:
    """
    Extract possible skill keywords from resume text.
    Returns both single tokens and meaningful phrases.
    """
    text = _clean_text(resume_text)
    
    # Simple word tokens
    tokens = set(text.split())
    
    # Complex multi-word phrases using strict boundary rules
    phrases_list = set()
    for skills in ROLE_SKILLS_DATABASE.values():
        for skill in skills:
            if len(skill.split()) > 1:
                if re.search(r'\b' + re.escape(skill) + r'\b', text):
                    phrases_list.add(skill)
    
    return list(tokens | phrases_list)


def _skill_match_score(resume_terms: set, role_skills: List[str]) -> float:
    """
    Compute a weighted match score for a role using strict boundaries.
    """
    score = 0.0
    matched_skills = []

    for skill in role_skills:
        skill_lower = skill.lower()
        for term in resume_terms:
            term_lower = term.lower()
            if skill_lower == term_lower:
                score += 1.0
                matched_skills.append(skill)
                break
            # Use regex boundaries for robust subset matching
            if bool(re.search(r'\b' + re.escape(skill_lower) + r'\b', term_lower)) or \
               bool(re.search(r'\b' + re.escape(term_lower) + r'\b', skill_lower)):
                # Decrease weight on partial matches
                if term_lower in ["in", "it", "on", "as", "or", "is", "a", "an", "the", "to", "for", "and", "by", "of"]:
                    continue
                score += 0.6
                matched_skills.append(f"{skill} (partial)")
                break

    return score / max(1, len(role_skills))


def heuristic_role_detection(resume_text: str, top_n: int = 5) -> List[Tuple[str, float]]:
    """
    Heuristic-based role detection using the comprehensive role database with strict evidence and bias filters.
    """
    if not resume_text.strip():
        return []

    text_clean = _clean_text(resume_text)
    
    # 1. Detect medical/culinary bias
    has_medical_bias = any(word in text_clean for word in ["patient", "clinical", "hospital", "medical", "nurse", "nursing", "registered nurse"])
    has_culinary_bias = any(word in text_clean for word in ["chef", "cooking", "kitchen", "culinary", "restaurant", "menu", "food"])
    
    # 2. Check for strong tech signals
    has_tech_signals = any(
        term in text_clean 
        for term in ["python", "django", "react", "javascript", "sql", "pytorch", "scikit-learn", "penetration testing", "cybersecurity", "html", "css"]
    )
    
    role_scores: Dict[str, float] = {}

    from .similarity import verify_role_evidence, calculate_role_evidence

    for role, skills in ROLE_SKILLS_DATABASE.items():
        role_lower = role.lower()
        
        # Prevent culinary profiles from matching tech roles
        if has_culinary_bias:
            if any(sr in role_lower for sr in ["engineer", "developer", "scientist", "analyst", "architect"]):
                continue
                
        # Prevent clinical/medical roles from matching tech candidates
        if has_tech_signals:
            if "nurse" in role_lower or "registered nurse" in role_lower or "clinical" in role_lower or "medical" in role_lower:
                continue
        elif has_medical_bias:
            if "engineer" in role_lower or "developer" in role_lower:
                continue
        else:
            if "nurse" in role_lower or "registered nurse" in role_lower or "clinical" in role_lower or "medical" in role_lower:
                continue
                
        # Skip generic non-tech corporate roles if tech signals are present
        if has_tech_signals:
            if "customer officer" in role_lower or "chief customer" in role_lower or "legal technology" in role_lower:
                continue
                
        # Prevent role drift on specialized roles
        if not verify_role_evidence(text_clean, role):
            continue

        # Calculate score using the Recruiter-Calibrated Weighted Evidence System
        evidence = calculate_role_evidence(resume_text, role)
        raw_score = evidence["confidence_score"] / 100.0
            
        role_scores[role] = raw_score

    # Sort roles by confidence
    sorted_roles = sorted(role_scores.items(), key=lambda x: x[1], reverse=True)
    top_roles = sorted_roles[:top_n]
    
    # Normalize confidence scores but only if we have meaningful matches
    if top_roles:
        max_score = max(score for _, score in top_roles)
        if max_score > 0.12:  # Enforce minimum raw score before full normalization
            normalized = [(role, round(score / max_score, 2)) for role, score in top_roles if score > 0.08]
            return normalized
        else:
            # Low confidence match, do not boost to 1.0!
            return [(role, round(score, 2)) for role, score in top_roles if score > 0.05]
    
    return []


@track_performance("role_predict_ms")
def recommend_roles(
    resume_text: str,
    top_n: int = 3
) -> Tuple[List[str], Dict[str, float]]:
    """
    Universal role recommendation using hybrid AI + heuristic approach.
    Supports 100+ predefined roles plus dynamic AI detection.
    """
    if not resume_text.strip():
        return [], {}

    all_detections: List[Tuple[str, float]] = []
    
    # 1. Try AI-powered role detection first (if available)
    # The llm_gateway provides simulated dynamic fallback or actual OpenRouter predictions
    try:
        ai_roles = ai_detect_roles(resume_text, top_n=top_n + 2)
        if ai_roles:
            all_detections.extend(ai_roles)
            logger.info(f"🤖 AI detected roles: {[r[0] for r in ai_roles]}")
    except Exception as e:
        logger.warning(f"⚠️ AI role detection failed: {e}")
    
    # 2. Fallback to heuristic detection from database
    heuristic_roles = heuristic_role_detection(resume_text, top_n=top_n + 3)
    if heuristic_roles:
        all_detections.extend(heuristic_roles)
        logger.info(f"📊 Heuristic detected roles: {[r[0] for r in heuristic_roles]}")
    
    # 3. Merge and deduplicate results
    role_confidence: Dict[str, float] = {}
    for role, confidence in all_detections:
        role_clean = role.strip()
        # If role exists in both, take max confidence
        if role_clean in role_confidence:
            role_confidence[role_clean] = max(role_confidence[role_clean], confidence)
        else:
            role_confidence[role_clean] = confidence
    
    # Sort by confidence and get top N
    sorted_roles = sorted(role_confidence.items(), key=lambda x: x[1], reverse=True)
    top_roles = sorted_roles[:top_n]
    
    recommendations = [role for role, _ in top_roles]
    
    # Ensure minimum confidence for better UX
    final_confidences = {}
    for role, conf in role_confidence.items():
        # Boost low confidence scores slightly for display
        display_conf = max(0.3, conf) if conf > 0 else 0.0
        final_confidences[role] = round(display_conf, 2)
    
    return recommendations, final_confidences
