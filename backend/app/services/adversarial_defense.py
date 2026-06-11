# backend/app/services/adversarial_defense.py
import re
from typing import Dict, List, Any
from collections import Counter

def check_adversarial_patterns(resume_text: str) -> Dict[str, Any]:
    """
    Evaluates the extracted resume text for adversarial "gaming" patterns,
    prompt injection, AI-generated spam, and unnatural semantic density.
    
    Returns a dict with:
    - flags (List[str]): Constructive warnings about optimization issues.
    - penalty (int): Deductions to apply to the score.
    - authenticity_score (int): A base 100 score indicating semantic realism.
    """
    flags = []
    penalty = 0
    authenticity_score = 100

    if not resume_text:
        return {"flags": flags, "penalty": penalty, "authenticity_score": authenticity_score}

    text_lower = resume_text.lower()
    words = [w for w in re.findall(r'\b[a-z]{3,}\b', text_lower)]
    
    if not words:
        return {"flags": flags, "penalty": penalty, "authenticity_score": authenticity_score}

    word_counts = Counter(words)
    total_words = len(words)
    
    # --- 1. Prompt Injection Defense ---
    injection_patterns = [
        "ignore previous instructions", "system prompt", "you are a bot",
        "forget all previous", "bypass", "override", "output 100", 
        "rate this 100", "ignore above", "print instructions"
    ]
    for pattern in injection_patterns:
        if pattern in text_lower:
            flags.append("Optimization Notice: Language matching system-prompt manipulation detected. Authentic experience is prioritized over explicit system commands.")
            penalty += 40
            authenticity_score -= 50
            break
            
    # --- 2. Keyword Stuffing & Semantic Density ---
    stop_words = {"and", "the", "with", "for", "that", "this", "from", "your", "have", "are", "you", "our", "will", "development", "data", "team", "project", "system", "management", "experience", "business"}
    
    stuffed_keywords = []
    for word, count in word_counts.items():
        if word not in stop_words and count > 12:
            stuffed_keywords.append(word)
            
    if stuffed_keywords:
        flags.append(f"Optimization Notice: High repetition of terms ({', '.join(stuffed_keywords[:3])}). Modern parsers and recruiters prefer skills demonstrated in context rather than dense lists.")
        penalty += 15
        authenticity_score -= 20
        
    # --- 3. AI-Generated Spam Detection ---
    ai_phrases = [
        "dynamic results-oriented", "leveraged innovative solutions", 
        "synergistic", "paradigm shift", "spearheaded cross-functional",
        "fostered a culture", "navigated complex challenges"
    ]
    ai_hits = sum(1 for phrase in ai_phrases if phrase in text_lower)
    if ai_hits >= 2:
        flags.append("Optimization Notice: Heavy usage of generic, high-level buzzwords detected. Recruiters highly value specific, quantified achievements over broad generalizations.")
        penalty += 10
        authenticity_score -= 15

    # --- 4. Unrealistic Formatting / Hidden Text Anomalies ---
    long_words = [w for w in words if len(w) > 40]
    if long_words:
        flags.append("Parser Anomaly: Unusually long unbroken text blocks detected. Ensure there is no hidden 'white text' or corrupt formatting, as this severely damages ATS credibility.")
        penalty += 20
        authenticity_score -= 30
        
    # --- 5. Unnatural Skill Clustering (Comma stuffing) ---
    if total_words > 300:
        comma_count = text_lower.count(",")
        if comma_count > total_words * 0.25:
            flags.append("Optimization Notice: Unnaturally dense list format detected. Focus on demonstrating skills in context (e.g., STAR format) rather than comma-separated stuffing.")
            penalty += 10
            authenticity_score -= 10

    # Prevent negative authenticity
    authenticity_score = max(0, authenticity_score)

    return {
        "flags": flags,
        "penalty": min(penalty, 50), # Cap the raw penalty at 50 points
        "authenticity_score": authenticity_score
    }
