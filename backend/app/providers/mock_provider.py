# backend/app/providers/mock_provider.py
import json
import asyncio
from typing import AsyncGenerator, Optional
from app.providers.base_provider import BaseLLMProvider

class MockProvider(BaseLLMProvider):
    def __init__(self):
        pass

    async def generate(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None
    ) -> str:
        # Check if the prompt is asking for the resume coach JSON format
        if "STRICT REQUIREMENT" in prompt or "summary" in prompt:
            return json.dumps({
                "summary": "[Fallback Mode] AI system is currently operating in local degraded mode. A generic professional summary is provided to maintain platform stability.",
                "skills": ["Communication", "Problem Solving", "Adaptability"],
                "expBullets": [
                    "Maintained operational stability during temporary infrastructure degradation.",
                    "Demonstrated robust fallback execution under constrained environments."
                ],
                "tips": [
                    "Wait for full AI connectivity to receive personalized, semantic career insights."
                ]
            })
            
        if "INSTRUCTIONS FOR INTELLIGENT TRAJECTORY" in prompt:
            return json.dumps({
                "trajectory_confidence": "Low",
                "market_demand": "Unknown",
                "competition_level": "Unknown",
                "trajectory_roles": [
                    {
                        "role": "General Professional (Safe Fallback)",
                        "transition_readiness": 50,
                        "missing_skills": ["Full Semantic Analysis Required"]
                    }
                ],
                "next_steps": ["Please wait for AI connection to restore for personalized roadmap guidance."]
            })
            
        if "INSTRUCTIONS FOR PREMIUM RECRUITER INTELLIGENCE" in prompt:
            return json.dumps({
                "readiness_score": 50,
                "recruiter_confidence": "Low",
                "recruiter_reasoning": [
                    "The system is currently operating in offline fallback mode.",
                    "Unable to simulate full recruiter intelligence without external LLM access."
                ],
                "missing_skills": ["Awaiting semantic extraction"],
                "biggest_blocker": "AI system connectivity",
                "fastest_improvement": "Retry analysis once external AI providers are responsive"
            })
            
        if "initiating a live interview session" in prompt:
            return json.dumps({
                "recruiter_fact_sheet": "[Fallback Mode] Offline context active.",
                "message": "Welcome to the interview. (Generated in offline mode) Let's get started.",
                "mood": "neutral"
            })
            
        if "conducting a live interview" in prompt:
            return json.dumps({
                "evaluation": {
                    "confidence_score": 75,
                    "clarity_score": 75,
                    "technical_depth_score": 75,
                    "star_method_quality": 50,
                    "sentiment": "neutral",
                    "feedback": "General feedback generated in offline fallback mode."
                },
                "next_message": "Interesting point. Can you elaborate further? (Generated in offline mode)",
                "mood": "analytical"
            })
            
        if "expert technical interviewer" in prompt:
            return json.dumps([
                "Can you walk me through a challenging problem you solved in your last role?",
                "How do you prioritize tasks when you have multiple tight deadlines?",
                "Describe a time when you disagreed with a team member. How did you handle it?",
                "What is your approach to learning a new technology or framework?",
                "Can you explain a complex concept to someone without a technical background?"
            ])
            
        return "This is a safe, structurally constrained text response generated locally in air-gapped fallback mode."

    async def generate_stream(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        full_text = await self.generate(prompt, system_instruction, temperature, model)
        # Yield small words/chunks progressive delay
        chunk_size = 8
        for i in range(0, len(full_text), chunk_size):
            yield full_text[i:i+chunk_size]
            await asyncio.sleep(0.04)
