import json
from fastapi.testclient import TestClient
from app.main import app
from app.database import get_db, SessionLocal
from app.auth import get_current_user

# Mock user for auth bypass
class MockUser:
    id = 1

def override_get_current_user():
    return MockUser()

def override_get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_current_user] = override_get_current_user
app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

def test_opportunity_insight():
    print("\n=== Testing POST /api/career-intelligence/opportunity-insight ===")
    payload = {
        "opportunity": {
            "title": "Senior AI Engineer",
            "company": "OpenAI",
            "required_skills": ["Python", "PyTorch", "Transformers", "LLMs"]
        }
    }
    
    print("Sending request...")
    with client.stream("POST", "/api/career-intelligence/opportunity-insight", json=payload) as response:
        print(f"Status Code: {response.status_code}")
        if response.status_code != 200:
            print("Error:", response.text)
            return

        print("Streaming Response:")
        for line in response.iter_lines():
            if line:
                print(line)

def test_career_trajectory():
    print("\n=== Testing POST /api/career-intelligence/career-trajectory ===")
    print("Sending request...")
    with client.stream("POST", "/api/career-intelligence/career-trajectory") as response:
        print(f"Status Code: {response.status_code}")
        if response.status_code != 200:
            print("Error:", response.text)
            return

        print("Streaming Response:")
        for line in response.iter_lines():
            if line:
                print(line)

def test_ask_intelligence():
    print("\n=== Testing POST /api/career-intelligence/ask ===")
    payload = {
        "opportunity": {
            "title": "Senior AI Engineer",
            "company": "OpenAI",
            "required_skills": ["Python", "PyTorch", "Transformers", "LLMs"]
        },
        "question": "Why is my match score low?",
        "match_score": 65
    }
    
    print("Sending request...")
    with client.stream("POST", "/api/career-intelligence/ask", json=payload) as response:
        print(f"Status Code: {response.status_code}")
        if response.status_code != 200:
            print("Error:", response.text)
            return

        print("Streaming Response:")
        for line in response.iter_lines():
            if line:
                print(line)

if __name__ == "__main__":
    test_opportunity_insight()
    test_career_trajectory()
    test_ask_intelligence()

