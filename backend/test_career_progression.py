import httpx

client = httpx.Client(base_url="http://localhost:8000")

def test_health():
    print("\n=== Testing GET /api/career-progression/health ===")
    response = client.get("/api/career-progression/health")
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        print("Response:", response.json())
    else:
        print("Error:", response.text)

def test_missions():
    print("\n=== Testing POST /api/career-progression/missions ===")
    with client.stream("POST", "/api/career-progression/missions") as response:
        print(f"Status Code: {response.status_code}")
        for line in response.iter_lines():
            if line: print(line)

def test_weekly_report():
    print("\n=== Testing POST /api/career-progression/weekly-report ===")
    with client.stream("POST", "/api/career-progression/weekly-report") as response:
        print(f"Status Code: {response.status_code}")
        for line in response.iter_lines():
            if line: print(line)

if __name__ == "__main__":
    test_health()
    test_missions()
    test_weekly_report()
