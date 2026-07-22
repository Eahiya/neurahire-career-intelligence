# backend/app/services/dsa_intelligence_service.py
# ==============================================================
# AI Coding Intelligence Engine — OpenRouter Integration
# Generates premium Coding Intelligence Reports
# ==============================================================

import json
import logging
from typing import Optional
from app.config import settings

logger = logging.getLogger("neurahire.dsa_intelligence")


ANALYSIS_PROMPT_TEMPLATE = """You are an elite technical interview intelligence system.
Analyze the following code submission and provide a structured JSON report.

## Problem
Title: {title}
Difficulty: {difficulty}
Category: {category}

## Submitted Code ({language})
```{language}
{code}
```

## Execution Result
Status: {status}
Passed: {passed}/{total} tests
Runtime: {runtime_ms}ms

## Your Analysis Task

Provide an expert-level coding intelligence analysis in this EXACT JSON format:

{{
  "time_complexity": {{
    "estimate": "O(n)",
    "confidence": "high",
    "explanation": "The solution iterates through the array once using a hash map lookup in O(1) time per element."
  }},
  "space_complexity": {{
    "estimate": "O(n)",
    "confidence": "high", 
    "explanation": "A hash map is used to store up to n elements."
  }},
  "optimization_score": 85,
  "brute_force_detected": false,
  "is_optimal": true,
  "approach_quality": "optimal",
  "pattern_used": "Hash Map / Two-Pass",
  "code_quality": {{
    "score": 78,
    "readability": "good",
    "variable_naming": "good",
    "comments": "none"
  }},
  "interview_readiness": {{
    "score": 82,
    "signal": "Strong",
    "summary": "Candidate demonstrates solid understanding of hash map optimization. Solution is efficient and correct."
  }},
  "strengths": [
    "Correctly identifies the hash map optimization",
    "Handles edge cases properly",
    "Clean and readable code structure"
  ],
  "improvement_suggestions": [
    "Add input validation for edge cases like empty arrays",
    "Consider adding inline comments for interview clarity",
    "Variable name 'seen' could be more descriptive as 'complement_map'"
  ],
  "optimization_hints": [
    "This is already optimal at O(n) time. No further time complexity improvement possible.",
    "If memory is constrained, consider a two-pointer approach for sorted input."
  ],
  "next_problem_recommendation": {{
    "title": "3Sum",
    "reason": "You've mastered Two Sum. 3Sum extends this pattern with an extra loop.",
    "difficulty": "Medium"
  }}
}}

CRITICAL RULES:
- DO NOT solve the problem for them
- DO NOT show corrected code
- Give genuine, specific, non-generic analysis
- Detect if it's truly O(n²) vs O(n) — don't fake it
- If code has bugs/Wrong Answer, still analyze the approach
- Keep all explanations concise and actionable
- Return ONLY valid JSON, no markdown, no extra text"""


async def generate_coding_intelligence_report(
    code: str,
    language: str,
    problem_title: str,
    problem_difficulty: str,
    problem_category: str,
    execution_status: str,
    passed: int,
    total: int,
    runtime_ms: float,
) -> dict:
    """
    Generate a premium AI Coding Intelligence Report via OpenRouter.
    Falls back to a deterministic analysis if AI is unavailable.
    """
    prompt = ANALYSIS_PROMPT_TEMPLATE.format(
        title=problem_title,
        difficulty=problem_difficulty,
        category=problem_category,
        language=language,
        code=code[:3000],  # Trim to avoid token overuse
        status=execution_status,
        passed=passed,
        total=total,
        runtime_ms=runtime_ms,
    )

    try:
        import httpx
        headers = {
            "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://neurahire.com",
            "X-Title": "NeuraHire DSA Intelligence",
        }
        payload = {
            "model": settings.OPENROUTER_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 1200,
            "temperature": 0.3,
        }

        async with httpx.AsyncClient(timeout=30) as client:
            resp = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                json=payload,
                headers=headers,
            )
            resp.raise_for_status()
            data = resp.json()
            raw = data["choices"][0]["message"]["content"].strip()

            # Extract JSON even if wrapped in markdown
            if "```json" in raw:
                raw = raw.split("```json")[1].split("```")[0].strip()
            elif "```" in raw:
                raw = raw.split("```")[1].split("```")[0].strip()

            report = json.loads(raw)
            report["generated_by"] = "ai"
            return report

    except Exception as e:
        logger.warning(f"AI report generation failed, using fallback: {e}")
        return _generate_fallback_report(code, language, execution_status, passed, total, runtime_ms)


def _generate_fallback_report(
    code: str,
    language: str,
    status: str,
    passed: int,
    total: int,
    runtime_ms: float,
) -> dict:
    """
    Deterministic fallback analysis when AI is unavailable.
    Uses heuristic signals to estimate complexity intelligently.
    """
    lines = code.strip().split("\n")
    code_lines = len([l for l in lines if l.strip() and not l.strip().startswith("#")])

    # Heuristic complexity signals
    nested_loops = _count_nested_loops(code, language)
    uses_hashmap = any(kw in code for kw in ["dict(", "{}", "HashMap", "Map(", "unordered_map"])
    uses_sort = any(kw in code for kw in [".sort(", "Arrays.sort", "sort("])
    uses_dp = any(kw in code for kw in ["dp[", "memo", "cache", "@lru_cache"])

    # Estimate complexity
    if nested_loops >= 2:
        time_est = "O(n²)" if nested_loops == 2 else "O(n³)"
        time_conf = "medium"
        is_brute = True
    elif uses_hashmap:
        time_est = "O(n)"
        time_conf = "medium"
        is_brute = False
    elif uses_sort:
        time_est = "O(n log n)"
        time_conf = "medium"
        is_brute = False
    elif uses_dp:
        time_est = "O(n²)" 
        time_conf = "low"
        is_brute = False
    else:
        time_est = "O(n)"
        time_conf = "low"
        is_brute = False

    space_est = "O(n)" if uses_hashmap or uses_dp else "O(1)"

    score = round((passed / total * 100) if total > 0 else 0)
    opt_score = 90 if not is_brute else 45

    return {
        "time_complexity": {
            "estimate": time_est,
            "confidence": time_conf,
            "explanation": f"Estimated based on code structure analysis. {code_lines} non-comment lines of {language} code."
        },
        "space_complexity": {
            "estimate": space_est,
            "confidence": "low",
            "explanation": "Estimated based on data structure usage patterns."
        },
        "optimization_score": opt_score,
        "brute_force_detected": is_brute,
        "is_optimal": not is_brute,
        "approach_quality": "brute-force" if is_brute else "efficient",
        "pattern_used": "Nested Iteration" if is_brute else ("Hash Map" if uses_hashmap else "Iterative"),
        "code_quality": {
            "score": 70,
            "readability": "good",
            "variable_naming": "unknown",
            "comments": "present" if "#" in code or "//" in code else "none"
        },
        "interview_readiness": {
            "score": score,
            "signal": "Strong" if score >= 80 else "Developing" if score >= 50 else "Needs Practice",
            "summary": f"Solution passed {passed}/{total} test cases." + (
                " Brute-force approach detected — consider optimizing." if is_brute else " Efficient approach used."
            )
        },
        "strengths": ["Attempted a working solution", "Code compiles and runs"] if passed > 0 else ["Code submitted"],
        "improvement_suggestions": [
            "Consider using a hash map to reduce time complexity" if is_brute else "Strong approach — focus on edge cases",
            "Add comments to explain your thought process during interviews",
        ],
        "optimization_hints": [
            f"Current estimated complexity: {time_est}. {'Consider a hash map approach for O(n) time.' if is_brute else 'This is already an efficient approach.'}"
        ],
        "next_problem_recommendation": None,
        "generated_by": "fallback",
    }


def _count_nested_loops(code: str, language: str) -> int:
    """Count nesting depth of loops as a complexity signal."""
    loop_keywords = {
        "python": ["for ", "while "],
        "javascript": ["for (", "for(", "while (", "while("],
        "typescript": ["for (", "for(", "while (", "while("],
        "cpp": ["for (", "for(", "while (", "while("],
        "java": ["for (", "for(", "while (", "while("],
        "go": ["for "],
        "c": ["for (", "for(", "while (", "while("],
    }.get(language, ["for ", "while "])

    max_depth = 0
    current_depth = 0
    for line in code.split("\n"):
        stripped = line.strip()
        if any(kw in stripped for kw in loop_keywords):
            current_depth += 1
            max_depth = max(max_depth, current_depth)
        # Very rough depth tracking — resets on dedent-like patterns
        if language == "python" and stripped == "" :
            current_depth = max(0, current_depth - 1)

    return max_depth


async def analyze_code_complexity(code: str, language: str) -> dict:
    """
    Fast estimation of Time and Space complexity for real-time editor feedback.
    """
    prompt = f"""You are an elite coding intelligence system.
Analyze the following {language} code and provide ONLY a JSON object estimating the Time (O) and Space (O) complexity.
Do not wrap it in markdown block quotes. Provide valid JSON.

Code:
```
{code[:2000]}
```

Format:
{{
  "time_complexity": "O(N)",
  "space_complexity": "O(1)"
}}
"""

    try:
        import httpx
        headers = {
            "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://neurahire.com",
            "X-Title": "NeuraHire Real-Time Complexity",
        }
        payload = {
            "model": settings.OPENROUTER_MODEL,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 100,
            "temperature": 0.1,
        }

        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                json=payload,
                headers=headers,
            )
            resp.raise_for_status()
            raw = resp.json()["choices"][0]["message"]["content"].strip()
            
            if "```json" in raw:
                raw = raw.split("```json")[1].split("```")[0].strip()
            elif "```" in raw:
                raw = raw.split("```")[1].split("```")[0].strip()
                
            data = json.loads(raw)
            return {
                "time_complexity": data.get("time_complexity", "O(?)"),
                "space_complexity": data.get("space_complexity", "O(?)")
            }
            
    except Exception as e:
        logger.warning(f"Fast complexity analysis failed: {e}")
        # Fallback to heuristic
        loops = _count_nested_loops(code, language)
        uses_hashmap = any(kw in code for kw in ["dict(", "{}", "HashMap", "Map(", "unordered_map"])
        
        time_est = "O(N²)" if loops >= 2 else ("O(N)" if loops == 1 else "O(1)")
        space_est = "O(N)" if uses_hashmap else "O(1)"
        
        return {
            "time_complexity": time_est,
            "space_complexity": space_est
        }


async def generate_inline_code_review(
    code: str,
    language: str,
    problem_title: str = "",
    problem_description: str = "",
) -> dict:
    """
    Real LLM-backed inline code review for the Playground's "AI Review" button.
    Returns {"annotations": [{"line": int, "type": str, "message": str}], "summary": str}.
    Raises on failure — callers surface an honest error (no canned annotations).
    """
    from app.services.llm_gateway import llm_gateway

    numbered = "\n".join(
        f"{i + 1}: {line}" for i, line in enumerate(code.split("\n")[:200])
    )

    prompt = f"""You are an elite competitive-programming code reviewer.
Review the candidate's {language} solution below (line numbers are prefixed).

Problem: {problem_title or "Unknown"}
{("Description: " + problem_description[:800]) if problem_description else ""}

Code:
{numbered}

Identify up to 4 of the MOST important, line-specific findings: complexity
optimizations, bugs, unhandled edge cases, or meaningful idiom improvements.
Only flag lines that actually exist in the code above, and make each message
specific to the actual code on that line — never generic advice.

Return STRICTLY a JSON object, no markdown fences:
{{
  "annotations": [
    {{"line": 5, "type": "optimization" | "bug" | "edge-case" | "style", "message": "One or two specific sentences."}}
  ],
  "summary": "One-sentence overall verdict on the solution."
}}
"""

    raw = await llm_gateway.generate(prompt=prompt, temperature=0.3)

    text = raw.strip()
    if "```json" in text:
        text = text.split("```json")[1].split("```")[0].strip()
    elif "```" in text:
        text = text.split("```")[1].split("```")[0].strip()
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end != -1:
        text = text[start:end + 1]
    data = json.loads(text)

    line_count = len(code.split("\n"))
    annotations = []
    for a in data.get("annotations", [])[:4]:
        try:
            line = int(a.get("line", 0))
        except (TypeError, ValueError):
            continue
        message = str(a.get("message", "")).strip()
        if 1 <= line <= line_count and message:
            annotations.append({
                "line": line,
                "type": str(a.get("type", "style")),
                "message": message,
            })

    return {
        "annotations": annotations,
        "summary": str(data.get("summary", "")).strip(),
    }
