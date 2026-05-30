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
                "summary": "Experienced technology generalist and software strategist optimized for modern distributed architectures and results-focused system iterations.",
                "skills": ["Python", "SQL", "Distributed Systems", "Cloud Infrastructure", "API Design"],
                "expBullets": [
                    "Architected high-performance scalable modules to optimize overall query response latency.",
                    "Spearheaded core systems integration pipelines achieving reduced operational runtime costs.",
                    "Orchestrated cross-functional collaboration channels to synchronize milestone deliveries."
                ],
                "tips": [
                    "Include distinct business performance metrics under experience bullets.",
                    "Highlight direct leadership roles and architectural ownership achievements."
                ]
            })
            
        if "INSTRUCTIONS FOR INTELLIGENT TRAJECTORY" in prompt:
            return json.dumps({
                "trajectory_confidence": "Moderate",
                "market_demand": "High",
                "competition_level": "Moderate",
                "trajectory_roles": [
                    {
                        "role": "AI Architect (Fallback Mock)",
                        "transition_readiness": 70,
                        "missing_skills": ["Advanced Deep Learning"]
                    }
                ],
                "next_steps": ["Learn advanced deep learning", "Lead an AI initiative"]
            })
            
        if "INSTRUCTIONS FOR PREMIUM RECRUITER INTELLIGENCE" in prompt:
            return json.dumps({
                "readiness_score": 75,
                "recruiter_confidence": "Moderate",
                "recruiter_reasoning": [
                    "Candidate shows baseline skills for the role.",
                    "Missing some specific requirements."
                ],
                "missing_skills": ["Mock Skill"],
                "biggest_blocker": "Lack of direct experience",
                "fastest_improvement": "Build a portfolio project"
            })
            
        return "This is a simulated, high-trust mock text response generated locally in air-gapped mode."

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
