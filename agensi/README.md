# NeuraHire on Agensi

`neurahire-resume-review/` is NeuraHire's resume scorer packaged as an agent
skill (SKILL.md format) for the [Agensi](https://www.agensi.io) marketplace.
An agent such as Claude Code runs the bundled scorer on the user's machine,
then writes a review from the scores. No account, API key or network access is
needed.

The scorer, `scripts/score_resume.py`, is a standard-library copy of the app's
heuristic pipeline: the ATS-style score (`ats_score.py`), readability and tone
(`resume_scoring.py`), and skill matching (`similarity.py`, `suggestor.py`).
`backend/tests/test_agensi_skill.py` checks it gives the same results as the
backend, so a change to the backend scoring fails CI until the skill is updated too.

## Build the zip

```bash
python agensi/build.py
```

This regenerates `scripts/skills.json` from the backend's skill dictionary and
writes `agensi/dist/neurahire-resume-review.zip` (gitignored). The zip holds
one folder named after the skill, with SKILL.md at that folder's root, which is
the layout Agensi's creator checklist asks for. `python agensi/build.py --check`
only checks that skills.json is current.

Try it before uploading:

```bash
python agensi/neurahire-resume-review/scripts/score_resume.py --resume my_resume.txt --job job.txt
```

## Submitting

1. Sign in at agensi.io, turn on **Creator Mode** in the dashboard, and add a
   payout method if you charge for the skill.
2. Choose **Submit skill** and upload `agensi/dist/neurahire-resume-review.zip`.
3. Fill in the form with the copy below.
4. Review takes about 24–48 hours: an automated security scan, then a
   manual check. The scan looks for prompt injection, data exfiltration,
   dangerous commands, hardcoded secrets, obfuscation and unexpected network
   access. This skill has none of these: it makes no network calls, runs no
   shell commands of its own and holds no keys.

Before the first upload, check these against the live form, since this guide
was written without access to it:

- That it still wants the folder-in-zip layout (one source said SKILL.md at
  the zip root). If upload fails on structure, zip the folder's contents instead.
- Field limits. Reported limits are a summary of 300 characters or fewer,
  at most 10 tags, 10 keywords and 8 use cases, and 100 files or 5 MB per
  upload. The copy below fits all of them.

## Listing copy

**Title:** NeuraHire Resume Review

**Summary** (259 characters):

> Score a resume against a job description and get recruiter-style feedback:
> ATS-style score, matched and missing skills, readability and tone, top fixes
> and bullet rewrites that never invent experience. Runs offline with Python's
> standard library. No API keys.

**Description:**

> NeuraHire Resume Review brings the scoring engine from the NeuraHire career
> app to your AI agent. Give it a resume (and, ideally, the job you're applying
> for) and it:
>
> - computes an ATS-style score from sections, job keywords, tech coverage and formatting
> - matches skills against a dictionary of about 4,600 skills across some
>   2,000 roles, ignoring skills you mark as "learning" or "no experience"
> - lists the job's skills your resume doesn't show, split into "add if you
>   have it" and real gaps
> - checks readability, tone and how many bullets carry numbers
> - writes three to five prioritized fixes and before/after bullet rewrites,
>   keeping every fact and asking you for real figures instead of making them up
>
> Everything runs on your machine. The scorer reads only the files you give it,
> makes no network calls and needs nothing beyond Python 3.8. Resumes never
> leave your computer.
>
> The scores are heuristics, the same ones NeuraHire uses when no AI model is
> available. They tell you what to improve, not your odds with any one employer.

**Category:** Career / Productivity (pick the closest one the form offers)

**Tags** (10): resume, cv, ats, job-search, career, recruiting, skills-gap,
cover-letter-prep, interview-prep, python

**Keywords** (10): resume review, resume score, ATS score, job description
match, missing skills, bullet point rewrite, CV feedback, applicant tracking
system, job application, career coach

**Use cases** (6):

1. Score my resume against this job posting and tell me what to fix first
2. Which skills in this job description is my resume missing?
3. Rewrite my weakest resume bullets with stronger verbs and results
4. Check my CV for ATS problems before I apply
5. Compare how my resume fits two different roles
6. Is my resume too long, too dense or too passive?

**Permissions:**

- Network access: none
- Reads files: only the resume and job description files the user provides
- Writes files: none (the agent may save pasted text to a temporary file to score it)
- Runs: `python3 scripts/score_resume.py` (standard library only)
- API keys / environment variables: none

**Requirements:** Python 3.8+. Works with any agent that supports SKILL.md
skills and can run a local command (Claude Code, Codex CLI, Cursor and others).

**License:** MIT (the same as the NeuraHire repository; `LICENSE.txt` in the zip).

**Price:** your call. Free makes sense as a way to bring people to the NeuraHire app.

**Example output** (the scorer's text report, from the backend test's sample resume):

```
NeuraHire resume score (offline heuristics)
ATS-style score:  67.61 / 100 (max 88 with a job description)
Readability:      46.64 (Flesch, 30-100; higher is easier)
Tone mix:         formal 41.18% / confident 29.41% / team 29.41%
Words:            101
Sections found:   education, experience, projects, skills, summary
Sections missing: certifications, achievements, extracurricular
Bullets:          5 (3 with numbers)
Skills found:     api, aws, caching, django, docker, etl, fastapi, git, github, kubernetes, microservices, migration, postgresql, python, redis, requests, rest api, serving
Job skills:       aws, ci/cd, django, fastapi, grafana, kafka, kubernetes, microservices, observability, postgresql, prometheus, python, rust, terraform
Matched:          aws, django, fastapi, kubernetes, microservices, postgresql, python
Missing:          observability, prometheus, terraform, grafana, ci/cd, kafka, rust
Skill match:      50.0%
```

## Updating the skill

Bump `metadata.version` in SKILL.md, run `python agensi/build.py`, and upload
the new zip as a new version of the listing.
