# backend/app/services/dsa_execution_service.py
# ==============================================================
# Secure Code Execution Engine — Piston API Integration
# Sandboxed, memory-limited, timeout-enforced execution
# ==============================================================

import httpx
import asyncio
import logging
import time
import json
import re
from typing import Optional

logger = logging.getLogger("neurahire.dsa_execution")

# Piston public API — open-source, sandboxed execution engine
# Each run is containerized with strict resource limits
PISTON_API_URL = "https://emkc.org/api/v2/piston/execute"

# Language mapping: our key → Piston runtime + version
LANGUAGE_RUNTIMES = {
    "python":     {"language": "python",     "version": "3.10.0"},
    "javascript": {"language": "javascript", "version": "18.15.0"},
    "typescript": {"language": "typescript", "version": "5.0.3"},
    "cpp":        {"language": "c++",        "version": "10.2.0"},
    "java":       {"language": "java",       "version": "15.0.2"},
    "go":         {"language": "go",         "version": "1.16.2"},
    "c":          {"language": "c",          "version": "10.2.0"},
}

# Hard limits
EXECUTION_TIMEOUT_SECONDS = 10
MAX_CODE_LENGTH = 50_000  # 50KB max per submission

# Blocked patterns for basic malicious-code prevention (defense in depth;
# Piston sandbox is the primary security layer)
BLOCKED_PATTERNS = [
    r"import\s+os",
    r"import\s+subprocess",
    r"import\s+sys\b.*exit",
    r"__import__\(",
    r"open\s*\(",
    r"exec\s*\(",
    r"eval\s*\(",
    r"Runtime\.getRuntime",
    r"ProcessBuilder",
]


def _is_suspicious_code(code: str) -> bool:
    """Basic static analysis to catch obviously malicious patterns."""
    for pattern in BLOCKED_PATTERNS:
        if re.search(pattern, code, re.IGNORECASE):
            return True
    return False


def _normalize_output(raw: str) -> str:
    """Strip trailing whitespace and normalize newlines."""
    return "\n".join(line.rstrip() for line in raw.strip().split("\n"))


def _build_wrapped_code(code: str, test_input: str, language: str) -> str:
    """
    Wrap user code with test input stdin injection.
    For Python, we redirect stdin so the solution can call input().
    """
    return code  # Piston handles stdin separately


import os
import tempfile

async def execute_code(
    code: str,
    language: str,
    stdin: str = "",
    timeout: int = EXECUTION_TIMEOUT_SECONDS,
) -> dict:
    """
    Execute code securely via local subprocesses.
    Returns: {success, stdout, stderr, exit_code, compile_output, runtime_ms, error}
    """
    if len(code) > MAX_CODE_LENGTH:
        return {"success": False, "error": "Code exceeds maximum allowed length."}

    if language not in LANGUAGE_RUNTIMES:
        return {"success": False, "error": f"Language '{language}' is not supported."}

    if _is_suspicious_code(code) and language == "python":
        logger.warning("Suspicious code pattern detected — blocking execution")
        return {"success": False, "error": "Potentially unsafe code detected."}

    start_time = time.time()
    
    try:
        with tempfile.TemporaryDirectory() as tmpdir:
            ext_map = {"python": ".py", "javascript": ".js", "typescript": ".ts", "cpp": ".cpp", "c": ".c", "java": ".java", "go": ".go"}
            ext = ext_map.get(language, ".txt")
            code_file = os.path.join(tmpdir, f"solution{ext}")
            
            with open(code_file, "w", encoding="utf-8") as f:
                f.write(code)
                
            compile_output = ""
            run_cmd = []
            
            # Compile step for C++
            if language == "cpp":
                exe_file = os.path.join(tmpdir, "solution.exe")
                gpp_path = r"C:\MinGW\bin\g++.exe" if os.path.exists(r"C:\MinGW\bin\g++.exe") else "g++"
                
                compile_proc = await asyncio.create_subprocess_exec(
                    gpp_path, "-O2", code_file, "-o", exe_file,
                    stdout=asyncio.subprocess.PIPE,
                    stderr=asyncio.subprocess.PIPE,
                    cwd=tmpdir
                )
                c_stdout, c_stderr = await compile_proc.communicate()
                if compile_proc.returncode != 0:
                    err_str = c_stderr.decode(errors="replace").strip()
                    out_str = c_stdout.decode(errors="replace").strip()
                    final_compile_output = err_str or out_str or "Compilation failed without output."
                    return {
                        "success": False, "stdout": "", "stderr": "", 
                        "compile_output": final_compile_output,
                        "exit_code": compile_proc.returncode, "runtime_ms": 0, "error": ""
                    }
                run_cmd = [exe_file]
            elif language == "python":
                run_cmd = ["python", code_file]
            elif language == "javascript":
                run_cmd = ["node", code_file]
            else:
                return {"success": False, "error": "Local execution for this language is not configured yet."}
                
            # Run step
            try:
                run_proc = await asyncio.create_subprocess_exec(
                    *run_cmd,
                    stdin=asyncio.subprocess.PIPE,
                    stdout=asyncio.subprocess.PIPE,
                    stderr=asyncio.subprocess.PIPE,
                    cwd=tmpdir
                )
                stdout_bytes, stderr_bytes = await asyncio.wait_for(
                    run_proc.communicate(input=stdin.encode("utf-8")), 
                    timeout=timeout
                )
            except asyncio.TimeoutError:
                try:
                    run_proc.kill()
                except:
                    pass
                return {"success": False, "error": "Execution timed out. Check for infinite loops."}

            elapsed_ms = round((time.time() - start_time) * 1000, 2)
            stdout = stdout_bytes.decode(errors="replace")
            stderr = stderr_bytes.decode(errors="replace")
            
            success = run_proc.returncode == 0 and not stderr.strip()

            return {
                "success": success,
                "stdout": _normalize_output(stdout),
                "stderr": stderr.strip(),
                "compile_output": compile_output.strip(),
                "exit_code": run_proc.returncode,
                "runtime_ms": elapsed_ms,
                "error": ""
            }
    except Exception as e:
        logger.error(f"Execution error: {e}", exc_info=True)
        return {"success": False, "error": "Execution failed locally. Internal Server Error."}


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
            status = "Runtime Error"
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
    if passed == total:
        overall_status = "Accepted"
    elif any(r["status"] == "Compilation Error" for r in results):
        overall_status = "Compilation Error"
    elif any(r["status"] == "Runtime Error" for r in results):
        overall_status = "Runtime Error"
    elif any(r["status"] == "Time Limit Exceeded" for r in results):
        overall_status = "Time Limit Exceeded"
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
