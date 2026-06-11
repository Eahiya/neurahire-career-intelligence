# =========================================
# backend/app/services/resume_parser.py
# Advanced Section & Layout-Aware PDF Text Extractor (v4.0)
# =========================================

import re
import os
from functools import lru_cache
import fitz  # PyMuPDF
from PyPDF2 import PdfReader
from typing import List, Dict, Any, Tuple
from app.services.logger_service import log_event


def _cluster_and_sort_blocks(blocks) -> Tuple[List[Any], bool]:
    """
    Layout-aware block clustering and sorting.
    Identifies multi-column text splits and sorts them left-column-first, then right-column.
    """
    if not blocks:
        return [], False

    # Filter out blocks that don't have text
    text_blocks = [b for b in blocks if isinstance(b[4], str) and b[4].strip()]
    if not text_blocks:
        return [], False

    min_x = min(b[0] for b in text_blocks)
    max_x = max(b[2] for b in text_blocks)
    
    if max_x - min_x < 200:
        # Too narrow to have columns, sort top-to-bottom
        return sorted(text_blocks, key=lambda b: (b[1], b[0])), False
        
    # Standard projection split detection: test potential column boundaries
    best_x = None
    min_crossing = len(text_blocks)
    max_balance = 0
    
    # Check x positions in step of 10 from min_x + 60 to max_x - 60
    for test_x in range(int(min_x) + 60, int(max_x) - 60, 10):
        left = []
        right = []
        crossing = []
        
        for b in text_blocks:
            x0, y0, x1, y1 = b[0], b[1], b[2], b[3]
            # If block entirely to the left or right of the split line
            if x1 <= test_x:
                left.append(b)
            elif x0 >= test_x:
                right.append(b)
            else:
                crossing.append(b)
                
        # We want to minimize the number of crossing blocks
        # And ensure we have a reasonable balance of blocks on left and right (at least 2 on each side)
        if len(left) >= 2 and len(right) >= 2:
            if len(crossing) < min_crossing:
                min_crossing = len(crossing)
                best_x = test_x
                max_balance = min(len(left), len(right))
            elif len(crossing) == min_crossing:
                # Tie-breaker: choose the split that balances left/right better
                balance = min(len(left), len(right))
                if balance > max_balance:
                    best_x = test_x
                    max_balance = balance

    # If we found a clear two-column split (e.g. crossing count <= 2 or <= 15% of blocks)
    is_two_column = best_x is not None and (min_crossing <= 2 or min_crossing / len(text_blocks) <= 0.15)
    
    if is_two_column:
        left_blocks = []
        right_blocks = []
        for b in text_blocks:
            x0, y0, x1, y1 = b[0], b[1], b[2], b[3]
            if x1 <= best_x:
                left_blocks.append(b)
            elif x0 >= best_x:
                right_blocks.append(b)
            else:
                # Crossing block: assign to whichever side it resides on more
                midpoint = (x0 + x1) / 2
                if midpoint <= best_x:
                    left_blocks.append(b)
                else:
                    right_blocks.append(b)
                    
        # Sort each column independently from top to bottom
        sorted_left = sorted(left_blocks, key=lambda b: (b[1], b[0]))
        sorted_right = sorted(right_blocks, key=lambda b: (b[1], b[0]))
        
        # Rebuild blocks with column annotations in the text
        annotated_left = [
            (b[0], b[1], b[2], b[3], b[4] + " <!-- col: left -->", b[5], b[6])
            for b in sorted_left
        ]
        annotated_right = [
            (b[0], b[1], b[2], b[3], b[4] + " <!-- col: right -->", b[5], b[6])
            for b in sorted_right
        ]
        
        # Concatenate columns
        return annotated_left + annotated_right, True
    else:
        # Default single column sorting
        return sorted(text_blocks, key=lambda b: (b[1], b[0])), False


def _extract_and_format_sections(blocks) -> str:
    """
    Analyzes sorted blocks, groups text into structural sections,
    and returns a normalized string annotated with explicit section markers.
    """
    # Detectable sections (standalone headers)
    section_patterns = {
        "SUMMARY": re.compile(r"^\s*(summary|profile|about me|objective|professional summary|career objective)\s*$", re.IGNORECASE),
        "SKILLS": re.compile(r"^\s*(skills|technical skills|key skills|core competencies|expertise|technologies|proficiencies)\s*$", re.IGNORECASE),
        "EXPERIENCE": re.compile(r"^\s*(experience|employment|work history|professional experience|professional background|career history|work experience)\s*$", re.IGNORECASE),
        "PROJECTS": re.compile(r"^\s*(projects|academic projects|key projects|personal projects|professional projects)\s*$", re.IGNORECASE),
        "EDUCATION": re.compile(r"^\s*(education|academic background|academic qualifications|studies|credentials)\s*$", re.IGNORECASE),
        "CERTIFICATIONS": re.compile(r"^\s*(certifications|licenses|courses|awards|accomplishments)\s*$", re.IGNORECASE)
    }
    
    sections = {
        "SUMMARY": [],
        "SKILLS": [],
        "EXPERIENCE": [],
        "PROJECTS": [],
        "EDUCATION": [],
        "CERTIFICATIONS": [],
        "GENERAL": []
    }
    
    current_section = "GENERAL"
    
    for b in blocks:
        text = b[4]
        if not isinstance(text, str):
            continue
            
        clean_text = text.strip()
        if not clean_text:
            continue
            
        # Check if this block looks like a section header
        lines = clean_text.splitlines()
        first_line = lines[0].strip() if lines else ""
        
        is_header = False
        matched_section = None
        
        # Headers are usually short
        if len(first_line) < 35 and len(first_line.split()) <= 4:
            for sec_name, pattern in section_patterns.items():
                if pattern.match(first_line):
                    is_header = True
                    matched_section = sec_name
                    break
                    
        if is_header and matched_section:
            current_section = matched_section
            rest_of_text = "\n".join(lines[1:]).strip()
            if rest_of_text:
                sections[current_section].append(rest_of_text)
        else:
            sections[current_section].append(clean_text)
            
    # Format sections with clear boundary markers
    formatted_chunks = []
    for sec_name, chunks in sections.items():
        if chunks:
            seen = set()
            unique_chunks = []
            for chunk in chunks:
                if chunk not in seen:
                    seen.add(chunk)
                    unique_chunks.append(chunk)
                    
            body = "\n".join(unique_chunks)
            if body.strip():
                formatted_chunks.append(f"=== SECTION: {sec_name} ===\n{body}")
                
    return "\n\n".join(formatted_chunks).strip()


@lru_cache(maxsize=16)
def calculate_resume_structure_score(raw_text: str) -> Dict[str, Any]:
    """
    Phase 4 Layout Intelligence Scorer.
    Measures: section count, timeline quality, layout confidence, and column confidence.
    """
    if not raw_text or len(raw_text.strip()) < 15:
        return {
            "overall_structure_score": 0.0,
            "metrics": {
                "section_count": 0.0,
                "timeline_quality": 0.0,
                "layout_confidence": 0.0,
                "column_confidence": 0.0
            },
            "detected_sections": [],
            "warnings": ["Resume layout quality is low. Results may be affected."]
        }

    # 1. Section Count
    expected = ["SUMMARY", "SKILLS", "EXPERIENCE", "PROJECTS", "EDUCATION", "CERTIFICATIONS"]
    detected_sections = []
    for sec in expected:
        if f"=== SECTION: {sec} ===" in raw_text:
            detected_sections.append(sec)
            
    section_count = len(detected_sections)
    section_score = section_count / len(expected)
    
    # 2. Timeline Quality
    timeline_score = 0.2
    # Check if there are valid chronological ranges inside the EXPERIENCE section
    match = re.search(r"=== SECTION: EXPERIENCE ===\n(.*?)(?=\n=== SECTION:|$)", raw_text, re.DOTALL)
    if match:
        exp_body = match.group(1).strip()
        year_ranges = re.findall(r"\b(19\d{2}|20\d{2})\b", exp_body)
        if len(year_ranges) >= 2 or (len(year_ranges) == 1 and "present" in exp_body.lower()):
            timeline_score = 1.0
        elif len(year_ranges) == 1:
            timeline_score = 0.6
            
    # 3. Layout Confidence
    layout_confidence = 1.0
    word_count = len(raw_text.split())
    if word_count < 50:
        layout_confidence = 0.4
    elif word_count < 150:
        layout_confidence = 0.75
    elif "IMAGE_BASED_RESUME_WARNING" in raw_text:
        layout_confidence = 0.2
        
    # 4. Column Confidence
    column_confidence = 1.0
    if "<!-- columns: 2 -->" in raw_text:
        column_confidence = 0.95
    elif "<!-- columns: 1 -->" in raw_text:
        column_confidence = 1.0
        
    overall_score = round(
        (0.3 * section_score + 0.3 * timeline_score + 0.2 * layout_confidence + 0.2 * column_confidence) * 100,
        2
    )
    
    warnings = []
    if overall_score < 65.0:
        warnings.append("Resume layout quality is low. Results may be affected.")
        
    return {
        "overall_structure_score": overall_score,
        "metrics": {
            "section_count": section_count,
            "timeline_quality": timeline_score,
            "layout_confidence": layout_confidence,
            "column_confidence": column_confidence
        },
        "detected_sections": detected_sections,
        "warnings": warnings
    }


def _clean_extracted_text(text: str) -> str:
    """Normalize and deduplicate extracted PDF text."""
    if not text:
        return ""

    lines = [line.strip() for line in text.splitlines() if line.strip()]
    seen = set()
    unique_lines = []

    for line in lines:
        if line not in seen:
            seen.add(line)
            unique_lines.append(line)

    cleaned = "\n".join(unique_lines)
    return cleaned.strip()


def extract_text_from_pdf(path: str) -> str:
    """
    Extract text from PDF using PyMuPDF with PyPDF2 fallback.
    Designed for modern resumes (multi-column, mixed layouts).
    """
    from .performance_monitor import monitor_stage

    # === 1️⃣ Primary: PyMuPDF ===
    try:
        with monitor_stage("pdf_extract_ms"):
            doc = fitz.open(path)
            all_blocks = []
            for page in doc:
                blocks = page.get_text("blocks")
                all_blocks.append(blocks)

        with monitor_stage("parsing_ms"):
            text_chunks = []
            has_two_columns_global = False
            for blocks in all_blocks:
                # Cluster and sort blocks based on multi-column split logic
                sorted_blocks, is_two_col = _cluster_and_sort_blocks(blocks)
                if is_two_col:
                    has_two_columns_global = True
                
                # Format page chunks by section boundaries
                page_text = _extract_and_format_sections(sorted_blocks)
                text_chunks.append(page_text)

            text = "\n\n".join(text_chunks).strip()

            if len(text) < 15:
                log_event(
                    event_type="layout_warning",
                    message="Image-based resume or thin text extracted from PDF.",
                    resume_id=os.path.basename(path),
                    warning_count=1
                )
                return "IMAGE_BASED_RESUME_WARNING"
                
            if len(text.split()) > 3500:
                log_event(
                    event_type="security_warning",
                    message="Massive text dump detected. Potential hidden text exploit.",
                    resume_id=os.path.basename(path),
                    warning_count=1
                )
                # Cap the text to prevent token exhaustion and highlight exploit
                text = text[:15000] + "\n\n[SYSTEM WARNING: PARSER EXPLOIT DETECTED. TEXT CAPPED.]"

            # Append column meta comments
            col_meta = "<!-- columns: 2 -->" if has_two_columns_global else "<!-- columns: 1 -->"
            parser_confidence = 0.95 if not has_two_columns_global else 0.85
            text = f"{text}\n\n{col_meta}\n<!-- parser_confidence: {parser_confidence} -->"

            return text

    except Exception as e:
        log_event(
            event_type="layout_warning",
            message=f"PyMuPDF extractor failed for PDF. Error: {str(e)}",
            resume_id=os.path.basename(path),
            failure_reason=str(e),
            level=30
        )

    # === 2️⃣ Fallback: PyPDF2 ===
    try:
        reader = PdfReader(path)
        pages_text = []

        for page in reader.pages:
            page_text = page.extract_text() or ""
            pages_text.append(page_text)

        text = _clean_extracted_text(" ".join(pages_text))

        if len(text.strip()) < 15:
            log_event(
                event_type="layout_warning",
                message="Image-based resume or thin text extracted from PDF.",
                resume_id=os.path.basename(path),
                warning_count=1
            )
            return "IMAGE_BASED_RESUME_WARNING"

        if len(text) > 100:
            text = f"{text}\n\n<!-- columns: 1 -->\n<!-- parser_confidence: 0.70 -->"
            return text

    except Exception as e:
        log_event(
            event_type="layout_warning",
            message=f"PyPDF2 fallback failed for PDF. Error: {str(e)}",
            resume_id=os.path.basename(path),
            failure_reason=str(e),
            level=30
        )

    # === 3️⃣ Final fallback ===
    log_event(
        event_type="layout_warning",
        message="All PDF extraction methods failed. Fallback to warning.",
        resume_id=os.path.basename(path),
        warning_count=1
    )
    return "IMAGE_BASED_RESUME_WARNING"
