"""
Request size limits shared by routes that accept uploads or free text.

Without them a single request can make the server buffer an arbitrarily
large file in memory or send an arbitrarily long prompt to a paid LLM/TTS
provider.
"""

import os
from typing import Optional

from fastapi import HTTPException, UploadFile

MAX_UPLOAD_BYTES = int(float(os.getenv("MAX_UPLOAD_MB", "5")) * 1024 * 1024)

# Text-field caps (characters).
MAX_SHORT_TEXT = 200        # role, company, tone, voice names
MAX_MEDIUM_TEXT = 4_000     # a bullet, an instruction, a single answer
MAX_LONG_TEXT = 30_000      # full resume text or job description
MAX_TTS_TEXT = 2_000        # one spoken reply
MAX_HISTORY_MESSAGES = 200  # interview transcript turns

_CHUNK = 64 * 1024


async def read_upload_limited(upload: UploadFile, max_bytes: int = MAX_UPLOAD_BYTES) -> bytes:
    """Read an upload in chunks, rejecting it with 413 once it exceeds max_bytes."""
    data = bytearray()
    while True:
        chunk = await upload.read(_CHUNK)
        if not chunk:
            break
        data.extend(chunk)
        if len(data) > max_bytes:
            raise HTTPException(
                status_code=413,
                detail=f"File too large. The maximum size is {max_bytes // (1024 * 1024)} MB.",
            )
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    return bytes(data)


def check_text_length(value: Optional[str], max_chars: int, field: str) -> None:
    """Raise 413 if a free-text field (e.g. a Form value) is too long."""
    if value and len(value) > max_chars:
        raise HTTPException(
            status_code=413,
            detail=f"'{field}' is too long (maximum {max_chars:,} characters).",
        )
