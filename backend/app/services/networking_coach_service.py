import json
import logging
from app.services.llm_gateway import llm_gateway

logger = logging.getLogger("neurahire.networking_coach")

MESSAGE_TYPES = {
    "cold-outreach": {
        "label": "Cold Outreach Email",
        "instruction": "Write a professional cold outreach email to someone at the target company. Keep it concise (under 150 words), genuine, and specific to the role. Mention one concrete reason you admire their work or company. End with a specific, low-commitment ask (15-min chat, not a job request).",
    },
    "linkedin-request": {
        "label": "LinkedIn Connection Request",
        "instruction": "Write a LinkedIn connection request message. Must be under 280 characters. Be specific about why you want to connect — mention the role, a shared interest, or something you admire about their work. No generic 'I'd love to connect' language.",
    },
    "referral-ask": {
        "label": "Referral Request",
        "instruction": "Write a polite referral request email to someone you have a loose connection with at the target company. Acknowledge the ask is a favor. Briefly explain why you're a strong fit (2-3 sentences max). Offer to send your resume and make it easy for them to say no gracefully. Under 200 words.",
    },
    "follow-up": {
        "label": "Application Follow-Up",
        "instruction": "Write a follow-up email for a job application that hasn't received a response. Be brief (under 120 words), reaffirm interest, reference a specific aspect of the role or company, and ask if there's anything else needed. Professional but warm tone.",
    },
}


async def generate_networking_message(
    message_type: str,
    company: str,
    role: str,
    user_name: str,
    user_skills: list[str] = None,
    additional_context: str = None,
) -> dict:
    type_config = MESSAGE_TYPES.get(message_type)
    if not type_config:
        return {"status": "error", "message": f"Unknown message type: {message_type}"}

    skills_str = ", ".join((user_skills or [])[:8]) or "not specified"
    context_str = f"\nAdditional context: {additional_context}" if additional_context else ""

    prompt = f"""{type_config['instruction']}

Details:
- Sender name: {user_name}
- Target company: {company}
- Target role: {role}
- Sender's key skills: {skills_str}{context_str}

Return ONLY a JSON object with:
- "subject": email subject line (omit for linkedin-request)
- "body": the message content
- "tips": array of 2-3 short tips for personalizing this message further"""

    try:
        raw = await llm_gateway.generate(
            prompt=prompt,
            system_instruction="You are an expert career networking coach. Write messages that feel human, not templated. Never use buzzwords like 'synergy', 'leverage', or 'passionate'. Be specific and genuine. The reader should feel this was written for them personally.",
            temperature=0.6,
        )

        cleaned = raw.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1] if "\n" in cleaned else cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()

        result = json.loads(cleaned)
        return {
            "status": "success",
            "message_type": message_type,
            "label": type_config["label"],
            "subject": result.get("subject", ""),
            "body": result.get("body", ""),
            "tips": result.get("tips", []),
        }
    except Exception as e:
        logger.error(f"Networking coach generation failed: {e}")
        return {"status": "error", "message": "AI generation temporarily unavailable. Please try again."}
