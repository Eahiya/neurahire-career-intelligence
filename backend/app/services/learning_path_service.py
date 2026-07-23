import json
import logging
from app.services.llm_gateway import llm_gateway

logger = logging.getLogger("neurahire.learning_path")

RESOURCE_SCHEMA = """Return a JSON array of 4-6 learning resources. Each object must have:
- "title": concise resource name (e.g. "Kubernetes Official Tutorial")
- "url": real, working URL (docs, YouTube, Coursera, freeCodeCamp, etc.)
- "platform": short label (e.g. "YouTube", "Coursera", "Docs", "freeCodeCamp", "LeetCode")
- "type": one of "video", "course", "docs", "practice", "article"
- "duration": estimated time like "2h", "15min", "6-week course", "self-paced"
- "difficulty": "beginner", "intermediate", or "advanced"
- "free": true or false

Prioritize free, high-quality resources. Include a mix of types (video + docs + practice).
Only include resources you are confident exist with working URLs.
Return ONLY the JSON array, no markdown."""


async def generate_learning_resources(skill: str, target_role: str) -> list:
    prompt = f"""Generate curated learning resources for someone who needs to learn **{skill}** to become a **{target_role}**.

{RESOURCE_SCHEMA}"""

    try:
        raw = await llm_gateway.generate(
            prompt=prompt,
            system_instruction="You are a career coach who recommends real, verified learning resources. Only suggest resources from well-known platforms (YouTube, Coursera, freeCodeCamp, MDN, official docs, LeetCode, HackerRank, Udemy, edX, Khan Academy). Never invent URLs.",
            temperature=0.3,
        )

        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1] if "\n" in cleaned else cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()

        resources = json.loads(cleaned)
        if isinstance(resources, list):
            return resources[:6]
    except Exception as e:
        logger.warning(f"LLM resource generation failed for {skill}: {e}")

    return _fallback_resources(skill)


def _fallback_resources(skill: str) -> list:
    pretty = skill.title() if skill.islower() else skill
    return [
        {
            "title": f"{pretty} - Official Documentation",
            "url": f"https://www.google.com/search?q={skill.replace(' ', '+')}+official+documentation",
            "platform": "Docs",
            "type": "docs",
            "duration": "Self-paced",
            "difficulty": "beginner",
            "free": True,
        },
        {
            "title": f"Learn {pretty} - freeCodeCamp",
            "url": f"https://www.youtube.com/results?search_query=freeCodeCamp+{skill.replace(' ', '+')}",
            "platform": "YouTube",
            "type": "video",
            "duration": "1-4h",
            "difficulty": "beginner",
            "free": True,
        },
        {
            "title": f"{pretty} Courses on Coursera",
            "url": f"https://www.coursera.org/search?query={skill.replace(' ', '+')}",
            "platform": "Coursera",
            "type": "course",
            "duration": "4-6 weeks",
            "difficulty": "intermediate",
            "free": False,
        },
    ]
