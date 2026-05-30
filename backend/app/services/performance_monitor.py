# backend/app/services/performance_monitor.py
"""
Performance Monitor Module v1.1
--------------------------------
Task-local performance monitoring framework with contextvars to track resume
pipeline analysis stages safely across concurrent async requests.
"""

import time
import json
import threading
import functools
import contextvars
from typing import Dict, List, Any

# Task-local storage to track metrics for the active resume analysis transaction
_current_transaction = contextvars.ContextVar("current_transaction", default=None)

def get_transaction() -> Dict[str, Any]:
    """Retrieves or initializes the current task-local metrics transaction."""
    tx = _current_transaction.get()
    if tx is None:
        tx = {
            "resume_id": "unknown",
            "stages": {},
            "start_time": time.time(),
            "confidence": "unknown",
            "role": "unknown"
        }
        _current_transaction.set(tx)
    return tx

def start_transaction(resume_id: str = "unknown"):
    """Starts a fresh transaction for a resume analysis."""
    tx = {
        "resume_id": resume_id,
        "stages": {},
        "start_time": time.time(),
        "confidence": "unknown",
        "role": "unknown"
    }
    _current_transaction.set(tx)

def record_stage(stage_name: str, duration_ms: float):
    """Records a specific stage duration in milliseconds."""
    tx = get_transaction()
    tx["stages"][stage_name] = round(duration_ms, 2)

def get_stage_durations() -> Dict[str, float]:
    """Retrieves stage durations recorded in the current active transaction."""
    tx = _current_transaction.get()
    if tx is None:
        return {}
    # Create copy of stages and include total time elapsed if running
    stages = dict(tx.get("stages", {}))
    total_ms = (time.time() - tx["start_time"]) * 1000.0
    stages["total_pipeline_ms"] = round(total_ms, 2)
    return stages

def set_transaction_metadata(role: str = None, confidence: str = None):
    """Sets metadata for the current transaction."""
    tx = get_transaction()
    if role:
        tx["role"] = role
    if confidence:
        tx["confidence"] = confidence

def end_transaction() -> Dict[str, Any]:
    """Ends the current transaction, calculates total duration, and logs it structured."""
    tx = _current_transaction.get()
    if tx is None:
        return {}
        
    total_ms = (time.time() - tx["start_time"]) * 1000.0
    
    # Compile the final structured log
    log_data = {
        "resume_id": tx["resume_id"],
        "total_ms": round(total_ms, 2),
        "stage_breakdown": tx["stages"],
        "confidence": tx["confidence"],
        "role": tx["role"]
    }
    
    # Write structured log to standard system output for log aggregators
    print(f"[PERFORMANCE_LOG] {json.dumps(log_data)}")
    
    # Record globally for analytics
    _record_log_globally(log_data)
    
    # Clear transaction
    _current_transaction.set(None)
        
    return log_data

# Global storage for aggregated reporting
_global_lock = threading.Lock()
_global_logs = []

def _record_log_globally(log_data: Dict[str, Any]):
    with _global_lock:
        _global_logs.append(log_data)

def get_global_logs() -> List[Dict[str, Any]]:
    with _global_lock:
        return list(_global_logs)

def clear_global_logs():
    with _global_lock:
        _global_logs.clear()

def monitor_stage(stage_name: str):
    """Context Manager to measure and record execution time of a code block."""
    class MonitorContext:
        def __init__(self, s_name: str):
            self.s_name = s_name
            self.start_t = 0.0

        def __enter__(self):
            self.start_t = time.time()
            return self

        def __exit__(self, exc_type, exc_val, exc_tb):
            duration_ms = (time.time() - self.start_t) * 1000.0
            record_stage(self.s_name, duration_ms)

    return MonitorContext(stage_name)

def track_performance(stage_name: str):
    """A timer decorator to wrap functions and record their execution time in the active transaction."""
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            start_t = time.time()
            try:
                return func(*args, **kwargs)
            finally:
                duration_ms = (time.time() - start_t) * 1000.0
                record_stage(stage_name, duration_ms)
        return wrapper
    return decorator
