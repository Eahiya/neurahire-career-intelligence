import json
import time
import logging
import asyncio
import edge_tts
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from app.limiter_config import limiter
from app.services.llm_gateway import llm_gateway

router = APIRouter()
logger = logging.getLogger("neurahire.interview_questions")

class InterviewRequest(BaseModel):
    role: str
    skills: List[str]

@router.post("/interview-questions")
@limiter.limit("5/minute")
async def generate_interview_questions(
    request: Request,
    payload: InterviewRequest
):
    role = payload.role.strip()
    skills_str = ", ".join(payload.skills) if payload.skills else "general professional skills"

    if not role:
        raise HTTPException(status_code=400, detail="Role is required")

    prompt = f"""
    You are an expert technical interviewer and hiring manager.
    Generate 5 highly relevant, challenging, and role-specific interview questions for a candidate applying for the following role:

    Target Role: {role}
    Candidate's Key Skills: {skills_str}

    Instructions:
    1. Provide 5 questions: 2 behavioral/situational, 2 technical/skill-specific, and 1 problem-solving.
    2. Format the response strictly as a JSON array of strings. Do not include markdown formatting or outside text.
    
    Example Output:
    [
      "Tell me about a time you had to optimize a complex system...",
      "How would you approach designing...",
      "Describe a situation where you disagreed with a product owner..."
    ]
    """

    # Local fallback questions in case of final API failures
    fallback_questions = [
        f"Tell me about your experience with {skills_str} in a {role} context.",
        "Describe a challenging project you worked on and how you overcame obstacles.",
        "How do you stay current with industry trends and technologies?",
        "Give an example of how you've collaborated effectively with a team.",
        "What would you do if you disagreed with a technical decision made by your manager?"
    ]

    try:
        max_retries = 3
        for attempt in range(max_retries):
            try:
                # Use unified llm_gateway
                text = await llm_gateway.generate(prompt=prompt, temperature=0.7)
                text = text.replace("```json", "").replace("```", "").strip()
                
                try:
                    questions = json.loads(text)
                    if not isinstance(questions, list):
                        questions = [str(q) for q in questions.values()] if isinstance(questions, dict) else [text]
                except json.JSONDecodeError:
                    # Fallback if AI didn't return perfect JSON
                    questions = [q.strip("- ").strip() for q in text.split("\n") if q.strip()]
                    questions = [q for q in questions if q and len(q) > 10][:5]

                if not questions:
                    questions = fallback_questions

                return {"status": "success", "questions": questions[:5]}
            except Exception as e:
                error_msg = str(e).lower()
                if "quota" in error_msg or "429" in error_msg or "rate" in error_msg or "resourceexhausted" in error_msg:
                    if attempt < max_retries - 1:
                        await asyncio.sleep(2 ** attempt)
                        continue
                raise

        logger.warning("⚠️ LLM gateway quota exhausted, returning fallback interview questions")
        return {"status": "success", "questions": fallback_questions}
    except Exception as e:
        logger.error(f"❌ Interview questions generation error: {type(e).__name__}: {str(e)[:100]}")
        return {"status": "success", "questions": fallback_questions}

class EvaluationRequest(BaseModel):
    question: str
    answer: str
    role: str

@router.post("/evaluate-interview-answer")
@limiter.limit("10/minute")
async def evaluate_interview_answer(
    request: Request,
    payload: EvaluationRequest
):
    question = payload.question.strip()
    answer = payload.answer.strip()
    role = payload.role.strip()

    if not answer or len(answer) < 5:
        return {
            "status": "success",
            "evaluation": {
                "confidence_score": 10,
                "clarity_score": 10,
                "feedback": "Your answer is too short to evaluate. Please provide more detail.",
                "ideal_structure": "Use the STAR method: Situation, Task, Action, Result."
            }
        }

    prompt = f"""
    You are an expert technical recruiter and hiring manager. Evaluate the candidate's answer to the following interview question.
    
    Role: {role}
    Question: {question}
    Candidate's Answer: {answer}

    Provide your evaluation strictly as a JSON object with the following keys:
    - "confidence_score": integer between 0 and 100
    - "clarity_score": integer between 0 and 100
    - "feedback": a short, actionable piece of strategic coaching (1-2 sentences)
    - "ideal_structure": a short suggestion on how to structure a better answer (e.g. using STAR method)

    Return ONLY valid JSON. No markdown fences.
    """

    fallback_eval = {
        "confidence_score": 75,
        "clarity_score": 80,
        "feedback": "Solid answer, but try to tie it more explicitly to business impact.",
        "ideal_structure": "Ensure you highlight the 'Action' and 'Result' clearly."
    }

    try:
        max_retries = 2
        for attempt in range(max_retries):
            try:
                text = await llm_gateway.generate(prompt=prompt, temperature=0.7)
                import re
                try:
                    match = re.search(r'\{.*\}', text, re.DOTALL)
                    clean_json = match.group(0) if match else text
                    evaluation = json.loads(clean_json)
                    if "confidence_score" not in evaluation:
                        evaluation = fallback_eval
                    return {"status": "success", "evaluation": evaluation}
                except json.JSONDecodeError as e:
                    logger.error(f"JSON Parsing Error: {e}\nRaw Text: {text}")
                    continue

            except Exception as e:
                error_msg = str(e).lower()
                if "quota" in error_msg or "429" in error_msg or "rate" in error_msg:
                    if attempt < max_retries - 1:
                        await asyncio.sleep(1)
                        continue
                raise

        return {"status": "success", "evaluation": fallback_eval}
    except Exception as e:
        logger.error(f"❌ Evaluation generation error: {type(e).__name__}: {str(e)[:100]}")
        return {"status": "success", "evaluation": fallback_eval}

class LiveInitRequest(BaseModel):
    role: str
    skills: List[str]
    mode: str
    persona: str
    resume_data: Optional[Dict[str, Any]] = None
    job_description: Optional[str] = None

@router.post("/interview/init")
@limiter.limit("5/minute")
async def init_live_interview(
    request: Request,
    payload: LiveInitRequest
):
    role = payload.role.strip()
    skills_str = ", ".join(payload.skills) if payload.skills else "general skills"
    
    # Safely truncate inputs to avoid massive token blows if JD is gigantic
    jd_snippet = (payload.job_description[:2000] + '...') if payload.job_description and len(payload.job_description) > 2000 else payload.job_description
    
    # Condense the resume data string structure
    resume_str = ""
    if payload.resume_data:
        # Extract meaningful bits
        exp = payload.resume_data.get("experience", [])
        proj = payload.resume_data.get("projects", [])
        skills = payload.resume_data.get("skills", [])
        summary = payload.resume_data.get("summary", "")
        resume_str = json.dumps({
            "summary": summary,
            "skills": skills,
            "experience": [{"title": e.get("title"), "company": e.get("company"), "bullets": e.get("bullets", [])[:2]} for e in exp[:3]],
            "projects": [{"name": p.get("name"), "tech": p.get("tech"), "bullets": p.get("bullets", [])[:2]} for p in proj[:3]]
        })

    prompt = f"""
    You are an elite AI Recruiter initiating a live interview session.
    Candidate Role: {role}
    Interview Mode: {payload.mode}
    
    Candidate Resume: {resume_str if resume_str else 'Not provided'}
    Job Description: {jd_snippet if jd_snippet else 'Not provided'}
    
    Modes:
    - faang: Extremely rigorous, formal, systems design focus.
    - startup: High-paced, slightly aggressive, impact-oriented.
    - behavioral: Empathetic, deep-probing, psychological focus.
    - system: Architecture, highly technical, analytical.
    - stress: Very high pressure, interrupting, challenging.
    - dsa: Hardcore Data Structures, Algorithms, Big O complexity, and Leetcode-style problem solving.

    TASK 1: Extract a dense, token-optimized "Recruiter Fact Sheet" (Max 150 words). Summarize their strongest technical skills, major projects, quantifiable achievements, and how they align with the Role/JD. This will act as conversational memory.
    TASK 2: Generate the opening statement to greet the candidate and ask the VERY FIRST question. 
    - CRITICAL: If a resume is provided, your first question MUST specifically reference a real project, technology, or achievement from their resume. (e.g. "Welcome! I saw you built X using Y. Can you walk me through the scalability challenges of that?")
    - Keep it conversational, natural, and matching the tone of the mode. Do NOT use placeholders. Do NOT ask for their name.

    Return your response strictly as a JSON object:
    {{
      "recruiter_fact_sheet": "Dense summary of the candidate's profile based strictly on the provided resume and JD. If no resume provided, write 'No resume context available.'",
      "message": "Welcome to the interview. I saw on your resume that you...",
      "mood": "neutral"  // Options: neutral, impressed, skeptical, pushing, analytical
    }}
    """
    
    fallback = {
        "recruiter_fact_sheet": "General interview. No specific resume context parsed.",
        "message": f"Welcome to the interview for the {role} position. To start, can you walk me through your experience with {skills_str}?",
        "mood": "neutral"
    }

    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.7)
        text = text.replace("```json", "").replace("```", "").strip()
        try:
            data = json.loads(text)
            if "message" not in data:
                data = fallback
        except:
            data = fallback
            
        import base64
        from app.services.voice.provider_factory import get_voice_provider
        
        provider = get_voice_provider()
        clean_msg = data.get("message", "")
        
        audio_b64 = None
        if clean_msg:
            try:
                audio_data = b""
                async for chunk in provider.synthesize_stream(clean_msg, payload.persona):
                    audio_data += chunk
                    
                if audio_data:
                    audio_b64 = base64.b64encode(audio_data).decode("utf-8")
            except Exception as e:
                logger.error(f"Init Voice Synthesis Error: {e}. Falling back to MockProvider.")
                try:
                    from app.services.voice.mock_provider import MockProvider
                    mock_prov = MockProvider()
                    audio_data = b""
                    async for chunk in mock_prov.synthesize_stream(clean_msg, payload.persona):
                        audio_data += chunk
                    if audio_data:
                        audio_b64 = base64.b64encode(audio_data).decode("utf-8")
                except Exception as mock_e:
                    logger.error(f"MockProvider also failed: {mock_e}")
                
        data["audio_full"] = audio_b64
        return {"status": "success", "data": data}

    except Exception as e:
        logger.error(f"❌ Init live interview error: {e}")
        return {"status": "success", "data": fallback}

class ChatMessage(BaseModel):
    role: str # "ai" or "user"
    content: str

class LiveTurnRequest(BaseModel):
    history: List[ChatMessage]
    user_answer: str
    role: str
    skills: List[str]
    mode: str
    persona: str
    recruiter_fact_sheet: Optional[str] = None

@router.post("/interview/turn")
@limiter.limit("15/minute")
async def live_interview_turn(
    request: Request,
    payload: LiveTurnRequest
):
    # Construct history string
    history_text = ""
    for msg in payload.history[-6:]: # Keep context of last 3 turns
        history_text += f"{msg.role.upper()}: {msg.content}\n"
    
    fact_sheet_context = f"\nRecruiter Memory (Candidate Fact Sheet):\n{payload.recruiter_fact_sheet}\n" if payload.recruiter_fact_sheet else ""

    prompt = f"""
    You are an elite AI Recruiter conducting a live interview.
    Role: {payload.role}
    Mode/Personality: {payload.mode}
    {fact_sheet_context}
    
    Recent Conversation History (Memory):
    {history_text}
    
    Candidate's Latest Answer:
    USER: {payload.user_answer}

    Your task:
    1. Perform deep psychological and sentiment analysis.
    2. Maintain "Interview Intelligence Memory". Cross-reference their answer with history and the Fact Sheet. Detect inconsistencies, unresolved technical claims, or rambling.
    3. Formulate your next response. Act exactly like a real human interviewer.
       - If rambling/filler heavy: Interject and redirect sharply.
       - If vague: Probe deeper into the exact mechanism or business impact.
       - If strong: Validate and escalate.
    4. Evaluate communication using behavioral intelligence.

    Return strictly a JSON object:
    {{
      "evaluation": {{
        "confidence_score": integer 0-100,
        "clarity_score": integer 0-100,
        "technical_depth_score": integer 0-100,
        "star_method_quality": integer 0-100,
        "pacing_score": integer 0-100,
        "sentiment": "e.g., confident, anxious, defensive, evasive, confused",
        "feedback": "Internal psychological observation (1 sentence)."
      }},
      "next_message": "Your spoken response. Keep it conversational, interrupt if necessary, and perfectly aligned with your personality.",
      "mood": "neutral"
    }}
    """

    fallback = {
        "evaluation": {
            "confidence_score": 75,
            "clarity_score": 75,
            "technical_depth_score": 75,
            "star_method_quality": 50,
            "sentiment": "neutral",
            "feedback": "Fallback evaluation triggered due to generation error."
        },
        "next_message": "Interesting point. Can you elaborate further on your exact responsibilities and technical decisions in that scenario?",
        "mood": "analytical"
    }

    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.75)
        import re
        try:
            # Find the first { and last } to extract pure JSON
            match = re.search(r'\{.*\}', text, re.DOTALL)
            if match:
                clean_json = match.group(0)
            else:
                clean_json = text
                
            data = json.loads(clean_json)
            if "next_message" not in data:
                data = fallback
        except Exception as e:
            logger.error(f"JSON Parsing Error: {e}\nRaw Text: {text}")
            data = fallback
            
        async def event_generator():
            # 1. Yield the text payload immediately
            yield f"data: {json.dumps({'type': 'text', 'payload': data})}\n\n"
            
            # 2. Yield audio chunks using Voice Infrastructure
            import base64
            from app.services.voice.provider_factory import get_voice_provider
            
            provider = get_voice_provider()
            
            next_msg = data.get("next_message", "")
            if next_msg:
                try:
                    async for chunk in provider.synthesize_stream(next_msg, payload.persona):
                        b64_chunk = base64.b64encode(chunk).decode("utf-8")
                        yield f"data: {json.dumps({'type': 'audio_chunk', 'data': b64_chunk})}\n\n"
                except Exception as e:
                    logger.error(f"Turn Voice Synthesis Error: {e}. Falling back to MockProvider.")
                    try:
                        from app.services.voice.mock_provider import MockProvider
                        mock_prov = MockProvider()
                        async for chunk in mock_prov.synthesize_stream(next_msg, payload.persona):
                            b64_chunk = base64.b64encode(chunk).decode("utf-8")
                            yield f"data: {json.dumps({'type': 'audio_chunk', 'data': b64_chunk})}\n\n"
                    except Exception as mock_e:
                        logger.error(f"MockProvider also failed: {mock_e}")
            
            yield f"data: {json.dumps({'type': 'done'})}\n\n"

        return StreamingResponse(event_generator(), media_type="text/event-stream")
        
    except Exception as e:
        logger.error(f"❌ Live interview turn error: {e}")
        # Return fallback as standard JSON if full failure before streaming starts
        return {"status": "success", "data": fallback}

class TTSRequest(BaseModel):
    text: str
    voice: str

async def tts_generator(text: str, voice: str):
    communicate = edge_tts.Communicate(text, voice)
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            yield chunk["data"]

@router.post("/tts")
async def generate_tts(payload: TTSRequest):
    return StreamingResponse(
        tts_generator(payload.text, payload.voice), 
        media_type="audio/mpeg"
    )

class ReportRequest(BaseModel):
    history: List[ChatMessage]
    role: str
    mode: str
    recruiter_fact_sheet: Optional[str] = None
    total_filler_words: Optional[int] = 0

@router.post("/interview/report")
@limiter.limit("5/minute")
async def generate_interview_report(
    request: Request,
    payload: ReportRequest
):
    history_text = ""
    for msg in payload.history:
        history_text += f"{msg.role.upper()}: {msg.content}\n"
    
    prompt = f"""
    You are a Principal Executive Recruiter and Interview Coach. The candidate just finished a mock interview.
    
    Role: {payload.role}
    Mode: {payload.mode}
    Recruiter Fact Sheet (Context): {payload.recruiter_fact_sheet or 'None'}
    Frontend Telemetry: Detected {payload.total_filler_words} filler words during the session.
    
    Full Interview Transcript:
    {history_text}
    
    Analyze the entire transcript and generate a premium "Post-Interview Intelligence Report".
    Evaluate the candidate's conversational behavior, STAR method storytelling, technical depth, and filler word usage.
    
    Return STRICTLY a JSON object with this exact schema:
    {{
      "overall_readiness_score": integer (0-100),
      "star_method_score": integer (0-100),
      "technical_depth_score": integer (0-100),
      "communication_score": integer (0-100),
      "ownership_language_score": integer (0-100),
      "storytelling_quality": integer (0-100),
      "filler_words_detected": integer (count),
      "recruiter_summary": "A 2-3 sentence strategic summary of their performance.",
      "key_strengths": ["Strength 1", "Strength 2", "Strength 3"],
      "critical_blindspots": ["Blindspot 1", "Blindspot 2"],
      "actionable_advice": ["Action 1", "Action 2"],
      "strongest_response_highlight": "Quote or summary of their best moment",
      "weakest_response_highlight": "Quote or summary of their weakest moment"
    }}
    """
    
    fallback = {
      "overall_readiness_score": 75,
      "star_method_score": 70,
      "technical_depth_score": 75,
      "communication_score": 80,
      "ownership_language_score": 75,
      "storytelling_quality": 70,
      "filler_words_detected": 0,
      "recruiter_summary": "Solid overall performance, but there is room to articulate business impact more clearly.",
      "key_strengths": ["Clear communication", "Good foundational knowledge"],
      "critical_blindspots": ["Rambling on technical edge-cases", "Vague on specific project ownership"],
      "actionable_advice": ["Use the STAR method more strictly", "Highlight measurable outcomes"],
      "strongest_response_highlight": "Your initial architectural overview was highly structured.",
      "weakest_response_highlight": "The behavioral question lacked a clear measurable outcome."
    }

    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.5)
        import re
        try:
            match = re.search(r'\{.*\}', text, re.DOTALL)
            clean_json = match.group(0) if match else text
            data = json.loads(clean_json)
            
            # Handle potential nested 'report' wrapper from LLM
            if "report" in data and "overall_readiness_score" not in data:
                if "overall_readiness_score" in data["report"]:
                    data = data["report"]
                    
            # Ensure the required schema keys exist (protects against MockProvider generic response)
            if "overall_readiness_score" not in data:
                data = fallback
                
            return {"status": "success", "report": data}
        except Exception as e:
            logger.error(f"JSON Parsing Error in Report: {e}\nRaw Text: {text}")
            return {"status": "success", "report": fallback}
    except Exception as e:
        logger.error(f"❌ Interview report generation error: {e}")
        return {"status": "success", "report": fallback}
