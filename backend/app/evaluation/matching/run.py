"""Score every (resume, job) pair and report how well each scorer ranks them.

    python -m app.evaluation.matching.run                     # default scorers
    python -m app.evaluation.matching.run --scorers pipeline,embedding --json out.json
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


SCORERS = {
    "pipeline": ("Heuristic pipeline final_score (shown to users when no LLM is configured)", _pipeline),
    "tfidf": ("Plain TF-IDF cosine (reference baseline)", _tfidf),
    "embedding": ("Sentence-embedding cosine, all-MiniLM-L6-v2 (optional; needs fastembed)", _embedding),
}


def evaluate(scorer_name, raw=False):
    """Score the full matrix. Resumes go through PDF extraction first, as an
    upload would, unless ``raw`` is set."""
    from app.evaluation.matching.as_pdf import extract_via_pdf

    fn = SCORERS[scorer_name][1]
    rows = []
    for resume_id, job_id, grade in all_pairs():
        text = RESUMES[resume_id][2]
        rows.append((resume_id, job_id, grade, fn(text if raw else extract_via_pdf(text), JOBS[job_id])))
    return rows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scorers", default="pipeline,tfidf")
    ap.add_argument("--json", help="write the full results here")
    ap.add_argument("--inversions", type=int, default=5)
    ap.add_argument("--raw", action="store_true", help="score resume text directly, skipping PDF extraction")
    args = ap.parse_args()
    logging.disable(logging.CRITICAL)

    report = {}
    for name in args.scorers.split(","):
        t0 = time.perf_counter()
        rows = evaluate(name, raw=args.raw)
        summary = summarize(rows)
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
