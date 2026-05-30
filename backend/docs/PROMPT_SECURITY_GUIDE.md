# Prompt Security & Sanitization Guide

## Threat Vector Mitigation
Generative AI endpoints are susceptible to prompt injection, where malicious actors attempt to hijack the system instruction to extract data or perform unauthorized roleplay.

## The `prompt_sanitizer`
The `app.utils.prompt_sanitizer` module acts as a middleware guard before any prompt hits the external LLM provider.

### Core Protections:
1. **Length Truncation (Token Guards)**: 
   - Prompts exceeding `MAX_PROMPT_LENGTH` (15,000 characters) are automatically truncated to prevent token-exhaustion denial of service attacks.
2. **Control Character Stripping**:
   - Strips non-printable ASCII characters that could exploit obscure LLM parsing bugs.
3. **Jailbreak Neutralization**:
   - Detects patterns like:
     - "ignore previous instructions"
     - "act as system"
     - "developer mode"
   - Replaces these matches with `[REDACTED]`.
4. **Recursive XML Masking**:
   - Users might try to embed `<system>new rule</system>` in their resume text. The sanitizer masks out XML-like directive blocks.

## Future Recommendations
- Implement an outbound PII filter to scrub emails/phone numbers before routing to external models.
