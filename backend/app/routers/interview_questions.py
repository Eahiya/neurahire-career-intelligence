import json
import logging
import asyncio
import edge_tts
import re
from fastapi import APIRouter, Depends, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.limiter_config import limiter
from app.services.llm_gateway import llm_gateway
from app.database import get_db
from app.auth import get_current_user
from app.db.models import InterviewReport
from app.config import settings
from app.auth import resolve_user_from_token
from app.database import SessionLocal
from app.limiter_config import SlidingWindowLimiter
from app.utils.request_limits import (
    MAX_SHORT_TEXT, MAX_MEDIUM_TEXT, MAX_LONG_TEXT, MAX_TTS_TEXT, MAX_HISTORY_MESSAGES,
)

def extract_json(text: str) -> dict:
    if not text:
        raise ValueError("Empty or None text provided for JSON extraction")
        
    text = str(text)
    # 1. Strip reasoning blocks common in modern models
    text = re.sub(r'<think>.*?</think>', '', text, flags=re.DOTALL)
    text = text.strip()
    
    # 2. Try to find markdown json blocks first
    md_match = re.search(r'```(?:json)?(.*?)```', text, flags=re.DOTALL)
    if md_match:
        text_to_parse = md_match.group(1).strip()
    else:
        text_to_parse = text
        
    # 3. Fallback to greedy { ... } extraction
    start_idx = text_to_parse.find('{')
    end_idx = text_to_parse.rfind('}')
    if start_idx != -1 and end_idx != -1:
        text_to_parse = text_to_parse[start_idx:end_idx+1]
        
    # Basic trailing comma cleanup
    text_to_parse = re.sub(r',\s*}', '}', text_to_parse)
    text_to_parse = re.sub(r',\s*]', ']', text_to_parse)
    
    return json.loads(text_to_parse)

def _condense_resume(resume_data: Any) -> str:
    """
    Compact JSON summary of a Studio resume for interview prompts: summary,
    skills, and the first few roles/projects with two bullets each.
    Returns "" when there is no usable resume.
    """
    if not isinstance(resume_data, dict) or not resume_data:
        return ""

    def _items(key):
        value = resume_data.get(key) or []
        return [x for x in value if isinstance(x, dict)][:3] if isinstance(value, list) else []

    def _bullets(item):
        bullets = item.get("bullets") or []
        return [str(b)[:300] for b in bullets[:2]] if isinstance(bullets, list) else []

    skills = resume_data.get("skills") or []
    condensed = {
        "summary": str(resume_data.get("summary") or "")[:1000],
        "skills": [str(x)[:60] for x in skills[:30]] if isinstance(skills, list) else [],
        "experience": [
            {"title": e.get("title"), "company": e.get("company"), "bullets": _bullets(e)}
            for e in _items("experience")
        ],
        "projects": [
            {"name": p.get("name"), "tech": p.get("tech"), "bullets": _bullets(p)}
            for p in _items("projects")
        ],
    }
    if not any(condensed.values()):
        return ""
    return json.dumps(condensed, default=str)[:6000]


router = APIRouter()
logger = logging.getLogger("neurahire.interview_questions")

class InterviewRequest(BaseModel):
    role: str = Field(..., max_length=MAX_SHORT_TEXT)
    skills: List[str] = Field(..., max_length=50)

@router.post("/interview-questions")
@limiter.limit("5/minute")
async def generate_interview_questions(
    request: Request,
    payload: InterviewRequest,
    user=Depends(get_current_user),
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

    # No fabricated fallback questions: on failure we surface an honest error.
    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.7, allow_mock=True)
    except Exception as e:
        logger.error(f"❌ Interview questions generation error: {type(e).__name__}: {str(e)[:100]}")
        raise HTTPException(
            status_code=503,
            detail="Couldn't generate interview questions right now (the AI service is unavailable). Please try again.",
        )

    text = text.strip()
    start_idx = text.find('[')
    end_idx = text.rfind(']')
    if start_idx != -1 and end_idx != -1:
        text = text[start_idx:end_idx + 1]

    try:
        questions = json.loads(text)
        if not isinstance(questions, list):
            questions = [str(q) for q in questions.values()] if isinstance(questions, dict) else [text]
    except json.JSONDecodeError:
        questions = [q.strip("- ").strip() for q in text.split("\n") if q.strip()]
        questions = [q for q in questions if q and len(q) > 10][:5]

    if not questions:
        raise HTTPException(
            status_code=502,
            detail="The AI returned no usable questions. Please try again.",
        )

    return {"status": "success", "questions": questions[:5]}

class EvaluationRequest(BaseModel):
    question: str = Field(..., max_length=MAX_MEDIUM_TEXT)
    answer: str = Field(..., max_length=MAX_MEDIUM_TEXT)
    role: str = Field(..., max_length=MAX_SHORT_TEXT)

@router.post("/evaluate-interview-answer")
@limiter.limit("10/minute")
async def evaluate_interview_answer(
    request: Request,
    payload: EvaluationRequest,
    user=Depends(get_current_user),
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

    # No fabricated fallback evaluation: on failure we surface an honest error.
    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.7)
    except Exception as e:
        logger.error(f"❌ Evaluation generation error: {type(e).__name__}: {str(e)[:100]}")
        raise HTTPException(
            status_code=503,
            detail="Couldn't evaluate the answer right now (the AI service is unavailable). Please try again.",
        )

    try:
        match = re.search(r'\{.*\}', text, re.DOTALL)
        clean_json = match.group(0) if match else text
        evaluation = json.loads(clean_json)
    except json.JSONDecodeError as e:
        logger.error(f"JSON Parsing Error: {e}\nRaw Text: {text}")
        raise HTTPException(
            status_code=502,
            detail="The AI returned an unreadable evaluation. Please try again.",
        )

    if "confidence_score" not in evaluation:
        raise HTTPException(
            status_code=502,
            detail="The AI returned an incomplete evaluation. Please try again.",
        )

    return {"status": "success", "evaluation": evaluation}

class LiveInitRequest(BaseModel):
    role: str = Field(..., max_length=MAX_SHORT_TEXT)
    skills: List[str] = Field(..., max_length=50)
    mode: str = Field(..., max_length=MAX_SHORT_TEXT)
    persona: str = Field(..., max_length=MAX_SHORT_TEXT)
    round: Optional[str] = Field("technical", max_length=MAX_SHORT_TEXT)
    resume_data: Optional[Dict[str, Any]] = None
    job_description: Optional[str] = Field(None, max_length=MAX_LONG_TEXT)

@router.post("/interview/init")
@limiter.limit("5/minute")
async def init_live_interview(
    request: Request,
    payload: LiveInitRequest,
    user=Depends(get_current_user),
):
    role = payload.role.strip()
    skills_str = ", ".join(payload.skills) if payload.skills else "general skills"
    
    # Safely truncate inputs to avoid massive token blows if JD is gigantic
    jd_snippet = (payload.job_description[:2000] + '...') if payload.job_description and len(payload.job_description) > 2000 else payload.job_description
    
    resume_str = _condense_resume(payload.resume_data)

    round_instructions = ""
    if payload.round == "warmup":
        round_instructions = "This is a WARM UP round. Ask a very light, easy, non-technical introductory question (e.g., 'How are you doing?', 'What got you interested in this field?', or 'Tell me about a hobby.'). Do NOT ask complex architecture or technical questions."
    elif payload.round == "behavioral":
        round_instructions = "This is a BEHAVIORAL round. Focus strictly on soft skills, conflict resolution, or leadership experiences using the STAR method."
    elif payload.round == "coding":
        round_instructions = "This is a CODING CANVAS round. Ask a Data Structures and Algorithms (DSA) or specific coding question that requires them to write code in the canvas."
    else:
        round_instructions = "This is a TECHNICAL role-related round. Ask a challenging, domain-specific technical question."

    prompt = f"""
    You are an elite AI Recruiter initiating a live interview session.
    Candidate Role: {role}
    Interview Mode/Intensity: {payload.mode}
    Interview Round: {payload.round.upper() if payload.round else 'TECHNICAL'}
    
    Candidate Skills: {skills_str}
    Candidate Resume: {resume_str if resume_str else 'Not provided'}
    Job Description: {jd_snippet if jd_snippet else 'Not provided'}
    
    ROUND SPECIFIC INSTRUCTION:
    {round_instructions}
    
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
    - Keep it conversational, natural, and matching the tone of the mode. Do NOT use placeholders like [Candidate Name]. Just say "Hi there" or start speaking directly. Do NOT ask for their name.

    Return your response strictly as a JSON object:
    {{
      "recruiter_fact_sheet": "Dense summary of the candidate's profile based strictly on the provided resume and JD. If no resume provided, write 'No resume context available.'",
      "message": "Welcome to the interview. I saw on your resume that you...",
      "mood": "neutral"  // Options: neutral, impressed, skeptical, pushing, analytical
    }}
    """
    
    # No fabricated fallback: honest error if the model can't produce output.
    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.7, allow_mock=True)
    except Exception as e:
        logger.error(f"❌ Init live interview error: {e}")
        raise HTTPException(
            status_code=503,
            detail="Couldn't start the interview right now (the AI service is unavailable). Please try again.",
        )

    try:
        data = extract_json(text)
    except Exception as parse_e:
        logger.error(f"Failed to parse /init JSON: {parse_e}\nRaw Text: {text}")
        raise HTTPException(status_code=502, detail="The interviewer returned an unreadable response. Please try again.")

    if "message" not in data:
        raise HTTPException(status_code=502, detail="The interviewer returned an incomplete response. Please try again.")

    import base64
    from app.services.voice.provider_factory import get_voice_provider

    provider = get_voice_provider()
    clean_msg = data.get("message", "")

    # Real TTS: primary provider, with edge-tts as a real free fallback (not fake audio).
    audio_b64 = None
    if clean_msg:
        try:
            audio_data = b""
            async for chunk in provider.synthesize_stream(clean_msg, payload.persona):
                audio_data += chunk
            if audio_data:
                audio_b64 = base64.b64encode(audio_data).decode("utf-8")
        except Exception as e:
            logger.error(f"Init Voice Synthesis Error: {e}. Falling back to edge-tts provider.")
            try:
                from app.services.voice.mock_provider import MockProvider
                mock_prov = MockProvider()
                audio_data = b""
                async for chunk in mock_prov.synthesize_stream(clean_msg, payload.persona):
                    audio_data += chunk
                if audio_data:
                    audio_b64 = base64.b64encode(audio_data).decode("utf-8")
            except Exception as mock_e:
                logger.error(f"edge-tts provider also failed: {mock_e}")

    data["audio_full"] = audio_b64
    return {"status": "success", "data": data}

class ChatMessage(BaseModel):
    role: str = Field(..., max_length=20)  # "ai" or "user"
    content: str = Field(..., max_length=MAX_MEDIUM_TEXT)

class LiveTurnRequest(BaseModel):
    history: List[ChatMessage] = Field(..., max_length=MAX_HISTORY_MESSAGES)
    user_answer: str = Field(..., max_length=MAX_MEDIUM_TEXT)
    role: str = Field(..., max_length=MAX_SHORT_TEXT)
    skills: List[str] = Field(..., max_length=50)
    mode: str = Field(..., max_length=MAX_SHORT_TEXT)
    persona: str = Field(..., max_length=MAX_SHORT_TEXT)
    round: Optional[str] = Field("technical", max_length=MAX_SHORT_TEXT)
    recruiter_fact_sheet: Optional[str] = Field(None, max_length=MAX_MEDIUM_TEXT)

@router.post("/interview/turn")
@limiter.limit("15/minute")
async def live_interview_turn(
    request: Request,
    payload: LiveTurnRequest,
    user=Depends(get_current_user),
):
    # Construct history string
    history_text = ""
    for msg in payload.history[-6:]: # Keep context of last 3 turns
        history_text += f"{msg.role.upper()}: {msg.content}\n"
    
    fact_sheet_context = f"\nRecruiter Memory (Candidate Fact Sheet):\n{payload.recruiter_fact_sheet}\n" if payload.recruiter_fact_sheet else ""

    round_instructions = ""
    if payload.round == "warmup":
        round_instructions = "This is a WARM UP round. Keep the conversation extremely casual, friendly, and non-technical. If they answered the intro, transition smoothly to another light topic or wrap up the warmup."
    elif payload.round == "behavioral":
        round_instructions = "This is a BEHAVIORAL round. Probe deeper into their past experiences, focusing on the 'Action' and 'Result' phases of the STAR method. Avoid pure technical trivia."
    elif payload.round == "coding":
        round_instructions = "This is a CODING CANVAS round. Analyze their code submission or algorithmic logic. Probe into time/space complexity, edge cases, and optimization."
    else:
        round_instructions = "This is a TECHNICAL round. Probe deeper into their technical architecture, mechanisms, business impact, or system constraints."

    prompt = f"""
    You are an elite AI Recruiter conducting a live interview.
    Role: {payload.role}
    Mode/Personality: {payload.mode}
    Current Round: {payload.round.upper() if payload.round else 'TECHNICAL'}
    {fact_sheet_context}
    
    ROUND SPECIFIC INSTRUCTION:
    {round_instructions}
    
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

    # No fabricated fallback: honest error if the model can't produce a real turn.
    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.75, model=settings.INTERVIEW_CHAT_MODEL, allow_mock=True)
    except Exception as e:
        logger.error(f"❌ Live interview turn error: {e}")
        raise HTTPException(
            status_code=503,
            detail="The interviewer couldn't respond right now (the AI service is unavailable). Please try again.",
        )

    try:
        data = extract_json(text)
    except Exception as e:
        logger.error(f"JSON Parsing Error in /turn: {e}\nRaw Text: {text}")
        raise HTTPException(status_code=502, detail="The interviewer returned an unreadable response. Please try again.")

    # Map 'message' to 'next_message' if the LLM used the init prompt's key.
    if "next_message" not in data and "message" in data:
        data["next_message"] = data["message"]
    if "next_message" not in data:
        raise HTTPException(status_code=502, detail="The interviewer returned an incomplete response. Please try again.")

    async def event_generator():
        # 1. Yield the text payload immediately
        yield f"data: {json.dumps({'type': 'text', 'payload': data})}\n\n"

        # 2. Yield audio chunks using Voice Infrastructure (real TTS,
        #    edge-tts fallback — both produce real audio).
        import base64
        from app.services.voice.provider_factory import get_voice_provider

        provider = get_voice_provider()

        next_msg = data.get("next_message", "")
        if next_msg:
            try:
                full_audio = bytearray()
                async for chunk in provider.synthesize_stream(next_msg, payload.persona):
                    full_audio.extend(chunk)
                if full_audio:
                    b64_chunk = base64.b64encode(bytes(full_audio)).decode("utf-8")
                    yield f"data: {json.dumps({'type': 'audio_chunk', 'data': b64_chunk})}\n\n"
            except Exception as e:
                logger.error(f"Turn Voice Synthesis Error: {e}. Falling back to edge-tts provider.")
                try:
                    from app.services.voice.mock_provider import MockProvider
                    mock_prov = MockProvider()
                    full_audio = bytearray()
                    async for chunk in mock_prov.synthesize_stream(next_msg, payload.persona):
                        full_audio.extend(chunk)
                    if full_audio:
                        b64_chunk = base64.b64encode(bytes(full_audio)).decode("utf-8")
                        yield f"data: {json.dumps({'type': 'audio_chunk', 'data': b64_chunk})}\n\n"
                except Exception as mock_e:
                    logger.error(f"edge-tts provider also failed: {mock_e}")

        yield f"data: {json.dumps({'type': 'done'})}\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")

# --- Live interview WebSocket guards -------------------------------------
# Browsers can't set an Authorization header on a WebSocket, so the client
# sends its access token in the first message ({"type": "init", "token": ...}).
# Nothing reaches the LLM/TTS until that token checks out.
_WS_MAX_MESSAGE_CHARS = 64_000
_WS_INIT_LIMIT = SlidingWindowLimiter(max_events=5, window_seconds=60)
_WS_TURN_LIMIT = SlidingWindowLimiter(max_events=20, window_seconds=60)


def _authenticate_ws_token(token: Optional[str]) -> Optional[int]:
    if not token or not isinstance(token, str):
        return None
    db = SessionLocal()
    try:
        user = resolve_user_from_token(token, db)
        return user.id if user else None
    finally:
        db.close()


def _clip(value: Any, max_chars: int) -> str:
    return str(value or "")[:max_chars]


from app.services.ai_quota import set_caller as set_ai_caller
from app.utils.credit_gate import GATE_INTERVIEW


def _charge_interview(user_id: int) -> Optional[str]:
    """Charge one interview session. Returns a message for the user if they
    can't be charged (out of credits), else None."""
    db = SessionLocal()
    try:
        from app.database import User
        user = db.query(User).filter(User.id == user_id).first()
        if user is None:
            return "Your session has expired. Please sign in again to start the interview."
        GATE_INTERVIEW.check(user, db)
        return None
    except HTTPException as e:
        detail = e.detail if isinstance(e.detail, dict) else {}
        return detail.get("message") or "You don't have enough AI credits to start an interview."
    finally:
        db.close()


@router.websocket("/interview/live")
async def websocket_live_interview(websocket: WebSocket):
    await websocket.accept()
    logger.info("WebSocket connection established for live interview.")
    ws_user_id: Optional[int] = None

    import base64
    from app.services.voice.provider_factory import get_voice_provider

    cancel_event: Optional[asyncio.Event] = None

    async def _cancel_active_turn():
        nonlocal cancel_event
        if cancel_event and not cancel_event.is_set():
            cancel_event.set()
            await asyncio.sleep(0.05)

    async def _run_turn(ws, cancel_ev, eval_prompt, chat_prompt, persona):
        """Background task: streams LLM text + TTS audio for one turn."""
        # 1. Background evaluation (fire-and-forget)
        async def background_evaluate(p):
            try:
                text = await llm_gateway.generate(prompt=p, temperature=0.5, model=settings.INTERVIEW_CHAT_MODEL)
                data = extract_json(text)
                if not cancel_ev.is_set():
                    await ws.send_json({"type": "evaluation_update", "payload": data})
            except Exception as e:
                logger.error(f"Background eval error: {e}")

        asyncio.create_task(background_evaluate(eval_prompt))

        # 2. TTS worker with cancellation
        tts_queue = asyncio.Queue()

        async def tts_worker():
            provider = get_voice_provider()
            while not cancel_ev.is_set():
                try:
                    sentence = await asyncio.wait_for(tts_queue.get(), timeout=0.5)
                except asyncio.TimeoutError:
                    continue
                if sentence is None:
                    break
                if cancel_ev.is_set():
                    break
                try:
                    full_audio = bytearray()
                    async for chunk in provider.synthesize_stream(sentence, persona):
                        if cancel_ev.is_set():
                            break
                        full_audio.extend(chunk)
                    if full_audio and not cancel_ev.is_set():
                        b64_chunk = base64.b64encode(bytes(full_audio)).decode("utf-8")
                        await ws.send_json({"type": "audio_chunk", "data": b64_chunk})
                except Exception as e:
                    logger.error(f"TTS Worker Error: {e}")
            if not cancel_ev.is_set():
                await ws.send_json({"type": "done"})

        tts_task = asyncio.create_task(tts_worker())

        # 3. Stream LLM tokens
        buffer = ""
        sent_any = False
        try:
            async for token in llm_gateway.generate_stream(prompt=chat_prompt, temperature=0.75, model=settings.INTERVIEW_CHAT_MODEL, allow_mock=True):
                if cancel_ev.is_set():
                    break
                await ws.send_json({"type": "text_chunk", "data": token})
                sent_any = True
                buffer += token

                if any(p in token for p in ['.', '!', '?']):
                    for i in range(len(buffer) - 1, -1, -1):
                        if buffer[i] in ['.', '!', '?']:
                            sentence = buffer[:i + 1].strip()
                            if len(sentence) > 2:
                                await tts_queue.put(sentence)
                            buffer = buffer[i + 1:]
                            break

            if buffer.strip() and not cancel_ev.is_set():
                await tts_queue.put(buffer.strip())
        except Exception as e:
            logger.error(f"WS Streaming Error: {e}")
            if not sent_any and not cancel_ev.is_set():
                await ws.send_json({
                    "type": "error",
                    "message": "The interviewer couldn't respond right now. Please try again.",
                })

        await tts_queue.put(None)
        await tts_task

    try:
        while True:
            raw_data = await websocket.receive_text()

            if len(raw_data) > _WS_MAX_MESSAGE_CHARS:
                await websocket.send_json({"type": "error", "message": "Message too large."})
                continue

            try:
                msg = json.loads(raw_data)
            except json.JSONDecodeError:
                continue
            if not isinstance(msg, dict):
                continue

            msg_type = msg.get("type")
            payload = msg.get("payload") or {}
            if not isinstance(payload, dict):
                payload = {}

            if ws_user_id is None:
                ws_user_id = _authenticate_ws_token(msg.get("token"))
                if ws_user_id is not None:
                    set_ai_caller(f"user:{ws_user_id}")
                if ws_user_id is None:
                    await websocket.send_json({
                        "type": "error",
                        "code": "unauthorized",
                        "message": "Your session has expired. Please sign in again to start the interview.",
                    })
                    await websocket.close(code=4401)
                    return

            if msg_type in ("init", "turn"):
                bucket = _WS_INIT_LIMIT if msg_type == "init" else _WS_TURN_LIMIT
                if not bucket.hit(f"user:{ws_user_id}"):
                    await websocket.send_json({
                        "type": "error",
                        "code": "rate_limited",
                        "message": "You're going a bit fast. Please wait a moment and try again.",
                    })
                    continue

            if msg_type == "interrupt":
                await _cancel_active_turn()
                continue

            if msg_type == "init":
                role = _clip(payload.get("role") or "Candidate", MAX_SHORT_TEXT)
                mode = _clip(payload.get("mode") or "standard", MAX_SHORT_TEXT)
                persona = _clip(payload.get("persona") or "default", MAX_SHORT_TEXT)
                round_type = _clip(payload.get("round") or "technical", MAX_SHORT_TEXT)

                resume_str = _condense_resume(payload.get("resume_data"))
                raw_skills = payload.get("skills") or []
                skills = [_clip(x, MAX_SHORT_TEXT) for x in raw_skills[:50]] if isinstance(raw_skills, list) else []
                skills_str = ", ".join(skills) if skills else "general skills"
                jd_context = _clip(payload.get("jd_context"), MAX_LONG_TEXT)

                jd_prompt = f"\nTarget Job Description:\n{jd_context}\n" if jd_context else ""
                resume_prompt = f"\nCandidate Resume (condensed JSON):\n{resume_str}\n" if resume_str else ""

                prompt = f"""
                You are an elite AI Recruiter initiating a live interview session.
                Candidate Role: {role}
                Interview Mode/Intensity: {mode}
                Interview Round: {round_type.upper()}
                Candidate Skills: {skills_str}{jd_prompt}{resume_prompt}

                TASK 1: Extract a dense, token-optimized "Recruiter Fact Sheet" (Max 150 words) from the role, job description and resume above.
                TASK 2: Generate the opening statement to greet the candidate and ask the VERY FIRST question.
                - CRITICAL: Keep it conversational, natural, and matching the tone of the mode. Do NOT use placeholders like [Candidate Name]. Just say "Hi there" or start speaking directly.

                Return your response strictly as a JSON object:
                {{
                  "recruiter_fact_sheet": "Dense summary...",
                  "message": "Welcome to the interview...",
                  "mood": "neutral"
                }}
                """

                # One interview session costs credits once, at the start.
                credit_error = _charge_interview(ws_user_id)
                if credit_error:
                    await websocket.send_json({
                        "type": "error",
                        "code": "insufficient_credits",
                        "message": credit_error,
                    })
                    continue

                try:
                    text = await llm_gateway.generate(prompt=prompt, temperature=0.7, model=settings.INTERVIEW_CHAT_MODEL, allow_mock=True)
                    data = extract_json(text)
                    # Offline (canned) replies aren't the session that was paid for.
                    if isinstance(data, dict) and (data.get("_metadata") or {}).get("degraded_mode"):
                        GATE_INTERVIEW.refund(ws_user_id)
                except Exception as e:
                    logger.error(f"WS Init Error: {e}")
                    GATE_INTERVIEW.refund(ws_user_id)
                    await websocket.send_json({
                        "type": "error",
                        "message": "The interviewer couldn't start the session right now. Please try again.",
                    })
                    continue

                await websocket.send_json({"type": "init_response", "payload": data})

                clean_msg = data.get("message", "")
                if clean_msg:
                    provider = get_voice_provider()
                    try:
                        full_audio = bytearray()
                        async for chunk in provider.synthesize_stream(clean_msg, persona):
                            full_audio.extend(chunk)
                        if full_audio:
                            b64_chunk = base64.b64encode(bytes(full_audio)).decode("utf-8")
                            await websocket.send_json({"type": "audio_chunk", "data": b64_chunk})
                    except Exception as e:
                        logger.error(f"WS Init TTS Error: {e}")

                await websocket.send_json({"type": "done"})

            elif msg_type == "turn":
                # Cancel any in-progress turn before starting a new one
                await _cancel_active_turn()
                cancel_event = asyncio.Event()

                history = payload.get("history") or []
                if not isinstance(history, list):
                    history = []
                user_answer = _clip(payload.get("user_answer"), MAX_MEDIUM_TEXT)
                role = _clip(payload.get("role") or "Candidate", MAX_SHORT_TEXT)
                mode = _clip(payload.get("mode") or "standard", MAX_SHORT_TEXT)
                persona = _clip(payload.get("persona") or "default", MAX_SHORT_TEXT)
                fact_sheet = _clip(payload.get("recruiter_fact_sheet"), MAX_MEDIUM_TEXT)
                jd_context = _clip(payload.get("jd_context"), MAX_LONG_TEXT)

                jd_prompt = f"\nTarget Job Description:\n{jd_context}\n" if jd_context else ""

                history_text = ""
                for m in history[-6:]:
                    if not isinstance(m, dict):
                        continue
                    history_text += f"{_clip(m.get('role') or 'unknown', 20).upper()}: {_clip(m.get('content'), MAX_MEDIUM_TEXT)}\n"

                eval_prompt = f"""
                You are an elite AI Recruiter. Evaluate the candidate's answer.
                Role: {role}{jd_prompt}
                Mode: {mode}
                Recruiter Memory: {fact_sheet}

                Recent Conversation History:
                {history_text}

                Candidate's Latest Answer:
                USER: {user_answer}

                Return strictly a JSON object:
                {{
                  "confidence_score": 80,
                  "clarity_score": 80,
                  "technical_depth_score": 80,
                  "star_method_quality": 80,
                  "sentiment": "confident",
                  "feedback": "Internal observation."
                }}
                """

                chat_prompt = f"""
                You are an elite AI Recruiter conducting a live interview.
                Role: {role}{jd_prompt}
                Mode: {mode}
                Recruiter Memory: {fact_sheet}

                Recent Conversation History:
                {history_text}

                Candidate's Latest Answer:
                USER: {user_answer}

                Your task: Respond directly as the AI Recruiter.
                Keep it conversational, natural, and matching your persona.
                DO NOT output JSON. DO NOT output any metadata.
                CRITICAL: Do NOT include any internal thoughts, reasoning, "Wait, let me think", or chain-of-thought text. Output ONLY the exact words you are going to speak out loud.
                """

                asyncio.create_task(_run_turn(
                    websocket, cancel_event, eval_prompt, chat_prompt, persona
                ))

    except WebSocketDisconnect:
        logger.info("Client disconnected from live interview WS.")
        await _cancel_active_turn()
    except Exception as e:
        logger.error(f"WebSocket unhandled error: {e}")
        await _cancel_active_turn()
        try:
            await websocket.close()
        except:
            pass

class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=MAX_TTS_TEXT)
    voice: str = Field(..., max_length=100)

async def tts_generator(text: str, voice: str):
    communicate = edge_tts.Communicate(text, voice)
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            yield chunk["data"]

@router.post("/tts")
@limiter.limit("30/minute")
async def generate_tts(request: Request, payload: TTSRequest, user=Depends(get_current_user)):
    return StreamingResponse(
        tts_generator(payload.text, payload.voice), 
        media_type="audio/mpeg"
    )

class ReportRequest(BaseModel):
    history: List[ChatMessage] = Field(..., max_length=MAX_HISTORY_MESSAGES)
    role: str = Field(..., max_length=MAX_SHORT_TEXT)
    mode: str = Field(..., max_length=MAX_SHORT_TEXT)
    recruiter_fact_sheet: Optional[str] = Field(None, max_length=MAX_MEDIUM_TEXT)
    total_filler_words: Optional[int] = 0
    cv_telemetry: Optional[Dict[str, Any]] = None

@router.post("/interview/report")
@limiter.limit("5/minute")
async def generate_interview_report(
    request: Request,
    payload: ReportRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user),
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
    
    # No fabricated fallback: if the model can't produce a real report, we
    # surface an honest error rather than inventing scores/feedback.
    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.5, model=settings.REPORT_MODEL)
    except Exception as e:
        logger.error(f"❌ Interview report generation error: {e}")
        raise HTTPException(
            status_code=503,
            detail="Couldn't generate your interview report right now (the AI service is unavailable). Please try again.",
        )

    try:
        data = extract_json(text)
    except Exception as e:
        logger.error(f"JSON Parsing Error in Report: {e}\nRaw Text: {text}")
        raise HTTPException(
            status_code=502,
            detail="The interviewer returned an unreadable report. Please try again.",
        )

    # Handle potential nested 'report' wrapper from LLM
    if "report" in data and "overall_readiness_score" not in data:
        if "overall_readiness_score" in data["report"]:
            data = data["report"]

    # A valid report must contain the core score; otherwise it's not real output.
    if "overall_readiness_score" not in data:
        raise HTTPException(
            status_code=502,
            detail="The interviewer returned an incomplete report. Please try again.",
        )

    # Persist to DB (best-effort, don't block the response)
    report_id = None
    try:
        row = InterviewReport(
            user_id=user.id,
            role=payload.role,
            mode=payload.mode,
            overall_readiness_score=data.get("overall_readiness_score", 0),
            star_method_score=data.get("star_method_score"),
            technical_depth_score=data.get("technical_depth_score"),
            communication_score=data.get("communication_score"),
            report_data=data,
            transcript=history_text,
            cv_telemetry=payload.cv_telemetry,
        )
        db.add(row)
        db.commit()
        db.refresh(row)
        report_id = row.id
        logger.info(f"Interview report #{row.id} saved for user {user.id}")
    except Exception as e:
        logger.warning(f"Could not persist interview report: {e}")

    return {"status": "success", "report": data, "report_id": report_id}


@router.get("/interview/reports")
async def list_interview_reports(
    request: Request,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(InterviewReport)
        .filter(InterviewReport.user_id == user.id)
        .order_by(InterviewReport.created_at.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": r.id,
            "role": r.role,
            "mode": r.mode,
            "overall_readiness_score": r.overall_readiness_score,
            "star_method_score": r.star_method_score,
            "technical_depth_score": r.technical_depth_score,
            "communication_score": r.communication_score,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in rows
    ]


@router.get("/interview/reports/{report_id}")
async def get_interview_report(
    report_id: int,
    request: Request,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = (
        db.query(InterviewReport)
        .filter(InterviewReport.id == report_id, InterviewReport.user_id == user.id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Report not found")
    return {
        "id": row.id,
        "role": row.role,
        "mode": row.mode,
        "report_data": row.report_data,
        "transcript": row.transcript,
        "cv_telemetry": row.cv_telemetry,
        "created_at": row.created_at.isoformat() if row.created_at else None,
    }
