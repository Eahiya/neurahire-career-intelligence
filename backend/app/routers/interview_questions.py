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
                text = text.replace("```json", "").replace("```", "").strip()
                
                try:
                    evaluation = json.loads(text)
                    return {"status": "success", "evaluation": evaluation}
                except json.JSONDecodeError:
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

@router.post("/interview/init")
@limiter.limit("5/minute")
async def init_live_interview(
    request: Request,
    payload: LiveInitRequest
):
    role = payload.role.strip()
    skills_str = ", ".join(payload.skills) if payload.skills else "general skills"
    
    prompt = f"""
    You are an elite AI Recruiter initiating a live interview session.
    Candidate Role: {role}
    Candidate Skills: {skills_str}
    Interview Mode: {payload.mode}
    
    Modes:
    - faang: Extremely rigorous, formal, systems design focus.
    - startup: High-paced, slightly aggressive, impact-oriented.
    - behavioral: Empathetic, deep-probing, psychological focus.
    - system: Architecture, highly technical, analytical.
    - stress: Very high pressure, interrupting, challenging.
    - dsa: Hardcore Data Structures, Algorithms, Big O complexity, and Leetcode-style problem solving.

    Generate the opening statement to greet the candidate and ask the VERY FIRST question.
    Keep it conversational, natural, and matching the tone of the mode.
    Do not give the candidate any hints on how to answer.
    CRITICAL: DO NOT use any placeholders like "[Name/Candidate]" or "[Name]". Do NOT ask for their name. Just start the interview smoothly (e.g. "Welcome to the interview! Let's get started...").
    
    Return your response strictly as a JSON object:
    {{
      "message": "Welcome to the interview. To start off, tell me about...",
      "mood": "neutral"  // Options: neutral, impressed, skeptical, pushing, analytical
    }}
    """
    
    fallback = {
        "message": f"Welcome to the interview for the {role} position. To start, can you walk me through your experience with {skills_str}?",
        "mood": "neutral"
    }

    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.7)
        text = text.replace("```json", "").replace("```", "").strip()
        try:
            data = json.loads(text)
            return {"status": "success", "data": data}
        except:
            return {"status": "success", "data": fallback}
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
    
    prompt = f"""
    You are an elite AI Recruiter conducting a live interview.
    Role: {payload.role}
    Mode/Personality: {payload.mode}
    
    Recent Conversation History:
    {history_text}
    
    Candidate's Latest Answer:
    USER: {payload.user_answer}

    Your task:
    1. Perform a deep psychological and sentiment analysis of the candidate's latest answer.
    2. Evaluate relevance STRICTLY: Did they actually answer the specific question asked? If the answer is irrelevant, evasive, or nonsense, you MUST NOT move on. Challenge them directly on their evasion or ask them to clarify how their answer relates to the question.
    3. Formulate your next response. Act exactly like a real human interviewer.
       - If irrelevant/evasive: Interrupt the flow, express confusion or skepticism, and strictly redirect them back to the question.
       - If weak/shallow: Probe deeper into the missing details.
       - If strong: Validate briefly and move to a more complex topic.
    4. Update your mood based on their performance.

    Return strictly a JSON object:
    {{
      "evaluation": {{
        "confidence_score": integer 0-100,
        "clarity_score": integer 0-100,
        "technical_depth_score": integer 0-100,
        "sentiment": "e.g., confident, anxious, defensive, evasive, confused",
        "feedback": "Internal psychological observation and strategic note on how the candidate did (1 sentence)."
      }},
      "next_message": "Your spoken response to the candidate. Keep it highly conversational, natural, and perfectly aligned with your personality. If they evaded the question, strictly redirect them.",
      "mood": "neutral" // Options: neutral, impressed, skeptical, pushing, analytical, frustrated
    }}
    """

    fallback = {
        "evaluation": {
            "confidence_score": 75,
            "clarity_score": 75,
            "technical_depth_score": 75,
            "sentiment": "neutral",
            "feedback": "Fallback evaluation triggered due to generation error."
        },
        "next_message": "Interesting point. Can you elaborate further on your exact responsibilities in that scenario?",
        "mood": "analytical"
    }

    try:
        text = await llm_gateway.generate(prompt=prompt, temperature=0.75)
        text = text.replace("```json", "").replace("```", "").strip()
        try:
            data = json.loads(text)
            return {"status": "success", "data": data}
        except:
            return {"status": "success", "data": fallback}
    except Exception as e:
        logger.error(f"❌ Live interview turn error: {e}")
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

