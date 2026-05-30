# backend/app/services/logger_service.py
import json
import logging
import os
import re
import threading
import time
from datetime import datetime
from typing import Any, Dict, Optional, Tuple

# Compile regexes for sensitive field patterns (tokens, JWTs, emails, passwords)
EMAIL_REGEX = re.compile(r"[\w\.-]+@[\w\.-]+\.\w+")
JWT_REGEX = re.compile(r"eyJ[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*")
PASSWORD_REGEX = re.compile(r"(password|pwd|secret|token|refresh_token)\s*[:=]\s*['\"]?[a-zA-Z0-9_-]+['\"]?", re.IGNORECASE)

# Fields never to log (exact match on keys in dictionaries)
SENSITIVE_KEYS = {"password", "token", "refresh_token", "jwt", "email", "resume_text", "text", "raw_text"}

# Phase 5: Thread-safe duplicate alert suppression history
_alert_lock = threading.Lock()
_alert_history = {}  # key: fingerprint, value: {'count': count, 'last_logged': timestamp}

def redact_value(val: Any) -> Any:
    """Recursively redacts sensitive patterns in strings, lists, or dicts (Phase 5)."""
    if isinstance(val, str):
        # 1. Redact JWTs
        val = JWT_REGEX.sub("[REDACTED_JWT]", val)
        # 2. Redact emails
        val = EMAIL_REGEX.sub("[REDACTED_EMAIL]", val)
        return val
    elif isinstance(val, dict):
        return {k: ("[REDACTED_SENSITIVE]" if k.lower() in SENSITIVE_KEYS else redact_value(v)) for k, v in val.items()}
    elif isinstance(val, list):
        return [redact_value(item) for item in val]
    return val


class StructuredJsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        # Default standard fields
        log_payload = {
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "log_level": record.levelname,
            "logger": record.name,
            "message": record.getMessage()
        }

        # Merge extra fields passed to logger
        if hasattr(record, "structured_data"):
            data = getattr(record, "structured_data")
            if isinstance(data, dict):
                redacted_data = redact_value(data)
                # Ensure all requested schema fields exist or are null
                schema_fields = [
                    "analysis_id", "user_id", "route", "resume_id", "role", 
                    "confidence", "layout_score", "total_ms", "stage_breakdown", 
                    "warning_count", "failure_reason", "event_type", "alert_class"
                ]
                for field in schema_fields:
                    log_payload[field] = redacted_data.get(field, None)
                    
                # Include any other custom keys under a nested 'metadata' object to keep logs clean
                extra_keys = {k: v for k, v in redacted_data.items() if k not in schema_fields}
                if extra_keys:
                    log_payload["metadata"] = extra_keys

        # If a failure or exception was logged, populate failure_reason
        if record.exc_info:
            log_payload["failure_reason"] = self.formatException(record.exc_info)
            if not log_payload.get("event_type"):
                log_payload["event_type"] = "analysis_failed"
            log_payload["alert_class"] = "Critical"

        return json.dumps(log_payload)


# Configure and get structured logger
_logger_initialized = False

def get_structured_logger(name: str = "neurahire.observability") -> logging.Logger:
    global _logger_initialized
    logger = logging.getLogger(name)
    logger.setLevel(logging.INFO)
    
    # Avoid duplicate handlers
    if not logger.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(StructuredJsonFormatter())
        logger.addHandler(handler)
        logger.propagate = False
        
    return logger

# Global instance for easy imports
structured_logger = get_structured_logger()


def resolve_thresholds(role: Optional[str]) -> Dict[str, float]:
    """
    Role-aware adaptive alert thresholds (Phase 4).
    Calibrates candidate metrics based on career stage/role profile.
    """
    role_lower = (role or "").lower()
    
    if any(k in role_lower for k in ["graduate", "intern", "junior", "entry"]):
        # Junior expectations: lower thresholds to reduce false warnings
        return {
            "confidence_warning": 15.0,
            "layout_warning": 30.0,
            "layout_info": 45.0
        }
    elif any(k in role_lower for k in ["senior", "executive", "manager", "director", "lead", "architect", "principal"]):
        # Senior expectations: higher standards
        return {
            "confidence_warning": 35.0,
            "layout_warning": 50.0,
            "layout_info": 65.0
        }
    elif any(k in role_lower for k in ["switcher", "pivot", "transition"]):
        # Career switcher expectations
        return {
            "confidence_warning": 20.0,
            "layout_warning": 35.0,
            "layout_info": 45.0
        }
    else:
        # Default expectations: calibrated to 10th percentile
        return {
            "confidence_warning": 25.0,
            "layout_warning": 35.0,
            "layout_info": 50.0
        }


def should_throttle_alert(fingerprint: str) -> Tuple[bool, int]:
    """
    Checks if an alert should be throttled or collapsed to prevent spam (Phase 5).
    Allows the alert to be printed once per 2 seconds, collapsing duplicates in-between.
    """
    now = time.time()
    with _alert_lock:
        if fingerprint in _alert_history:
            history = _alert_history[fingerprint]
            history["count"] += 1
            # If logged less than 2.0 seconds ago, throttle it
            if now - history["last_logged"] < 2.0:
                return True, history["count"]
            else:
                history["last_logged"] = now
                suppressed_count = history["count"]
                history["count"] = 0
                return False, suppressed_count
        else:
            _alert_history[fingerprint] = {"count": 0, "last_logged": now}
            return False, 0


def log_event(
    event_type: str,
    message: str,
    analysis_id: Optional[str] = None,
    user_id: Optional[str] = None,
    route: Optional[str] = None,
    resume_id: Optional[str] = None,
    role: Optional[str] = None,
    confidence: Optional[str] = None,
    layout_score: Optional[float] = None,
    total_ms: Optional[float] = None,
    stage_breakdown: Optional[Dict[str, float]] = None,
    warning_count: Optional[int] = None,
    failure_reason: Optional[str] = None,
    level: int = logging.INFO,
    alert_class: Optional[str] = None,
    **extra
):
    """
    Type-safe helper to publish unified production events (Phase 2 & 3).
    Implements dynamic role-aware calibrations and spam-suppression filters.
    """
    structured_data = {
        "event_type": event_type,
        "analysis_id": analysis_id,
        "user_id": user_id,
        "route": route,
        "resume_id": resume_id,
        "role": role,
        "confidence": confidence,
        "layout_score": layout_score,
        "total_ms": total_ms,
        "stage_breakdown": stage_breakdown,
        "warning_count": warning_count,
        "failure_reason": failure_reason,
        "alert_class": alert_class,
        **extra
    }

    # Automatically set alert class for known system/exception failures
    if event_type in ["analysis_failed", "semantic_failed"] or failure_reason:
        structured_data["alert_class"] = "Critical"
        level = logging.ERROR

    # Dynamic SLA and corpus-driven warning triggers (Phase 2, 3, & 4)
    performance_alerts = []
    
    # 1. Critical Latency SLA (P99 limit)
    if total_ms and total_ms > 4500.0:
        performance_alerts.append({
            "class": "Critical",
            "reason": f"Latency SLA Breach: Pipeline duration ({total_ms:.1f}ms) exceeded P99 threshold (4500ms).",
            "level": logging.ERROR
        })

    # Resolve dynamic role-aware expectations
    thresholds = resolve_thresholds(role)
    
    # 2. Confidence Calibration Warning
    if confidence:
        conf_score = None
        if isinstance(confidence, (int, float)):
            conf_score = float(confidence)
        elif confidence.lower() == "low":
            conf_score = 20.0
        elif confidence.lower() == "medium":
            conf_score = 50.0
        elif confidence.lower() == "high":
            conf_score = 85.0
            
        if conf_score and conf_score < thresholds["confidence_warning"]:
            performance_alerts.append({
                "class": "Warning",
                "reason": f"Confidence Alert: Detected role '{role}' has confidence score ({conf_score:.1f}) below the dynamic Warning threshold ({thresholds['confidence_warning']}).",
                "level": logging.WARNING
            })
            
    # 3. Layout Quality Warning or Info
    if layout_score:
        if layout_score < thresholds["layout_warning"]:
            performance_alerts.append({
                "class": "Warning",
                "reason": f"Layout Quality Alert: Candidate structure score ({layout_score:.1f}) is under Warning threshold ({thresholds['layout_warning']}).",
                "level": logging.WARNING
            })
        elif layout_score < thresholds["layout_info"]:
            performance_alerts.append({
                "class": "Informational",
                "reason": f"Layout Quality Note: Mild structure weakness detected ({layout_score:.1f}) below P50 baseline ({thresholds['layout_info']}).",
                "level": logging.INFO
            })

    # Emit dynamic performance alerts if triggered
    if performance_alerts:
        for alert in performance_alerts:
            # Phase 5: Throttling / duplicate suppression
            fingerprint = f"{event_type}:{alert['class']}:{alert['reason']}"
            should_throttle, count = should_throttle_alert(fingerprint)
            
            if should_throttle:
                continue # Skip printing to prevent duplicate alert fatigue
                
            alert_data = structured_data.copy()
            alert_data["event_type"] = "performance_alert"
            alert_data["alert_class"] = alert["class"]
            alert_data["failure_reason"] = alert["reason"]
            if count > 0:
                alert_data["failure_reason"] += f" [Suppressed {count} duplicate triggers]"
                
            structured_logger.log(
                alert["level"],
                f"[{alert['class'].upper()} PERFORMANCE ALERT] {alert['reason']}",
                extra={"structured_data": alert_data}
            )

    # Throttling for main events if duplicated rapidly
    main_fingerprint = f"{event_type}:{message}"
    should_throttle, count = should_throttle_alert(main_fingerprint)
    if not should_throttle:
        if count > 0:
            message += f" [Suppressed {count} duplicate logs]"
        structured_logger.log(
            level,
            message,
            extra={"structured_data": structured_data}
        )
