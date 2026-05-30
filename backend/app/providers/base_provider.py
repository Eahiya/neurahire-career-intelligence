# backend/app/providers/base_provider.py
from typing import AsyncGenerator, Optional

class BaseLLMProvider:
    async def generate(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None
    ) -> str:
        """Generate a complete text block synchronously/asynchronously."""
        raise NotImplementedError

    async def generate_stream(
        self,
        prompt: str,
        system_instruction: Optional[str] = None,
        temperature: float = 0.7,
        model: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        """Stream response chunks progressively."""
        raise NotImplementedError
