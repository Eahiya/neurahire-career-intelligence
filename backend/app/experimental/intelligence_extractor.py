# backend/app/experimental/intelligence_extractor.py
import json
import logging
import re
from app.services.llm_gateway import llm_gateway

logger = logging.getLogger("neurahire.experimental")

def safe_json_parse(raw_text: str):
    """
    Robustly extract and parse JSON from LLM response, handling markdown blocks and malformed text.
    """
    if not raw_text:
        return None
        
    try:
        # 1. Direct parse attempt
        return json.loads(raw_text.strip())
    except json.JSONDecodeError:
        pass

    try:
        # 2. Extract content between first { and last }
        match = re.search(r'(\{.*\})', raw_text, re.DOTALL)
        if match:
            return json.loads(match.group(1))
    except (json.JSONDecodeError, AttributeError):
        pass

    try:
        # 3. Strip markdown backticks
        clean = raw_text.replace("```json", "").replace("```", "").strip()
        return json.loads(clean)
    except json.JSONDecodeError:
        logger.warning("Failed to parse JSON from LLM response. Response was: " + raw_text[:200])
        return None

async def extract_career_intelligence(raw_text: str):
    """
    Experimental LLM-based extraction to create a structured Career Intelligence object.
    """
    default_schema = {
        "skills": [],
        "role_predictions": [],
        "education": [],
        "experience": []
    }

    if len(raw_text) > 8000:
        logger.warning(f"Resume text length ({len(raw_text)} characters) exceeds the 8000 character ceiling. Applying soft truncation to preserve token efficiency.")

    prompt = f"""
    Analyze the following resume text and extract structured career intelligence.
    
    TEXT:
    {raw_text[:8000]}
    
    RETURN ONLY JSON IN THIS FORMAT:
    {{
      "skills": ["skill1", "skill2"],
      "role_predictions": ["Job Title 1", "Job Title 2"],
      "education": [{{ "institution": "", "degree": "", "year": "" }}],
      "experience": [{{ "company": "", "role": "", "duration": "", "impact_summary": "" }}]
    }}
    """

    try:
        text = await llm_gateway.generate(prompt=prompt)
        parsed = safe_json_parse(text)
        
        if parsed:
            # Ensure all keys exist
            for key in default_schema:
                if key not in parsed:
                    parsed[key] = []
            return parsed
        
        return default_schema
        
    except Exception as e:
        logger.error(f"Intelligence extraction failed: {str(e)}", exc_info=True)
        return default_schema
