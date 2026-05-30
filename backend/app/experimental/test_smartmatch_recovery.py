# backend/app/experimental/test_smartmatch_recovery.py
import pytest
import asyncio
from app.experimental.semantic_matcher import calculate_experimental_semantic_score

@pytest.fixture
def anyio_backend():
    return 'asyncio'

@pytest.mark.anyio
async def test_scenario_data_analyst_student():
    """
    Scenario 1: Data Analyst Student
    Has standard student profile but strong academic Python + SQL + Pandas,
    one dashboard project, but no professional experience.
    Asserts Phase 3 floor guarantees a score of at least 55 or 65.
    """
    resume = """
    Computer Science Student
    State University | Class of 2026
    
    Academic Coursework:
    - Data Analysis with Python and Pandas
    - SQL Database Administration
    - Statistics and Data Science Foundations
    
    Key Projects:
    - E-commerce Analytics Dashboard Project: Developed an interactive dashboard
      visualizing sales metrics using Python, SQL, and Power BI.
      
    Skills: Python, SQL, Pandas, NumPy, Power BI, Excel, Data Visualization.
    """
    
    jd = "Data Analyst needing Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics"
    
    res = await calculate_experimental_semantic_score(resume, jd)
    score = res["semantic_match_score"]
    
    # Due to student profile floor with matched skills >= 8 and dashboard project:
    assert score >= 65.0
    assert "Python" in res["matched_skills"]
    assert "SQL" in res["matched_skills"]


@pytest.mark.anyio
async def test_scenario_junior_data_analyst():
    """
    Scenario 2: Junior Data Analyst
    1.5 years experience, junior keyword.
    Asserts Phase 3 floor logic holds (should be >= 55.0).
    """
    resume = """
    Junior Data Analyst
    Innovative Tech Solutions | 2024 - Present
    
    Key Experience:
    - Maintained corporate analytics dashboard project built in Power BI.
    - Wrote SQL queries and Python scripts to clean and transform datasets.
    - Conducted cohort and descriptive statistics analysis on user engagement.
    
    Skills: Python, SQL, Excel, Power BI, Pandas, NumPy, Statistics, Analytics.
    """
    
    jd = "Data Analyst needing Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics"
    
    res = await calculate_experimental_semantic_score(resume, jd)
    score = res["semantic_match_score"]
    
    assert score >= 55.0
    assert "Statistics" in res["matched_skills"]


@pytest.mark.anyio
async def test_scenario_sports_data_analyst():
    """
    Scenario 3: Sports Data Analyst
    F1 data / sports data candidate.
    Asserts Sports Data Analyst taxonomy maps and gets a solid score.
    """
    resume = """
    Sports Data Analyst
    Performance Analytics Corp | 2023 - Present
    
    Key Experience:
    - Analyzed telemetry datasets using Python, SQL, Pandas, and NumPy.
    - Created real-time race dashboard projects and data visualization views.
    - Applied advanced statistics to evaluate performance metrics.
    
    Skills: Python, SQL, Pandas, NumPy, Statistics, Excel, Power BI, Data Visualization.
    """
    
    jd = "Sports Data Analyst needing telemetry modeling"
    
    res = await calculate_experimental_semantic_score(resume, jd)
    score = res["semantic_match_score"]
    
    assert score >= 55.0
    assert res["role_fit"] == "Sports Data Analyst"


@pytest.mark.anyio
async def test_scenario_strong_candidate():
    """
    Scenario 4: Strong Candidate
    All core skills, projects, certifications, and solid experience.
    Asserts a high-tier score (above 70%).
    """
    resume = """
    Senior Data Analyst
    Global Analytics Corp | 2021 - Present
    
    Key Accomplishments:
    - Directed enterprise analytics dashboard project migrating legacy workflows.
    - Automated ETL pipelines using Python, SQL, and cloud databases.
    - Mentored junior analysts in data visualization and statistical reporting.
    
    Certifications:
    - IBM Data Science Certification
    - Google Data Analytics Professional
    
    Skills: Python, SQL, Pandas, NumPy, Power BI, Excel, Tableau, Statistics, Analytics, Data Visualization.
    """
    
    jd = "Data Analyst needing Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics, Tableau"
    
    res = await calculate_experimental_semantic_score(resume, jd)
    score = res["semantic_match_score"]
    
    assert score >= 70.0
    assert "SQL" in res["matched_skills"]
    assert "Statistics" in res["matched_skills"]


@pytest.mark.anyio
async def test_scenario_weak_candidate():
    """
    Scenario 5: Unrelated or Weak Candidate
    Has no Python, no SQL, completely different field.
    Asserts score remains low (under 35%).
    """
    resume = """
    Retail Sales Associate
    Supermarket Retailers | 2022 - 2024
    
    Key Experience:
    - Handled cash registers and customer checkouts.
    - Maintained store inventory counts and shelf organization.
    
    Skills: Customer Service, Retail Sales, Cash Handling, Communication.
    """
    
    jd = "Data Analyst needing Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics"
    
    res = await calculate_experimental_semantic_score(resume, jd)
    score = res["semantic_match_score"]
    
    assert score < 35.0


@pytest.mark.anyio
async def test_scenario_keyword_spammer():
    """
    Scenario 6: Keyword Spammer / List Stuffer
    Tries to stuff Python, SQL 100 times without actual context.
    Asserts that the profile does not bypass caps or score highly.
    """
    resume = """
    python python python python python python python python python
    sql sql sql sql sql sql sql sql sql sql sql sql sql sql sql
    pandas pandas pandas pandas pandas pandas pandas pandas pandas
    numpy numpy numpy numpy numpy numpy numpy numpy numpy numpy
    power bi power bi power bi power bi power bi power bi
    """
    
    jd = "Data Analyst needing Python, SQL, Power BI, Excel, Pandas, NumPy, Data Visualization, Statistics, Analytics"
    
    res = await calculate_experimental_semantic_score(resume, jd)
    score = res["semantic_match_score"]
    
    # Low word count, spammy, no role structure - should be capped by low confidence or low length penalties
    assert score < 45.0
