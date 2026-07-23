# backend/app/services/dsa_execution_service.py
# ==============================================================
# Secure Code Execution Engine — remote sandboxes only.
# NO user code is ever executed on this server.
#
# Backends:
#   - PISTON_URL env set  -> a (self-hosted) Piston instance
#   - default             -> Wandbox public API (no key required)
# (The public emkc.org Piston API became whitelist-only in Feb 2026.)
# ==============================================================

import os
import httpx
import asyncio
import logging
import time
import re

logger = logging.getLogger("neurahire.dsa_execution")

PISTON_BASE_URL = (os.getenv("PISTON_URL") or "").rstrip("/")
WANDBOX_BASE_URL = os.getenv("WANDBOX_URL", "https://wandbox.org/api").rstrip("/")

# Static Wandbox compiler fallbacks (dynamic resolution preferred).
WANDBOX_COMPILERS = {
    "python": "cpython-3.14.0",
    "javascript": "nodejs-20.17.0",
    "typescript": "typescript-5.6.2",
    "cpp": "gcc-13.2.0",
    "c": "gcc-13.2.0-c",
    "java": "openjdk-jdk-22+36",
    "go": "go-1.23.2",
}
WANDBOX_LANGUAGE_NAMES = {
    "python": "Python", "javascript": "JavaScript", "typescript": "TypeScript",
    "cpp": "C++", "c": "C", "java": "Java", "go": "Go",
}
_RESOLVED_WANDBOX: dict = {}

# Static fallback versions, used only if the instance's /runtimes
# endpoint can't be queried. Piston language names differ from ours
# for C/C++ ("c++" runs under the gcc runtime).
LANGUAGE_RUNTIMES = {
    "python":     {"language": "python",     "version": "3.10.0"},
    "javascript": {"language": "javascript", "version": "18.15.0"},
    "typescript": {"language": "typescript", "version": "5.0.3"},
    "cpp":        {"language": "c++",        "version": "10.2.0"},
    "java":       {"language": "java",       "version": "15.0.2"},
    "go":         {"language": "go",         "version": "1.16.2"},
    "c":          {"language": "c",          "version": "10.2.0"},
}

# File names Piston uses to infer entry points per language.
FILE_NAMES = {
    "python": "solution.py",
    "javascript": "solution.js",
    "typescript": "solution.ts",
    "cpp": "solution.cpp",
    "java": "Solution.java",
    "go": "solution.go",
    "c": "solution.c",
}

# Hard limits
EXECUTION_TIMEOUT_SECONDS = 10
RUN_TIMEOUT_MS = 3000       # public Piston caps run time at 3s
COMPILE_TIMEOUT_MS = 10000
MAX_CODE_LENGTH = 50_000    # 50KB max per submission

# Blocked patterns for basic abuse prevention (defense in depth; the
# Piston sandbox is the primary security layer).
BLOCKED_PATTERNS = [
    r"import\s+subprocess",
    r"__import__\(",
    r"exec\s*\(",
    r"eval\s*\(",
    r"Runtime\.getRuntime",
    r"ProcessBuilder",
]

# Resolved {our_language: {"language": piston_name, "version": v}} from the
# live instance; populated lazily on first execution.
_RESOLVED_RUNTIMES: dict = {}
_RUNTIME_LOCK = asyncio.Lock()

# Public Piston allows ~5 req/s per IP; keep a polite minimum interval
# between executions (tests within a submission run serially anyway).
_MIN_CALL_INTERVAL = 0.25
_last_call_ts = 0.0
_THROTTLE_LOCK = asyncio.Lock()


def _is_suspicious_code(code: str) -> bool:
    """Basic static analysis to catch obviously abusive patterns."""
    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, code, re.IGNORECASE):
            return True
    return False


def _normalize_output(raw: str) -> str:
    """Strip trailing whitespace and normalize newlines."""
    return "\n".join(line.rstrip() for line in raw.strip().split("\n"))


async def _resolve_runtimes() -> dict:
    """
    Query the Piston instance for its installed runtimes and map our
    language keys to actual (language, version) pairs. Cached after the
    first successful call; falls back to LANGUAGE_RUNTIMES on failure.
    """
    global _RESOLVED_RUNTIMES
    if _RESOLVED_RUNTIMES:
        return _RESOLVED_RUNTIMES

    async with _RUNTIME_LOCK:
        if _RESOLVED_RUNTIMES:
            return _RESOLVED_RUNTIMES
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(f"{PISTON_BASE_URL}/runtimes")
                resp.raise_for_status()
                runtimes = resp.json()

            resolved = {}
            for our_key, fallback in LANGUAGE_RUNTIMES.items():
                target = fallback["language"]
                for rt in runtimes:
                    names = [rt.get("language", "")] + (rt.get("aliases") or [])
                    if target in names:
                        resolved[our_key] = {
                            "language": rt["language"],
                            "version": rt["version"],
                        }
                        break
                else:
                    resolved[our_key] = dict(fallback)
            _RESOLVED_RUNTIMES = resolved
            logger.info(f"Piston runtimes resolved: { {k: v['version'] for k, v in resolved.items()} }")
        except Exception as e:
            logger.warning(f"Could not query Piston runtimes ({e}); using static versions.")
            _RESOLVED_RUNTIMES = {k: dict(v) for k, v in LANGUAGE_RUNTIMES.items()}
        return _RESOLVED_RUNTIMES


async def _throttle():
    """Enforce a minimum interval between calls to the public instance."""
    global _last_call_ts
    async with _THROTTLE_LOCK:
        now = time.monotonic()
        wait = _MIN_CALL_INTERVAL - (now - _last_call_ts)
        if wait > 0:
            await asyncio.sleep(wait)
        _last_call_ts = time.monotonic()


async def _resolve_wandbox_compilers() -> dict:
    """Resolve preferred Wandbox compiler per language from /list.json (cached)."""
    global _RESOLVED_WANDBOX
    if _RESOLVED_WANDBOX:
        return _RESOLVED_WANDBOX
    async with _RUNTIME_LOCK:
        if _RESOLVED_WANDBOX:
            return _RESOLVED_WANDBOX
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.get(f"{WANDBOX_BASE_URL}/list.json")
                resp.raise_for_status()
                compilers = resp.json()
            resolved = {}
            for our_key, wb_lang in WANDBOX_LANGUAGE_NAMES.items():
                # Prefer the first pinned (non-"head") compiler for stability.
                names = [c["name"] for c in compilers if c.get("language") == wb_lang]
                pinned = [n for n in names if "head" not in n]
                resolved[our_key] = (pinned or names or [WANDBOX_COMPILERS[our_key]])[0]
            _RESOLVED_WANDBOX = resolved
            logger.info(f"Wandbox compilers resolved: {resolved}")
        except Exception as e:
            logger.warning(f"Could not query Wandbox list ({e}); using static compilers.")
            _RESOLVED_WANDBOX = dict(WANDBOX_COMPILERS)
        return _RESOLVED_WANDBOX


async def _execute_wandbox(code: str, language: str, stdin: str, timeout: int) -> dict:
    """Run code in the Wandbox public remote sandbox."""
    compiler = (await _resolve_wandbox_compilers())[language]
    payload = {"compiler": compiler, "code": code, "stdin": stdin}

    await _throttle()
    start_time = time.time()
    try:
        async with httpx.AsyncClient(timeout=timeout + 30) as client:
            resp = await client.post(f"{WANDBOX_BASE_URL}/compile.json", json=payload)
        if resp.status_code != 200:
            logger.error(f"Wandbox execute failed: HTTP {resp.status_code} - {resp.text[:200]}")
            return {"success": False, "error": "Code execution service is temporarily unavailable. Please try again."}
        data = resp.json()
    except Exception as e:
        logger.error(f"Wandbox request error: {e}")
        return {"success": False, "error": "Could not reach the code execution service. Please try again."}

    elapsed_ms = round((time.time() - start_time) * 1000, 2)

    compiler_error = (data.get("compiler_error") or "").strip()
    if compiler_error:
        return {
            "success": False, "stdout": "", "stderr": "",
            "compile_output": compiler_error,
            "exit_code": 1, "runtime_ms": 0, "error": "",
        }

    stdout = data.get("program_output") or ""
    stderr = (data.get("program_error") or "").strip()
    try:
        exit_code = int(data.get("status") or 0)
    except (TypeError, ValueError):
        exit_code = 1

    # Wandbox reports sandbox kills via signal or exit codes 124/137/143
    # (timeout / SIGKILL / SIGTERM).
    signal = (data.get("signal") or "").strip()
    if signal or exit_code in (124, 137, 143):
        return {"success": False, "error": "Execution timed out or was killed by the sandbox. Check for infinite loops."}

    success = exit_code == 0 and not stderr
    return {
        "success": success,
        "stdout": _normalize_output(stdout),
        "stderr": stderr,
        "compile_output": "",
        "exit_code": exit_code,
        "runtime_ms": elapsed_ms,
        "error": "",
    }


async def _execute_piston(code: str, language: str, stdin: str, timeout: int) -> dict:
    """Run code in a (self-hosted) Piston instance at PISTON_URL."""
    runtime = (await _resolve_runtimes())[language]
    payload = {
        "language": runtime["language"],
        "version": runtime["version"],
        "files": [{"name": FILE_NAMES.get(language, "solution.txt"), "content": code}],
        "stdin": stdin,
        "compile_timeout": COMPILE_TIMEOUT_MS,
        "run_timeout": min(RUN_TIMEOUT_MS, timeout * 1000),
    }

    await _throttle()
    start_time = time.time()
    try:
        async with httpx.AsyncClient(timeout=timeout + 20) as client:
            resp = await client.post(f"{PISTON_BASE_URL}/execute", json=payload)
        if resp.status_code != 200:
            logger.error(f"Piston execute failed: HTTP {resp.status_code} - {resp.text[:200]}")
            return {"success": False, "error": "Code execution service is temporarily unavailable. Please try again."}
        data = resp.json()
    except Exception as e:
        logger.error(f"Piston request error: {e}")
        return {"success": False, "error": "Could not reach the code execution service. Please try again."}

    elapsed_ms = round((time.time() - start_time) * 1000, 2)

    compile_res = data.get("compile") or {}
    if compile_res and compile_res.get("code") not in (0, None):
        compile_output = (compile_res.get("stderr") or compile_res.get("output") or "Compilation failed.").strip()
        return {
            "success": False, "stdout": "", "stderr": "",
            "compile_output": compile_output,
            "exit_code": compile_res.get("code"), "runtime_ms": 0, "error": "",
        }

    run_res = data.get("run") or {}
    if run_res.get("signal") == "SIGKILL":
        return {"success": False, "error": "Execution timed out. Check for infinite loops."}

    stdout = run_res.get("stdout") or ""
    stderr = (run_res.get("stderr") or "").strip()
    exit_code = run_res.get("code", 1)
    runtime_ms = run_res.get("wall_time") or elapsed_ms

    success = exit_code == 0 and not stderr
    return {
        "success": success,
        "stdout": _normalize_output(stdout),
        "stderr": stderr,
        "compile_output": "",
        "exit_code": exit_code,
        "runtime_ms": round(float(runtime_ms), 2),
        "error": "",
    }


async def execute_code(
    code: str,
    language: str,
    stdin: str = "",
    timeout: int = EXECUTION_TIMEOUT_SECONDS,
) -> dict:
    """
    Execute code in a REMOTE sandbox (never on this server).
    Returns: {success, stdout, stderr, exit_code, compile_output, runtime_ms, error}
    """
    if len(code) > MAX_CODE_LENGTH:
        return {"success": False, "error": "Code exceeds maximum allowed length."}

    if language not in LANGUAGE_RUNTIMES:
        return {"success": False, "error": f"Language '{language}' is not supported."}

    if _is_suspicious_code(code) and language == "python":
        logger.warning("Suspicious code pattern detected — blocking execution")
        return {"success": False, "error": "Potentially unsafe code detected."}

    if PISTON_BASE_URL:
        return await _execute_piston(code, language, stdin, timeout)
    return await _execute_wandbox(code, language, stdin, timeout)


async def run_test_cases(
    code: str,
    language: str,
    test_cases: list,
    is_submission: bool = False,
) -> dict:
    """
    Run all test cases and return detailed results.

    Args:
        code: User's submitted code
        language: Programming language
        test_cases: [{"input": str, "expected_output": str}]
        is_submission: If True, runs all (including hidden) tests with less detail

    Returns:
        {
          passed, total, results: [{...}], overall_status,
          avg_runtime_ms, max_runtime_ms
        }
    """
    results = []
    passed = 0
    runtimes = []

    for i, tc in enumerate(test_cases):
        stdin = tc.get("input", "")
        expected = _normalize_output(str(tc.get("expected_output", "")))

        result = await execute_code(code, language, stdin=stdin)

        if result.get("error"):
            actual = result["error"]
            status = "Time Limit Exceeded" if "timed out" in result["error"] else "Runtime Error"
        elif result.get("compile_output"):
            actual = result["compile_output"]
            status = "Compilation Error"
        elif result["exit_code"] != 0:
            actual = result.get("stderr", "")
            status = "Runtime Error"
        else:
            actual = result.get("stdout", "")
            status = "Accepted" if actual == expected else "Wrong Answer"

        if status == "Accepted":
            passed += 1

        runtime = result.get("runtime_ms", 0)
        runtimes.append(runtime)

        # For hidden tests during submission, don't reveal expected output
        test_result = {
            "test_index": i + 1,
            "status": status,
            "runtime_ms": runtime,
        }
        if not is_submission:
            test_result["input"] = stdin
            test_result["expected"] = expected
            test_result["actual"] = actual
        else:
            # For submissions, only show pass/fail + actual output for first few
            if i < 3:
                test_result["input"] = stdin
                test_result["expected"] = expected
                test_result["actual"] = actual

        results.append(test_result)

    total = len(test_cases)
    avg_runtime = round(sum(runtimes) / len(runtimes), 2) if runtimes else 0
    max_runtime = round(max(runtimes), 2) if runtimes else 0

    # Overall status determination
    if passed == total and total > 0:
        overall_status = "Accepted"
    elif any(r["status"] == "Compilation Error" for r in results):
        overall_status = "Compilation Error"
    elif any(r["status"] == "Time Limit Exceeded" for r in results):
        overall_status = "Time Limit Exceeded"
    elif any(r["status"] == "Runtime Error" for r in results):
        overall_status = "Runtime Error"
    else:
        overall_status = "Wrong Answer"

    return {
        "passed": passed,
        "total": total,
        "results": results,
        "overall_status": overall_status,
        "avg_runtime_ms": avg_runtime,
        "max_runtime_ms": max_runtime,
    }
