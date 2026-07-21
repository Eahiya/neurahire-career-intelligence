# backend/app/services/tailor_service.py
# ==========================================================
# Per-role auto-tailoring: given the user's stored resume text
# and a job description, produce a tailored summary, priority
# keywords, rewritten bullet suggestions and a cover letter.
# LLM-first with a deterministic heuristic fallback.
# ==========================================================
import json
import logging
import re

from app.services.llm_gateway import llm_gateway

logger = logging.getLogger("neurahire.tailor")

_STOPWORDS = {
    "the", "and", "for", "with", "you", "your", "our", "are", "will", "have",
    "this", "that", "from", "they", "their", "a", "an", "of", "to", "in", "on",
    "is", "as", "be", "we", "or", "at", "by", "it", "who", "role", "job", "work",
    "team", "years", "experience", "ability", "strong", "including", "etc",
}


def _extract_json(text: str):
    if not text:
        return None
    cleaned = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.MULTILINE).strip()
    try:
        return json.loads(cleaned)
    except Exception:
        pass
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end > start:
        try:
            return json.loads(cleaned[start:end + 1])
        except Exception:
            return None
    return None


def _keywords(text: str, limit: int = 40) -> set:
    words = re.findall(r"[a-zA-Z][a-zA-Z0-9\+\#\.\-]{2,}", (text or "").lower())
    freq = {}
    for w in words:
        if w in _STOPWORDS:
            continue
        freq[w] = freq.get(w, 0) + 1
    ranked = sorted(freq.items(), key=lambda x: x[1], reverse=True)
    return {w for w, _ in ranked[:limit]}


def _heuristic_tailor(resume_text: str, job_description: str, role: str, company: str) -> dict:
    jd_kw = _keywords(job_description)
    resume_kw = _keywords(resume_text, limit=200)
    missing = sorted(jd_kw - resume_kw)[:12]
    present = sorted(jd_kw & resume_kw)
    denom = len(jd_kw) or 1
    fit = round(100 * len(present) / denom)

    role_label = role or "the role"
    company_label = company or "your team"

    cover_letter = (
        f"Dear Hiring Manager,\n\n"
        f"I'm excited to apply for the {role_label} position at {company_label}. "
        f"My background lines up closely with what you're looking for"
        + (f", particularly around {', '.join(present[:4])}." if present else ".")
        + "\n\n"
        f"Across my experience I've focused on delivering measurable outcomes, and I'm confident "
        f"I can bring that same impact to {company_label}. "
        + (f"I'm also actively strengthening {', '.join(missing[:3])} to fully meet your needs.\n\n" if missing else "\n\n")
        + "I'd welcome the chance to discuss how I can contribute.\n\nSincerely,\n[Your Name]"
    )

    return {
        "engine": "heuristic",
        "fit_score": fit,
        "match_summary": (
            f"Your resume already covers {len(present)} of the job's key terms. "
            f"Weave in the priority keywords below to raise ATS match."
        ),
        "keywords_to_add": missing,
        "tailored_summary": (
            f"{role_label} candidate with a track record of delivering measurable results"
            + (f" using {', '.join(present[:5])}." if present else ".")
        ),
        "bullet_suggestions": [
            {"improved": f"Delivered [quantified outcome] by applying {kw} to [project/context]."}
            for kw in missing[:4]
        ],
        "cover_letter": cover_letter,
    }


async def tailor_application(resume_text: str, job_description: str, role: str = "", company: str = "") -> dict:
    """Return a tailored application package. Never raises on LLM failure."""
    role = role or ""
    company = company or ""
    resume_snippet = (resume_text or "")[:6000]
    jd_snippet = (job_description or "")[:4000]

    prompt = f"""You are an expert resume/ATS optimization assistant. Tailor the candidate's resume to the target job.

TARGET ROLE: {role or 'Not specified'}
COMPANY: {company or 'Not specified'}

JOB DESCRIPTION:
\"\"\"{jd_snippet}\"\"\"

CANDIDATE RESUME:
\"\"\"{resume_snippet}\"\"\"

Return ONLY valid JSON (no prose, no markdown fences) with EXACTLY these keys:
{{
  "fit_score": <integer 0-100, ATS keyword/skill match of the CURRENT resume vs this JD>,
  "match_summary": "<1-2 sentences: how well the resume matches and the biggest lever to improve>",
  "keywords_to_add": ["<up to 10 concrete keywords/skills from the JD missing or weak in the resume>"],
  "tailored_summary": "<a 2-3 sentence professional summary rewritten to target THIS job, grounded in the candidate's real experience>",
  "bullet_suggestions": [{{"improved": "<a strong, quantified resume bullet tailored to the JD>"}}],
  "cover_letter": "<a concise, specific cover letter (150-220 words) for this role and company>"
}}
Do not invent employers or credentials the resume doesn't support."""

    try:
        raw = await llm_gateway.generate(prompt=prompt, temperature=0.5)
        data = _extract_json(raw)
        if data and isinstance(data, dict) and data.get("cover_letter"):
            # Normalize shapes
            data.setdefault("keywords_to_add", [])
            if not isinstance(data.get("keywords_to_add"), list):
                data["keywords_to_add"] = []
            bs = data.get("bullet_suggestions", [])
            norm_bs = []
            for b in bs if isinstance(bs, list) else []:
                if isinstance(b, str):
                    norm_bs.append({"improved": b})
                elif isinstance(b, dict) and b.get("improved"):
                    norm_bs.append({"improved": b["improved"]})
            data["bullet_suggestions"] = norm_bs
            try:
                data["fit_score"] = int(data.get("fit_score", 0))
            except Exception:
                data["fit_score"] = 0
            data["engine"] = "ai"
            return data
        logger.warning("Tailor LLM returned unparseable output; using heuristic fallback.")
    except Exception as e:
        logger.warning(f"Tailor LLM failed ({e}); using heuristic fallback.")

    return _heuristic_tailor(resume_text, job_description, role, company)
