# backend/app/experimental/candidate_profile_builder.py
import re
from datetime import datetime
from typing import List, Dict, Optional
from pydantic import BaseModel

class CandidateProfilePrototype(BaseModel):
    """
    Experimental model for a unified Career Intelligence Profile.
    This is NOT a database model yet.
    """
    skills: List[str] = []
    career_level: str = "Entry" # Entry, Mid, Senior, Lead
    experience_years: float = 0.0
    predicted_roles: List[str] = []
    strengths: List[str] = []
    gaps: List[str] = []
    growth_score: float = 0.0 # Velocity of skill acquisition
    
    class Config:
        arbitrary_types_allowed = True

def _estimate_years_from_duration(duration_str: str) -> float:
    """
    Heuristic to extract year count from strings like '2019-2021' or '2 years'.
    """
    if not duration_str:
        return 0.0
        
    normalized = duration_str.lower().strip()
    current_year = datetime.now().year

    # Pattern 1: Explicit duration count, e.g. "3 years" or "6 months"
    match_years = re.search(r"(\d+)\s*year", normalized)
    match_months = re.search(r"(\d+)\s*month", normalized)
    if match_years or match_months:
        yrs = float(match_years.group(1)) if match_years else 0.0
        mths = float(match_months.group(1)) if match_months else 0.0
        return round(yrs + (mths / 12.0), 2)

    # Pattern 2: Range like "2018 - 2022" or "2018 - Present"
    years = re.findall(r"\b(19\d{2}|20\d{2})\b", normalized)
    if years:
        start_year = int(years[0])
        end_year = current_year
        if "present" not in normalized and "current" not in normalized and len(years) > 1:
            end_year = int(years[1])
        
        # Handle malformed ranges where start_year > end_year
        if start_year > end_year:
            start_year, end_year = end_year, start_year
            
        return float(max(0, end_year - start_year))
        
    return 0.0

def build_profile_from_extraction(extraction_data: Dict) -> CandidateProfilePrototype:
    """
    Map raw LLM extraction into a rich Intelligence Profile with seniority detection.
    Supports overlapping dates merging and concurrent roles deduplication.
    """
    skills = extraction_data.get("skills", [])
    roles = extraction_data.get("role_predictions", [])
    experience = extraction_data.get("experience", [])
    
    # 1. Parse and extract all chronological intervals
    intervals = []
    current_year = datetime.now().year
    current_month = datetime.now().month

    month_map = {
        "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
        "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
        "january": 1, "february": 2, "march": 3, "april": 4, "june": 6,
        "july": 7, "august": 8, "september": 9, "october": 10, "november": 11, "december": 12
    }

    for exp in experience:
        duration_str = exp.get("duration", "")
        if not duration_str:
            continue
        
        normalized = duration_str.lower().strip()

        # Check explicit duration count first, e.g. "3 years"
        match_years = re.search(r"(\d+)\s*year", normalized)
        match_months = re.search(r"(\d+)\s*month", normalized)
        if match_years or match_months:
            yrs = float(match_years.group(1)) if match_years else 0.0
            mths = float(match_months.group(1)) if match_months else 0.0
            total_yrs = yrs + (mths / 12.0)
            end_year = current_year
            start_year = end_year - int(round(total_yrs))
            intervals.append((start_year, end_year))
            continue

        # Parse ranges: e.g. "2018 - 2022" or "2018 - Present"
        year_matches = list(re.finditer(r"\b(19\d{2}|20\d{2})\b", normalized))
        
        if not year_matches:
            continue

        start_year = int(year_matches[0].group(1))

        if len(year_matches) >= 2:
            end_year = int(year_matches[1].group(1))
        elif "present" in normalized or "current" in normalized:
            end_year = current_year
        else:
            end_year = start_year
        
        if start_year > end_year:
            start_year, end_year = end_year, start_year

        intervals.append((start_year, end_year))
        
    # 2. Merge overlapping intervals to avoid double-counting concurrent roles
    total_years = 0.0
    if intervals:
        sorted_intervals = sorted(intervals, key=lambda x: x[0])
        merged = []
        current_start, current_end = sorted_intervals[0]
        
        for start, end in sorted_intervals[1:]:
            if start <= current_end:
                current_end = max(current_end, end)
            else:
                merged.append((current_start, current_end))
                current_start, current_end = start, end
        merged.append((current_start, current_end))
        
        total_years = sum(end - start for start, end in merged)
    
    # Calculate seniority levels based on merged years
    senior_roles_count = sum(1 for exp in experience if any(word in exp.get("role", "").lower() for word in ["senior", "lead", "manager", "principal"]))

    if total_years > 8 or senior_roles_count > 1:
        level = "Lead"
    elif total_years > 5:
        level = "Senior"
    elif total_years > 2:
        level = "Mid"
    else:
        level = "Entry"
        
    return CandidateProfilePrototype(
        skills=skills,
        career_level=level,
        experience_years=round(total_years, 1),
        predicted_roles=roles,
        strengths=skills[:3] if skills else [],
        gaps=[], 
        growth_score=float((total_years * 5) + (senior_roles_count * 10))
    )
