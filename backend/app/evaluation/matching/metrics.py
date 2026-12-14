"""Ranking metrics for the matching evaluation.

All metrics take rows of (resume_id, job_id, grade, score).
"""

from collections import defaultdict
from itertools import combinations
from statistics import mean


def _by_job(rows):
    jobs = defaultdict(list)
    for resume_id, job_id, grade, score in rows:
        jobs[job_id].append((resume_id, grade, score))
    return jobs


def pairwise_accuracy(rows):
    """Within each job, the share of differently graded resume pairs that the
    scorer orders correctly (ties count as half). 0.5 is chance, 1.0 is perfect."""
    right = total = 0.0
    for items in _by_job(rows).values():
        for (_, g1, s1), (_, g2, s2) in combinations(items, 2):
            if g1 == g2:
                continue
            total += 1
            if s1 == s2:
                right += 0.5
            elif (s1 > s2) == (g1 > g2):
                right += 1
    return right / total if total else 0.0


def top1_accuracy(rows):
    """Share of jobs where the highest-scored resume is graded 3 (a strong fit).
    Ties for first place count only if every tied resume is graded 3."""
    hits = []
    for items in _by_job(rows).values():
        best = max(s for _, _, s in items)
        hits.append(all(g == 3 for _, g, s in items if s == best))
    return mean(hits)


def auc(rows, positive=lambda g: g >= 2, negative=lambda g: g == 0):
    """Probability that a random fit (grade >= 2) outscores a random unrelated
    pair (grade 0), pooled across jobs. Measures whether the score's scale means
    the same thing from one job to the next."""
    pos = [s for _, _, g, s in rows if positive(g)]
    neg = [s for _, _, g, s in rows if negative(g)]
    if not pos or not neg:
        return 0.0
    wins = sum((p > n) + 0.5 * (p == n) for p in pos for n in neg)
    return wins / (len(pos) * len(neg))


def mean_score_by_grade(rows):
    by = defaultdict(list)
    for _, _, g, s in rows:
        by[g].append(s)
    return {g: round(mean(v), 1) for g, v in sorted(by.items())}


def worst_inversions(rows, limit=8):
    """The most badly ordered pairs: a lower-graded resume scored above a higher-graded one."""
    out = []
    for job_id, items in _by_job(rows).items():
        for (r1, g1, s1), (r2, g2, s2) in combinations(items, 2):
            if g1 == g2:
                continue
            (hr, hg, hs), (lr, lg, ls) = ((r1, g1, s1), (r2, g2, s2)) if g1 > g2 else ((r2, g2, s2), (r1, g1, s1))
            if ls > hs:
                out.append((ls - hs, job_id, hr, hg, hs, lr, lg, ls))
    out.sort(reverse=True)
    return out[:limit]


def summarize(rows):
    return {
        "pairs": len(rows),
        "pairwise_accuracy": round(pairwise_accuracy(rows), 3),
        "top1_accuracy": round(top1_accuracy(rows), 3),
        "auc_fit_vs_unrelated": round(auc(rows), 3),
        "mean_score_by_grade": mean_score_by_grade(rows),
    }
