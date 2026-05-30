# backend/app/services/career_feedback_service.py
from sqlalchemy.orm import Session
from app.db.models import OpportunityTracker
from collections import Counter

def generate_feedback_intelligence(user_id: int, db: Session) -> dict:
    """
    Analyzes tracked opportunities to extract outcomes, conversion funnels,
    skills bottleneck patterns, and concrete learning insights.
    """
    tracked = db.query(OpportunityTracker).filter(
        OpportunityTracker.user_id == user_id
    ).all()

    # 1. Base statistics
    total = len(tracked)
    status_counts = {
        "Saved": 0,
        "Applied": 0,
        "Interview": 0,
        "Rejected": 0,
        "Offer": 0,
        "Archived": 0
    }
    
    missing_skills_all = []
    missing_skills_rejected = []
    role_types = []
    role_success = {} # {role_category: {"success": 0, "total": 0}}

    for item in tracked:
        status_counts[item.status] = status_counts.get(item.status, 0) + 1
        
        # Track skills
        skills = item.missing_skills or []
        missing_skills_all.extend(skills)
        if item.status in ("Rejected", "Archived"):
            missing_skills_rejected.extend(skills)
            
        # Parse simplified role category
        title = (item.title or "").lower()
        category = "Other"
        if "backend" in title or "software" in title or "engineer" in title:
            category = "Backend Engineering"
        elif "analyst" in title or "analytics" in title:
            category = "Data Analytics"
        elif "ai" in title or "machine learning" in title or "ml" in title or "science" in title:
            category = "AI / Data Science"
        elif "frontend" in title or "web" in title:
            category = "Frontend Development"
            
        if category not in role_success:
            role_success[category] = {"success": 0, "total": 0}
        
        role_success[category]["total"] += 1
        if item.status in ("Interview", "Offer"):
            role_success[category]["success"] += 1

    # Calculate rates
    non_saved_count = total - status_counts["Saved"]
    interview_count = status_counts["Interview"] + status_counts["Offer"]
    
    interview_rate = round((interview_count / non_saved_count) * 100) if non_saved_count > 0 else 0
    offer_rate = round((status_counts["Offer"] / non_saved_count) * 100) if non_saved_count > 0 else 0

    # 2. Pattern Recognition Heuristics
    patterns = []
    
    # Pattern A: Recurring skills bottlenecks
    rejected_skills_counts = Counter(missing_skills_rejected)
    all_skills_counts = Counter(missing_skills_all)
    
    bottlenecks = [skill for skill, count in rejected_skills_counts.items() if count >= 2]
    if bottlenecks:
        skills_str = ", ".join(bottlenecks[:2])
        patterns.append({
            "type": "warning",
            "title": f"Recurring Skills Bottleneck: {skills_str}",
            "description": f"Target missing gaps in {skills_str} are causing repeated rejections across applied pipelines."
        })
    elif all_skills_counts:
        top_missing = [skill for skill, count in all_skills_counts.most_common(2)]
        patterns.append({
            "type": "info",
            "title": f"Frequent Target Gap: {', '.join(top_missing)}",
            "description": f"Building competency in {', '.join(top_missing)} will open broader role matches."
        })

    # Pattern B: Interview conversion trend
    if interview_rate >= 40:
        patterns.append({
            "type": "success",
            "title": "Interview Conversion Accelerating",
            "description": "Your core profile matches are producing high interview yield. Resume alignment is exceptionally strong."
        })
    elif non_saved_count >= 3 and interview_rate == 0:
        patterns.append({
            "type": "warning",
            "title": "Application Yield Bottleneck",
            "description": "High submission count with low callback rates suggests target roles are mismatching current resume strengths."
        })

    # Pattern C: Role performance dynamics
    best_cat = None
    best_rate = -1
    worst_cat = None
    worst_rate = 999
    
    for cat, stats in role_success.items():
        if stats["total"] >= 2:
            rate = (stats["success"] / stats["total"]) * 100
            if rate > best_rate:
                best_rate = rate
                best_cat = cat
            if rate < worst_rate:
                worst_rate = rate
                worst_cat = cat

    if best_cat and best_rate > 50:
        patterns.append({
            "type": "success",
            "title": f"{best_cat} Dominance Detected",
            "description": f"{best_cat} pathways are outperforming other targets with a {round(best_rate)}% positive conversion rate."
        })
    if worst_cat and worst_rate == 0 and role_success[worst_cat]["total"] >= 2:
        patterns.append({
            "type": "warning",
            "title": f"{worst_cat} Resistance Detected",
            "description": f"Repeated low yields in {worst_cat} suggest structural skill deficiencies for these specific titles."
        })

    # Fallbacks if no data
    if total == 0:
        patterns.append({
            "type": "info",
            "title": "Awaiting Application Signals",
            "description": "Save and track opportunities to enable dynamic pipeline feedback and learning loops."
        })

    # 3. Learning Insights (Strengths, Weaknesses, Recommendations)
    strengths = []
    weaknesses = []
    recommendations = []

    # Heuristic hydration based on data
    if total == 0:
        strengths.append("Broad match capabilities for software pathways")
        weaknesses.append("Lack of empirical feedback signals to map bottlenecks")
        recommendations.append("Track at least 2 active job applications to generate custom learning roadmaps")
    else:
        # Strengths
        high_matches = [item.title for item in tracked if item.match_score >= 85]
        if high_matches:
            strengths.append(f"Highly compatible with core {high_matches[0]} parameters")
        if status_counts["Offer"] > 0:
            strengths.append("High closing capability in late-stage interview interactions")
        elif status_counts["Interview"] > 0:
            strengths.append("Viable resume structure producing positive hiring manager callbacks")
        else:
            strengths.append("Determined alignment with trending technical opportunities")

        # Weaknesses
        if bottlenecks:
            weaknesses.append(f"Critical competency gaps in {', '.join(bottlenecks[:3])}")
        elif missing_skills_all:
            most_common_skills = [s for s, c in all_skills_counts.most_common(2)]
            weaknesses.append(f"Friction point gaps in {', '.join(most_common_skills)}")
        else:
            weaknesses.append("Pending active role gap signals")

        if status_counts["Rejected"] >= 2:
            weaknesses.append("Application filtering bottleneck at initial resume screening phases")

        # Recommendations
        if bottlenecks:
            for skill in bottlenecks[:2]:
                recommendations.append(f"Engage in immediate structured learning or build a sandbox project featuring {skill}")
        elif missing_skills_all:
            for skill in [s for s, c in all_skills_counts.most_common(2)]:
                recommendations.append(f"Bridge technical gap by completing micro-missions covering {skill}")
        
        if interview_rate < 20 and non_saved_count >= 2:
            recommendations.append("Refactor core resume bullet points using Resume Studio to align directly with target skills")
        else:
            recommendations.append("Continue tracking pipeline stages to refine predictive learning coordinates")

    return {
        "status": "success",
        "metrics": {
            "total_tracked": total,
            "saved_count": status_counts["Saved"],
            "applied_count": status_counts["Applied"],
            "interview_count": status_counts["Interview"],
            "rejected_count": status_counts["Rejected"],
            "offer_count": status_counts["Offer"],
            "archived_count": status_counts["Archived"],
            "interview_conversion_rate": interview_rate,
            "offer_success_rate": offer_rate
        },
        "patterns": patterns,
        "insights": {
            "strengths": strengths,
            "weaknesses": weaknesses,
            "recommendations": recommendations
        }
    }
