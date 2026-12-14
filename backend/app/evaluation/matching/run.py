"""Score every (resume, job) pair and report how well each scorer ranks them.

    python -m app.evaluation.matching.run                     # default scorers
    python -m app.evaluation.matching.run --scorers pipeline,embedding --json out.json
    python -m app.evaluation.matching.run --scorers llm      # needs an LLM key; ~45 min at 8 requests/minute
"""

import argparse
import json
import logging
import time

from app.evaluation.matching.jobs import JOBS
from app.evaluation.matching.labels import all_pairs
from app.evaluation.matching.metrics import summarize, worst_inversions
from app.evaluation.matching.resumes import RESUMES


def _pipeline(resume, job):
    from app.services.resume_scoring import resume_scoring_pipeline
    return float(resume_scoring_pipeline(resume, job)["final_score"])


def _tfidf(resume, job):
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    m = TfidfVectorizer(stop_words="english").fit_transform([resume, job])
    return float(cosine_similarity(m[0], m[1])[0, 0]) * 100


_EMBEDDER = None


def _embedding(resume, job):
    """Cosine similarity of all-MiniLM-L6-v2 sentence embeddings. Optional: needs
    `pip install fastembed` and network access to huggingface.co for the first run."""
    global _EMBEDDER
    import re

    import numpy as np
    if _EMBEDDER is None:
        try:
            from fastembed import TextEmbedding
        except ImportError as e:
            raise SystemExit("The embedding scorer needs `pip install fastembed`.") from e
        _EMBEDDER = TextEmbedding("sentence-transformers/all-MiniLM-L6-v2")
    resume = re.sub(r"=== SECTION: \w+ ===", "", resume)
    a, b = (np.asarray(v) for v in _EMBEDDER.embed([resume, job]))
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b))) * 100


_LLM_CACHE = None


def _llm(resume, job, *, rpm=8, cache_path="llm_scores.json"):
    """The production LLM scorer (`analyze_resume_with_llm`), called directly so a
    failure is recorded as missing instead of silently becoming a heuristic score.
    Needs a working LLM key. Replies are cached in ``cache_path`` so an interrupted
    run resumes; delete it to measure again. Requests are paced to ``rpm``."""
    import asyncio
    import hashlib
    import os

    from app.services.llm_scoring_engine import analyze_resume_with_llm

    global _LLM_CACHE
    if _LLM_CACHE is None:
        _LLM_CACHE = json.load(open(cache_path)) if os.path.exists(cache_path) else {}
        _LLM_CACHE = {k: v for k, v in _LLM_CACHE.items() if v is not None}
    key = hashlib.sha256(f"{resume}\x00{job}".encode()).hexdigest()
    if key in _LLM_CACHE:
        return _LLM_CACHE[key]
    score = None
    for attempt in range(4):
        time.sleep(60 / rpm)
        try:
            score = float(asyncio.run(analyze_resume_with_llm(resume, job))["final_score"])
            break
        except Exception as e:  # rate limits and bad JSON: back off and retry
            print(f"  llm call failed (attempt {attempt + 1}): {str(e)[:120]}")
            time.sleep(15 * (attempt + 1))
    if score is not None:  # a failure is not cached, so a resumed run retries it
        _LLM_CACHE[key] = score
        with open(cache_path, "w") as f:
            json.dump(_LLM_CACHE, f)
    return score


SCORERS = {
    "pipeline": ("Heuristic pipeline final_score (shown to users when no LLM is configured)", _pipeline),
    "tfidf": ("Plain TF-IDF cosine (reference baseline)", _tfidf),
    "embedding": ("Sentence-embedding cosine, all-MiniLM-L6-v2 (optional; needs fastembed)", _embedding),
    "llm": ("Production LLM scorer final_score (needs a working LLM key; slow, paced)", _llm),
}


def evaluate(scorer_name, raw=False, jobs=None):
    """Score the full matrix. Resumes go through PDF extraction first, as an
    upload would, unless ``raw`` is set."""
    from app.evaluation.matching.as_pdf import extract_via_pdf

    fn = SCORERS[scorer_name][1]
    rows = []
    pairs = [p for p in all_pairs() if jobs is None or p[1] in jobs]
    for i, (resume_id, job_id, grade) in enumerate(pairs, 1):
        text = RESUMES[resume_id][2]
        score = fn(text if raw else extract_via_pdf(text), JOBS[job_id])
        if score is None:  # the scorer could not answer; leave the pair out
            print(f"  skipped {resume_id} x {job_id}")
            continue
        rows.append((resume_id, job_id, grade, score))
        if scorer_name == "llm" and i % 25 == 0:
            print(f"  {i}/{len(pairs)}")
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scorers", default="pipeline,tfidf")
    ap.add_argument("--json", help="write the full results here")
    ap.add_argument("--inversions", type=int, default=5)
    ap.add_argument("--raw", action="store_true", help="score resume text directly, skipping PDF extraction")
    ap.add_argument("--jobs", help="comma-separated job ids to limit the run to (every resume is still scored against each)")
    args = ap.parse_args()
    jobs = set(args.jobs.split(",")) if args.jobs else None
    if jobs and not jobs <= set(JOBS):
        ap.error(f"unknown job ids: {sorted(jobs - set(JOBS))}; known: {sorted(JOBS)}")
    logging.disable(logging.CRITICAL)

    report = {}
    for name in args.scorers.split(","):
        t0 = time.perf_counter()
        rows = evaluate(name, raw=args.raw, jobs=jobs)
        summary = summarize(rows)
        summary["pairs_skipped"] = sum(1 for p in all_pairs() if jobs is None or p[1] in jobs) - len(rows)
        summary["seconds"] = round(time.perf_counter() - t0, 1)
        report[name] = {"summary": summary, "rows": rows}
        print(f"\n{name}: {SCORERS[name][0]}")
        for k, v in summary.items():
            print(f"  {k:22} {v}")
        for gap, job, hr, hg, hs, lr, lg, ls in worst_inversions(rows, args.inversions):
            print(f"  ✗ {job}: {lr} (grade {lg}) {ls:.0f} > {hr} (grade {hg}) {hs:.0f}")
    if args.json:
        with open(args.json, "w") as f:
            json.dump(report, f, indent=1)


if __name__ == "__main__":
    main()
