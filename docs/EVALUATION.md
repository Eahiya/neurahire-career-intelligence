# Matching evaluation

How well does NeuraHire rank resumes against a job? This set measures it, so
changes to scoring can be judged by numbers rather than by eye.

Code: `backend/app/evaluation/matching/`. CI gate: `backend/tests/test_matching_eval.py`.

```bash
cd backend
ENVIRONMENT=development DATABASE_URL=sqlite:///./eval.db python -m app.evaluation.matching.run
python -m app.evaluation.matching.run --scorers pipeline,tfidf,embedding --json results.json
python -m app.evaluation.matching.run --scorers llm   # needs an LLM key (e.g. GEMINI_API_KEY + LLM_PROVIDER=gemini)
```

The `llm` scorer calls the production LLM scorer directly, paced for free-tier
rate limits (about 45 minutes for 312 pairs), and caches replies in
`llm_scores.json` so an interrupted run resumes. Failed calls are left out and
counted as `pairs_skipped`, never replaced by heuristic scores.

## Method

- **12 job descriptions** (`jobs.py`), deliberately not all technical: backend,
  frontend, data analyst, data engineer, ML engineer, DevOps, product manager,
  UX designer, registered nurse, staff accountant, digital marketing, SOC analyst.
- **26 resumes** (`resumes.py`): for each role, one strong candidate and one
  partial candidate (junior, or switching in), plus a full-stack developer and a
  keyword-stuffer (a buzzword list with no work history).
- **Every resume × job pair is graded (312 pairs)** by a rubric fixed before
  any scorer was run (`labels.py`): 3 strong fit, 2 partial fit, 1 adjacent role
  whose skills largely transfer (for example backend ↔ DevOps), 0 unrelated.
- Resumes are rendered to PDF and read back with `extract_text_from_pdf`, the
  same path an upload takes, because the scorers depend on the section markers
  that parser adds.

Metrics (`metrics.py`):

| Metric | Question it answers |
|---|---|
| Pairwise accuracy | Within one job, how often is the better-fitting resume scored higher? (0.5 = chance) |
| Top-1 accuracy | For how many jobs is the highest-scored resume a strong fit? |
| AUC, fit vs unrelated | Across all jobs, does a fit outscore an unrelated pair? Tests whether "60" means the same thing for every job. |
| Mean score by grade | Is the 0–100 scale spread out, or are fits and misfits bunched together? |

## Results (December 2026)

| Scorer | Pairwise | Top-1 | AUC | Mean score by grade (0 / 1 / 2 / 3) | Time for 312 pairs |
|---|---|---|---|---|---|
| **Heuristic pipeline** (`final_score`, what users see when no LLM is configured) | 0.889 | 1.00 | 0.983 | 16 / 25 / 32 / 60 | 69 s |
| Plain TF-IDF cosine (reference) | 0.937 | 1.00 | 0.997 | 2 / 7 / 15 / 43 | 0.6 s |
| Sentence embeddings (all-MiniLM-L6-v2, local) | 0.926 | 1.00 | 0.999 | 21 / 37 / 58 / 70 | 7 s |

Bootstrap over resumes (1,000 resamples), difference in pairwise accuracy:

| Comparison | Difference | 95% interval |
|---|---|---|
| TF-IDF − pipeline | +0.051 | +0.023 to +0.083 |
| Embeddings − pipeline | +0.037 | −0.003 to +0.080 |
| Embeddings − TF-IDF | −0.013 | −0.051 to +0.021 |
| 50/50 TF-IDF + embeddings − TF-IDF | +0.008 | −0.019 to +0.032 |

Two other embedding models (bge-small-en-v1.5, bge-base-en-v1.5) and a
requirement-by-requirement matching variant scored in the same range
(0.91–0.95).

### The LLM scoring path (gemini-3.5-flash-lite, 4 of 12 jobs)

When an LLM key is configured, users see the model's scores, not the heuristic
pipeline's. Measured on the backend, data analyst, registered nurse and digital
marketing jobs (26 resumes each, 104 pairs; a free-tier key could not cover all
312 pairs in a day):

| Scorer (same 104 pairs) | Pairwise | Top-1 | AUC | Mean score by grade (0 / 1 / 2 / 3) | Unrelated pairs scored 60+ |
|---|---|---|---|---|---|
| **LLM** (`analyze_resume_with_llm`) | 0.905 | 1.00 | 0.952 | 44 / 63 / 62 / 92 | 7 of 83 |
| Heuristic pipeline | 0.944 | 1.00 | 0.977 | 17 / 29 / 32 / 60 | 0 of 83 |
| Plain TF-IDF cosine | 0.940 | 1.00 | 0.991 | 2 / 9 / 12 / 40 | 0 of 83 |

LLM − pipeline pairwise accuracy: −0.039 (95% interval −0.098 to +0.018,
bootstrap over resumes), so on this sample the model **ranks** about as well as
the pipeline. Its **scale** is the problem:

- Unrelated resumes average 44 and sometimes score in the 60s (a junior backend
  developer got 67 for the marketing job; ML engineers got 58–64 for the
  backend job, above a sysadmin whose skills transfer).
- Adjacent (grade 1) and partial (grade 2) fits average the same (63 vs 62), so
  the score doesn't separate "could move into this" from "partly qualified".
- A strong fit averages 92, so most of the range sits above 60.

A user reading "64" from the LLM and "64" from the pipeline is told different
things. So the numbers users see now always come from the heuristic pipeline:
`async_resume_scoring_pipeline` keeps the LLM's written analysis (suggestions,
skills, roles) and replaces its scores with the pipeline's (`SCORE_FIELDS` in
`resume_scoring.py`). The response says so in `score_source` and
`feedback_source`. Revisit this if the model's scores are ever calibrated.

## What this showed

1. **The pipeline puts the strong candidate first for every job,** but it orders
   the rest worse than plain TF-IDF. That's a statistically clear difference,
   and the rules layered on top of TF-IDF are what lose it.
2. **Embeddings did not beat TF-IDF on ranking.** They spread the scale better
   (unrelated pairs about 20, strong fits about 70) but cost a 90 MB model and a
   new runtime dependency. They were **not** adopted; the `embedding` scorer
   stays in the runner so the comparison can be repeated as the set grows.
3. **A keyword list outscores genuine junior candidates.** The keyword-stuffer
   scores 30–34 on technical jobs, above the sysadmin moving into DevOps (24),
   the ML graduate (26) and the IT-support analyst moving into security (29).
   The evidence check does flag it (role confidence 35, "Low"), but the ATS
   keyword component (30% of the score) still rewards the listed words.
   Suggested direction: scale the ATS keyword credit by role-evidence
   confidence. Not changed yet. There is one stuffer in the set, and the same
   "Low" flag also fires when the PDF parser misses a resume's headings, so the
   rule needs more examples before it is tuned.
4. **Partial fits sit close to unrelated pairs** (32 against 16 on average), so a
   junior candidate sees a discouraging number even for the right job.
5. **The tone component is constant** (33 for every resume in the set), so 10%
   of the score carries no information.
6. **Role detection from a job description is unreliable** ("Staff Accountant"
   → Business Intelligence Analyst, "Frontend Engineer (React)" → UI/UX
   Designer). Production normally detects the role from the resume instead, so
   this only matters when that fails.
7. **Speed:** each score took about 1 s, two-thirds of it recompiling the same
   regular expressions. Now cached, it takes about 0.25 s with identical
   scores for all 312 pairs.

## Limitations

- The set is small, synthetic, and graded by the same person who wrote it. It
  can show large differences and catch regressions. It can't certify that a
  score is right for a real hiring decision.
- Don't tune weights until the numbers go up: with 26 resumes that just fits the
  scorer to these examples. Add resumes (ideally real, anonymised ones with
  independent grades) before tuning.
- **The LLM path is measured on 4 of the 12 jobs only**, with one model
  (gemini-3.5-flash-lite) and one run; model replies vary between runs. Re-run
  with `--scorers llm` on all jobs (over two days on a free key) before
  drawing firmer conclusions.
