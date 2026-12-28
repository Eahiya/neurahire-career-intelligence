# =========================================
# backend/app/services/resume_scoring.py
# Unified Resume Scoring v5.0 (Universal Role Support)
# =========================================

import re
import logging
from typing import Dict, Any
from statistics import mean

logger = logging.getLogger("neurahire.resume_scoring")

from .ats_score import calculate_ats_score
from .similarity import calculate_similarity, detect_role_from_text, calculate_role_evidence, normalize_role_title, are_roles_adjacent
from .suggestor import find_missing_keywords, generate_suggestions
from .role_recommender import recommend_roles
from .performance_monitor import track_performance
from app.services.logger_service import log_event


# ===========================================================
# 🔹 Readability
# ===========================================================
def compute_readability_score(text: str) -> float:
    """Approximate Flesch Reading Ease (scaled 0–100) with parser-artifact filtering."""
    try:
        if not text:
            return 55.0

        # Clean parser section headers, HTML comments, and hidden texts
        text_clean = re.sub(r"=== SECTION:\s*\w+\s*===", "", text)
        text_clean = re.sub(r"<!--.*?-->", "", text_clean)
        text_clean = re.sub(r"\[hidden:?[^\]]*\]", "", text_clean, flags=re.IGNORECASE)
        text_clean = text_clean.strip()

        if len(text_clean.split()) < 20:
            return 55.0  # neutral baseline for short resumes

        # Fair splitting on periods, question/exclamation marks, newlines, tabs, and common bullets
        sentences = re.split(r"[.!?\n\r\t•|*♦▪■▶—\-]+", text_clean)
        sentences = [s.strip() for s in sentences if len(s.strip()) > 2]

        words = re.findall(r"\b[a-zA-Z]+\b", text_clean.lower())
        syllables = sum(_count_syllables(word) for word in words)

        num_sentences = max(len(sentences), 1)
        num_words = max(len(words), 1)

        # Cap the average words per sentence to 22.0 to prevent bullet clusters without periods from tanking readability
        words_per_sentence = min(num_words / num_sentences, 22.0)

        flesch = (
            206.835
            - 1.015 * words_per_sentence
            - 84.6 * (syllables / num_words)
        )

        # Enforce a healthy professional floor of 30.0 for actual text to prevent near-zero scores
        return round(max(30.0, min(100.0, flesch)), 2)
    except Exception:
        return 60.0


def _count_syllables(word: str) -> int:
    vowels = "aeiouy"
    word = word.lower()
    count = 0
    prev_vowel = False

    for ch in word:
        is_vowel = ch in vowels
        if is_vowel and not prev_vowel:
            count += 1
        prev_vowel = is_vowel

    if word.endswith("e") and count > 1:
        count -= 1

    return max(1, count)


# ===========================================================
# 🔹 Tone Analysis
# ===========================================================
def analyze_tone(text: str) -> Dict[str, float]:
    """Heuristic tone scoring (formal / confident / collaborative)."""

    if not text.strip():
        return {"formal": 0.0, "confident": 0.0, "team": 0.0}

    lower = text.lower()

    formal_words = [
        "professional", "organization", "responsible", "experience",
        "expertise", "demonstrated", "proficient", "developed", "supported",
        "maintained", "ensured", "created", "analyzed"
    ]
    confident_words = [
        "led", "achieved", "managed", "delivered", "built",
        "designed", "improved", "optimized", "completed", "resolved",
        "drove", "executed"
    ]
    team_words = [
        "team", "collaborated", "worked", "together",
        "cross-functional", "stakeholders", "partnered", "assisted",
        "facilitated", "guided"
    ]

    formal = sum(lower.count(w) for w in formal_words)
    confident = sum(lower.count(w) for w in confident_words)
    team = sum(lower.count(w) for w in team_words)

    total = formal + confident + team

    # Normalize baseline to prevent penalizing highly concise or non-native phrasing
    if total == 0:
        return {"formal": 33.33, "confident": 33.33, "team": 33.33}

    # Smooth the distribution so one category doesn't completely eclipse the others
    # just because a candidate wrote plainly.
    base_boost = 0.5
    total_adjusted = total + (base_boost * 3)

    return {
        "formal": round(((formal + base_boost) / total_adjusted) * 100, 2),
        "confident": round(((confident + base_boost) / total_adjusted) * 100, 2),
        "team": round(((team + base_boost) / total_adjusted) * 100, 2),
    }


# ===========================================================
# 🔹 Unified Scoring Pipeline (Universal Role Support)
# ===========================================================
@track_performance("total_pipeline_ms")
def resume_scoring_pipeline(resume_text: str, job_text: str) -> Dict[str, Any]:
    """
    Unified pipeline for full resume analysis with universal role detection.
    Supports 100+ job roles across all industries.
    """

    has_jd = bool(job_text and job_text.strip())

    # 🔹 Step 1: Detect job role from resume (Universal - works for ANY role)
    recommended_roles, role_confidences = recommend_roles(resume_text, top_n=3)
    detected_role = recommended_roles[0] if recommended_roles else None
    
    # Generate structured role evidence explanation (Phases 2-5)
    role_evidence_explanation = {}
    if detected_role:
        role_evidence_explanation = calculate_role_evidence(resume_text, detected_role)

    # 🔹 Step 2: Calculate all scores with role-aware skill detection
    ats_score = calculate_ats_score(resume_text, job_text)
    readability_score = compute_readability_score(resume_text)
    tone_scores = analyze_tone(resume_text)

    # Calculate resume structure score and warnings
    from .resume_parser import calculate_resume_structure_score
    struct_data = calculate_resume_structure_score(resume_text)
    structure_score = struct_data["overall_structure_score"]
    warnings = struct_data["warnings"]

    # Phase 3 layout_warning integration
    if warnings:
        for w in warnings:
            log_event(
                event_type="layout_warning",
                message=f"Layout warning detected during scoring: {w}",
                role=detected_role,
                confidence=role_evidence_explanation.get("confidence") if role_evidence_explanation else "Low",
                layout_score=structure_score,
                warning_count=len(warnings)
            )

    # Pass detected role to similarity for targeted skill matching
    similarity_score, ai_score, matched_skills, missing_skills = calculate_similarity(
        resume_text, job_text, detected_role=detected_role
    )

    # Generate recommendations only from verified signals and ban raw JD token extraction
    project_sig = role_evidence_explanation.get("signal_strengths", {}).get("projects", 1.0)
    experience_sig = role_evidence_explanation.get("signal_strengths", {}).get("experience", 1.0)
    
    missing_keywords = find_missing_keywords(resume_text, job_text)
    suggestions = generate_suggestions(
        missing_skills=missing_skills,
        project_score=project_sig,
        experience_score=experience_sig,
        detected_role=detected_role or "general"
    )

    tone_avg = mean(tone_scores.values()) if tone_scores else 0.0

    # ✅ Rebalanced weights — similarity (JD-driven) now weighs more than ATS (structure)
    # Without a JD, similarity_score is 0, so the pipeline naturally scores lower.
    final_score = int(round(
        (
            0.30 * ats_score         # Structure & keyword match
            + 0.35 * similarity_score # JD semantic alignment (most important)
            + 0.25 * ai_score         # Skill coverage
            + 0.10 * tone_avg         # Writing tone
        )
    ))

    final_score = int(max(0, min(100, final_score)))

    # === 7️⃣ Floor Rule: Strong evidence + low gaps cannot produce scores under 20% ===
    is_strong_evidence = role_evidence_explanation.get("confidence_score", 0.0) >= 70.0 if role_evidence_explanation else False
    is_low_gaps = len(missing_skills) <= 2
        
    if is_strong_evidence and is_low_gaps:
        final_score = max(final_score, 25.0)

    # === Phase 1: Smart Match Reweighting Floor for Students/Fresh Grads/Juniors ===
    if detected_role and len(resume_text.split()) > 5:
        confidence_score = role_evidence_explanation.get("confidence_score", 0.0) if role_evidence_explanation else 0.0
        role_evidence_exists = detected_role is not None and len(matched_skills) > 0
        
        if len(matched_skills) >= 7 and confidence_score >= 50.0 and role_evidence_exists:
            lower_res = resume_text.lower()
            exp_years = 0
            match_years = re.search(r"\b(\d{1,2})\s+years?\b", lower_res)
            match_yrs = re.search(r"\b(\d{1,2})\s+yrs?\b", lower_res)
            if match_years:
                exp_years = int(match_years.group(1))
            elif match_yrs:
                exp_years = int(match_yrs.group(1))
                
            is_student = any(w in lower_res for w in ["student", "intern", "internship", "undergraduate", "university", "college", "academic"])
            is_junior = any(w in lower_res for w in ["junior", "entry-level", "entry level", "associate"]) or (exp_years > 0 and exp_years <= 2.5)
            is_fresh_grad = any(w in lower_res for w in ["graduate", "b.sc", "b.a", "graduated", "degree", "class of 20", "class of 19"]) or (exp_years == 0 and not is_student)
            
            if is_junior:
                final_score = max(final_score, 55.0)
            elif is_fresh_grad:
                final_score = max(final_score, 50.0)
            elif is_student:
                final_score = max(final_score, 45.0)

    # === Phase 5 Collapse Floor Protection ===
    confidence_val = role_evidence_explanation.get("confidence_score", 0.0) if role_evidence_explanation else 0.0
    has_proj_val = False
    if role_evidence_explanation:
        has_proj_val = role_evidence_explanation.get("signal_strengths", {}).get("projects", 0.0) > 0.0
    if not has_proj_val:
        has_proj_val = any(w in resume_text.lower() for w in ["project", "projects", "built", "implemented"])

    if confidence_val > 60.0 and len(matched_skills) > 5 and has_proj_val:
        final_score = max(final_score, 45.0)

    # ✅ When no JD is provided, cap final_score — we cannot claim high confidence
    if not has_jd:
        final_score = min(final_score, 72.0)

    # === Phase 1: Smart Match Role Ontology Debugging Logs ===
    fallback_role = detect_role_from_text(resume_text)
    taxonomy_src = "Gemini AI Engine" if recommended_roles else "Heuristic Parsing"
    role_overlap_score = 0.0
    if detected_role and fallback_role and detected_role != "General" and fallback_role != "General":
        if are_roles_adjacent(detected_role, fallback_role):
            role_overlap_score = 20.0

    logger.debug(
        "Smart-match ontology: role=%s fallback=%s taxonomy=%s overlap=%s similarity=%s final=%s",
        normalize_role_title(detected_role), fallback_role, taxonomy_src,
        role_overlap_score, similarity_score, final_score,
    )

    return {
        "ats_score": int(round(ats_score)),
        "similarity_score": int(round(similarity_score)),
        "ai_score": int(round(ai_score)),
        "readability_score": int(round(readability_score)),
        "tone_scores": {k: int(round(v)) for k, v in tone_scores.items()} if tone_scores else {},
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "missing_keywords": missing_keywords,
        "suggestions": suggestions,
        "final_score": final_score,
        "detected_role": detected_role,  # 🆕 Include detected role in results
        "recommended_roles": recommended_roles,  # 🆕 All recommended roles
        "role_confidences": role_confidences,  # 🆕 Confidence scores for each role
        "overall_structure_score": structure_score,  # 🆕 Structure score
        "warnings": warnings,  # 🆕 Layout warnings
        "role_evidence_explanation": role_evidence_explanation,  # 🆕 Recruiter evidence breakdown
    }

# Scores users see always come from the heuristic pipeline. Measured on the
# matching evaluation (docs/EVALUATION.md), the LLM ranked resumes about as well
# but its 0-100 scale was inflated and flat: unrelated resumes averaged 44 and
# some scored in the 60s. The LLM still writes the feedback.
SCORE_FIELDS = (
    "ats_score", "similarity_score", "ai_score", "readability_score",
    "tone_scores", "final_score", "overall_structure_score",
)


async def async_resume_scoring_pipeline(resume_text: str, job_text: str) -> Dict[str, Any]:
    """
    Scores with the heuristic pipeline; when the LLM answers, its written
    analysis (suggestions, skills, roles, explanations) is added on top.
    If the LLM fails or times out, the heuristic result is returned alone.
    """
    from app.services.llm_scoring_engine import analyze_resume_with_llm
    import asyncio

    heuristic = await asyncio.to_thread(resume_scoring_pipeline, resume_text, job_text)
    try:
        # Strict timeout so the UI doesn't hang on a slow provider.
        llm = await asyncio.wait_for(analyze_resume_with_llm(resume_text, job_text), timeout=90.0)
    except Exception as e:
        log_event(event_type="llm_scoring_fallback", message=f"LLM engine failed/timed out, using heuristic analysis only: {e}")
        heuristic["score_source"] = "heuristic"
        heuristic["feedback_source"] = "heuristic"
        return heuristic

    log_event(event_type="llm_scoring_success", message="LLM analysis added to heuristic scores")
    merged = dict(llm)
    for field in SCORE_FIELDS:
        if field in heuristic:
            merged[field] = heuristic[field]
    merged["score_source"] = "heuristic"
    merged["feedback_source"] = "ai"
    return merged
