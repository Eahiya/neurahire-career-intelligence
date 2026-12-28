"""
The Agensi skill (agensi/neurahire-resume-review) ships a standard-library
copy of the app's heuristic scorer. These tests keep it identical to the
backend: same scores, same skills, and a skills.json that is current.
"""

import importlib.util
import json
import os
import subprocess
import sys
import zipfile

import pytest

from app.services.ats_score import calculate_ats_score
from app.services.resume_scoring import analyze_tone, compute_readability_score
from app.services.similarity import extract_skills_universal
from app.services.suggestor import find_missing_keywords

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SKILL_DIR = os.path.join(ROOT, "agensi", "neurahire-resume-review")
SCRIPT = os.path.join(SKILL_DIR, "scripts", "score_resume.py")


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


skill = _load("agensi_score_resume", SCRIPT)
build = _load("agensi_build", os.path.join(ROOT, "agensi", "build.py"))
DATA = skill.load_skill_data()

SWE_RESUME = """Jane Doe
jane.doe@example.com | Berlin

Professional Summary
Backend engineer with 4 years of experience building APIs.

Technical Skills
Python, FastAPI, Django, PostgreSQL, Redis, Docker, Kubernetes, AWS, Git

Work Experience
Acme GmbH, Software Engineer, 2021 - 2024
- Built a REST API in FastAPI serving 2M requests per day
- Cut p95 latency by 40% by adding Redis caching
- Led migration from a monolith to microservices on Kubernetes
- Collaborated with the data team on ETL pipelines in Python

Projects
- Open-source rate limiter for Django, 300 GitHub stars

Education
BSc Computer Science, TU Berlin, 2020
Currently learning Rust and Go.
"""

SWE_JOB = """Senior Backend Engineer
We are looking for a backend engineer with Python, FastAPI or Django,
PostgreSQL, Kafka, Terraform, Kubernetes, AWS and CI/CD experience.
You will design microservices, own observability with Prometheus and Grafana,
and mentor junior engineers. Experience with Rust or Go is a plus.
"""

NURSE_RESUME = """John Smith, RN
john.smith@example.org

Summary
Registered nurse with 6 years in emergency and critical care.

Skills
Patient assessment, triage, IV therapy, electronic health records, BLS, ACLS

Experience
City Hospital, Emergency Department Nurse, 2018 - 2024
* Triaged 40+ patients per shift in a level 1 trauma center
* Trained 12 new nurses on electronic health records
* Worked with physicians and pharmacists on medication safety

Education
BSN, State University, 2017
Certifications: ACLS, PALS
"""

NURSE_JOB = """ICU Registered Nurse. Requirements: BSN, ACLS, critical care,
ventilator management, patient assessment, electronic health records, and
strong communication with interdisciplinary teams."""

DATA_RESUME = """Data analyst. Skills: SQL, Excel, Tableau, Python, pandas.
Experience: built weekly sales dashboards in Tableau for 5 regional managers,
automated Excel reports with Python and pandas saving 6 hours a week,
ran A/B tests on pricing pages. No experience with machine learning yet.
Education: BA Economics 2022. """ * 2

CASES = [
    (SWE_RESUME, SWE_JOB),
    (SWE_RESUME, ""),
    (NURSE_RESUME, NURSE_JOB),
    (NURSE_RESUME, ""),
    (DATA_RESUME, SWE_JOB),
    (DATA_RESUME, ""),
]


@pytest.mark.parametrize("resume,job", CASES)
def test_scores_match_backend(resume, job):
    assert skill.calculate_ats_score(resume, job) == calculate_ats_score(resume, job)
    assert skill.compute_readability_score(resume) == compute_readability_score(resume)
    assert skill.analyze_tone(resume) == analyze_tone(resume)


@pytest.mark.parametrize("text", [SWE_RESUME, SWE_JOB, NURSE_RESUME, NURSE_JOB, DATA_RESUME])
def test_skills_match_backend(text):
    assert skill.extract_skills(text, DATA) == extract_skills_universal(text)


@pytest.mark.parametrize("resume,job", [c for c in CASES if c[1]])
def test_missing_skills_match_backend(resume, job):
    ours = skill.find_missing_skills(
        skill.extract_skills(resume, DATA), skill.extract_skills(job, DATA), DATA)
    # The backend breaks ties between equal-length skills in set order, so
    # compare membership; the skill sorts ties alphabetically.
    assert set(ours) == set(find_missing_keywords(resume, job))


def test_negated_skill_is_not_counted():
    found = skill.extract_skills(SWE_RESUME, DATA)
    assert "rust" not in found and "python" in found


def test_skills_json_is_current():
    expected = build.render(build.skill_data())
    with open(build.DATA_PATH, encoding="utf-8") as fh:
        assert fh.read() == expected, "run: python agensi/build.py"


def test_cli_runs_offline_and_prints_json(tmp_path):
    resume = tmp_path / "resume.txt"
    job = tmp_path / "job.txt"
    resume.write_text(SWE_RESUME, encoding="utf-8")
    job.write_text(SWE_JOB, encoding="utf-8")
    out = subprocess.run(
        [sys.executable, "-I", SCRIPT, "--resume", str(resume), "--job", str(job), "--json"],
        capture_output=True, text=True, check=True,
    )
    report = json.loads(out.stdout)
    assert report["ats_score"] == calculate_ats_score(SWE_RESUME, SWE_JOB)
    assert report["job_description_given"] is True
    assert "kafka" in report["missing_skills"]
    assert report["checks"]["quantified_bullet_count"] >= 3


def test_cli_rejects_near_empty_resume(tmp_path):
    resume = tmp_path / "resume.txt"
    resume.write_text("scanned image", encoding="utf-8")
    out = subprocess.run([sys.executable, "-I", SCRIPT, "--resume", str(resume)],
                         capture_output=True, text=True)
    assert out.returncode == 2 and "fewer than 30 words" in out.stderr


def test_script_uses_standard_library_only():
    import ast
    tree = ast.parse(open(SCRIPT, encoding="utf-8").read())
    imported = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            imported.update(a.name.split(".")[0] for a in node.names)
        elif isinstance(node, ast.ImportFrom):
            imported.add((node.module or "").split(".")[0])
    assert imported <= {"argparse", "json", "os", "re", "sys", "typing"}


def test_skill_md_frontmatter():
    text = open(os.path.join(SKILL_DIR, "SKILL.md"), encoding="utf-8").read()
    assert text.startswith("---\n")
    front = text.split("---\n")[1]
    fields = {line.split(":", 1)[0] for line in front.splitlines() if line and not line.startswith(" ")}
    assert {"name", "description"} <= fields
    assert fields <= {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}
    name = next(l.split(":", 1)[1].strip() for l in front.splitlines() if l.startswith("name:"))
    assert name == os.path.basename(SKILL_DIR)
    desc = next(l.split(":", 1)[1].strip() for l in front.splitlines() if l.startswith("description:"))
    assert len(desc) <= 1024


def test_zip_layout(tmp_path, monkeypatch):
    monkeypatch.setattr(build, "DIST", str(tmp_path))
    with zipfile.ZipFile(build.build_zip()) as zf:
        names = zf.namelist()
    assert "neurahire-resume-review/SKILL.md" in names
    assert all(n.startswith("neurahire-resume-review/") for n in names)
    assert not any("__pycache__" in n or n.endswith(".pyc") for n in names)
