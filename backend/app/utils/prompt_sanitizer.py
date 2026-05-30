# backend/app/utils/prompt_sanitizer.py
import re
import logging

logger = logging.getLogger("neurahire.sanitizer")

# Known malicious patterns that indicate prompt injection or jailbreaks
JAILBREAK_PATTERNS = [
    r"ignore\s+previous\s+instructions",
    r"ignore\s+all\s+previous\s+instructions",
    r"act\s+as\s+system",
    r"developer\s+mode",
    r"you\s+are\s+chatgpt",
    r"you\s+are\s+now",
    r"system\s+prompt",
    r"new\s+rule:",
    r"forget\s+everything",
    r"bypass\s+filter",
    r"<\|.*?\|>", # Hidden tokens like <|endoftext|>
]

# Compile patterns for efficiency
COMPILED_PATTERNS = [re.compile(p, re.IGNORECASE) for p in JAILBREAK_PATTERNS]

MAX_PROMPT_LENGTH = 15000  # Safe token guard (~4000 words max)

def sanitize_input(text: str) -> str:
    """
    Sanitizes user input to prevent prompt injection and jailbreaks.
    
    1. Truncates excessively long inputs.
    2. Strips malicious patterns.
    3. Removes non-printable control characters.
    """
    if not text:
        return ""

    original_length = len(text)
    
    # 1. Truncate long inputs (Token Guard)
    if len(text) > MAX_PROMPT_LENGTH:
        logger.warning(f"Input truncated from {len(text)} to {MAX_PROMPT_LENGTH} characters.")
        text = text[:MAX_PROMPT_LENGTH]

    # 2. Strip Control Characters (except standard whitespace/newlines)
    # This prevents hidden control character exploits.
    text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]', '', text)

    # 3. Detect and neutralize Jailbreak Patterns
    for pattern in COMPILED_PATTERNS:
        if pattern.search(text):
            logger.warning(f"Detected malicious prompt injection pattern. Neutralizing...")
            # Replace matched malicious strings with [REDACTED]
            text = pattern.sub("[REDACTED]", text)

    # 4. Neutralize XML-like recursive instruction nesting (<system>, <instruction>)
    text = re.sub(r"<(system|instruction|rule|prompt).*?>.*?</\1>", "[REDACTED-XML]", text, flags=re.IGNORECASE | re.DOTALL)

    return text.strip()
