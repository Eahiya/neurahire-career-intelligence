"""Regression gate for resume-to-job ranking quality.

Scores 26 resumes against six varied jobs with the production heuristic
pipeline (through the same PDF extraction an upload uses) and fails if ranking
quality drops below today's level. See docs/EVALUATION.md for the method and
the full results; run `python -m app.evaluation.matching.run` for all 12 jobs.

Thresholds sit a little below the measured values (pairwise 0.938, AUC 0.983,
top-1 1.0) so harmless score changes pass and real regressions do not.
Raise them when scoring improves.
"""

import logging

import pytest

from app.evaluation.matching.jobs import JOBS
from app.evaluation.matching.labels import ADJACENT, all_pairs, grade
from app.evaluation.matching.metrics import auc, pairwise_accuracy, summarize, top1_accuracy
from app.evaluation.matching.resumes import RESUMES

CI_JOBS = {"backend", "frontend", "data_analyst", "nurse", "accountant", "security"}


# ── The dataset itself ─────────────────────────────────────────────────────

def test_every_job_has_a_strong_and_a_partial_candidate():
    for job_id in JOBS:
        grades = [grade(r, job_id) for r in RESUMES]
        assert grades.count(3) >= 1, job_id
        assert grades.count(2) >= 1, job_id


def test_rubric_grades_own_role_by_level():
    for resume_id, (role, level, _) in RESUMES.items():
        if role in JOBS:
            assert grade(resume_id, role) == (3 if level == "strong" else 2)


def test_adjacency_only_names_real_jobs():
    for pair in ADJACENT:
        assert pair <= set(JOBS)


# ── The metrics ────────────────────────────────────────────────────────────

def test_metrics_on_a_perfect_and_a_reversed_ranking():
    perfect = [("a", "j", 3, 90.0), ("b", "j", 2, 60.0), ("c", "j", 0, 10.0)]
    reversed_ = [(r, j, g, 100 - s) for r, j, g, s in perfect]
    assert pairwise_accuracy(perfect) == 1.0
    assert pairwise_accuracy(reversed_) == 0.0
    assert top1_accuracy(perfect) == 1.0
    assert auc(perfect) == 1.0 and auc(reversed_) == 0.0


def test_ties_count_as_half():
    tied = [("a", "j", 3, 50.0), ("b", "j", 0, 50.0)]
    assert pairwise_accuracy(tied) == 0.5
    assert top1_accuracy(tied) == 0.0  # a tie for first with an unrelated resume is not a hit


# ── The production scorer ──────────────────────────────────────────────────

@pytest.fixture(scope="module")
def pipeline_rows():
    from app.evaluation.matching.as_pdf import extract_via_pdf
    from app.services.resume_scoring import resume_scoring_pipeline

    logging.disable(logging.CRITICAL)
    try:
        return [
            (r, j, g, float(resume_scoring_pipeline(extract_via_pdf(RESUMES[r][2]), JOBS[j])["final_score"]))
            for r, j, g in all_pairs()
            if j in CI_JOBS
        ]
    finally:
        logging.disable(logging.NOTSET)


def test_pipeline_ranking_quality_does_not_regress(pipeline_rows):
    s = summarize(pipeline_rows)
    assert s["pairwise_accuracy"] >= 0.92, s
    assert s["auc_fit_vs_unrelated"] >= 0.97, s
    assert s["top1_accuracy"] == 1.0, s


def test_pipeline_scores_strong_fits_well_above_unrelated(pipeline_rows):
    means = summarize(pipeline_rows)["mean_score_by_grade"]
    assert means[3] - means[0] >= 30, means
