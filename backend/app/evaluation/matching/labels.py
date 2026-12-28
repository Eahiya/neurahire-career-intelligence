"""Relevance grades for every (resume, job) pair.

Rubric (decided before looking at any scorer's output):
  3  strong fit: the resume's own role, at the level the job asks for
  2  partial fit: the resume's own role, but junior or mid-switch
  1  adjacent: a related role whose skills largely transfer
  0  unrelated

A keyword list with no evidence of doing the work counts as adjacent (1) to
the technical jobs it names and unrelated (0) to the rest, so any genuine
partial fit (2) should outrank it.
"""

from app.evaluation.matching.jobs import JOBS
from app.evaluation.matching.resumes import RESUMES

ADJACENT = {
    frozenset(p) for p in [
        ("backend", "devops"),
        ("backend", "data_engineer"),
        ("data_analyst", "data_engineer"),
        ("data_analyst", "ml_engineer"),
        ("data_engineer", "ml_engineer"),
        ("frontend", "ux_designer"),
        ("devops", "security"),
        ("product_manager", "ux_designer"),
        ("product_manager", "marketing"),
    ]
}

TECH_JOBS = {"backend", "frontend", "data_analyst", "data_engineer", "ml_engineer", "devops", "security"}

# Resumes that span roles get explicit grades; anything not listed is 0.
OVERRIDES = {
    "fullstack": {"frontend": 2, "backend": 2, "devops": 1},
    "keyword_stuffer": {job: 1 for job in TECH_JOBS},
}


def grade(resume_id: str, job_id: str) -> int:
    if resume_id in OVERRIDES:
        return OVERRIDES[resume_id].get(job_id, 0)
    role, level, _ = RESUMES[resume_id]
    if role == job_id:
        return 3 if level == "strong" else 2
    if frozenset((role, job_id)) in ADJACENT:
        return 1
    return 0


def all_pairs():
    """Yield (resume_id, job_id, grade) for the full resume x job matrix."""
    for job_id in JOBS:
        for resume_id in RESUMES:
            yield resume_id, job_id, grade(resume_id, job_id)
