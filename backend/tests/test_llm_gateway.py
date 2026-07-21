import pytest
import asyncio
import time
from app.services.llm_gateway import LLMGateway

class FailingProvider:
    def __init__(self):
        self.default_model = "fail-model"
        
    async def generate(self, *args, **kwargs):
        raise Exception("Intentional failure")

class SucceedingProvider:
    def __init__(self):
        self.default_model = "success-model"
        
    async def generate(self, *args, **kwargs):
        return '{"content": "Success Payload"}'

@pytest.mark.asyncio
async def test_llm_fallback_and_circuit_breaker():
    gateway = LLMGateway()
    # Inject mock providers
    p1 = FailingProvider()
    p2 = SucceedingProvider()
    gateway.providers = [p1, p2]
    
    # 1. First request fails on p1, falls back to p2
    res1_str = await gateway.generate(prompt="Test")
    import json
    res1 = json.loads(res1_str)
    assert res1["content"] == "Success Payload"
    assert res1["_metadata"]["provider"] == "SucceedingProvider"
    
    # 2. Trip the circuit breaker by spamming p1
    for _ in range(5):
        await gateway.generate(prompt="Test")
        
    # 3. Assert circuit breaker is open for FailingProvider but NOT SucceedingProvider
    assert gateway.circuit_breaker.is_open.get("FailingProvider") == True
    assert gateway.circuit_breaker.is_open.get("SucceedingProvider") != True
    
    # 4. Subsequent request should SKIP p1 entirely and go straight to p2
    res_final_str = await gateway.generate(prompt="Test")
    res_final = json.loads(res_final_str)
    assert res_final["content"] == "Success Payload"
    assert res_final["_metadata"]["provider"] == "SucceedingProvider"
