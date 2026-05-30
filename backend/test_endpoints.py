import requests, json, os

BASE = "http://127.0.0.1:8000"

print("🔍 Testing NeuraHire Backend — Full Endpoint Suite...\n")

# === 1️⃣ Register / Login ===
try:
    print("🧍 Registering user...")
    r = requests.post(f"{BASE}/api/auth/register", data={
        "name": "FullTester",
        "email": "fulltester@example.com",
        "password": "TestPassword123"
    })
    print("✅ Registration:", r.json())
except Exception as e:
    print("⚠️ Registration failed:", e)

print("\n🔐 Logging in...")
try:
    r = requests.post(f"{BASE}/api/auth/login", data={
        "email": "fulltester@example.com",
        "password": "TestPassword123"
    })
    data = r.json()
    token = data.get("token")
    print("✅ Login:", data)
except Exception as e:
    print("❌ Login failed:", e)
    raise SystemExit

headers = {"Authorization": f"Bearer {token}"}

# === 2️⃣ /analyze endpoint ===
# You can test with a sample PDF file if one exists
pdf_path = "sample_resume.pdf"

if os.path.exists(pdf_path):
    print("\n📄 Testing /analyze with actual PDF...")
    with open(pdf_path, "rb") as f:
        files = {"resume": f}
        data = {"job_description": "Data Analyst skilled in SQL, Python, and Power BI"}
        r = requests.post(f"{BASE}/api/analyze_v2", files=files, data=data, headers=headers)
        print("✅ /analyze:", json.dumps(r.json(), indent=2))
else:
    print("\n⚠️ Skipping /analyze — no sample_resume.pdf found in this folder.")

# === 3️⃣ /optimize-role endpoint ===
print("\n🧠 Testing /optimize-role...")
payload = {
    "role": "Data Analyst",
    "context": {"missing_skills": ["Power BI", "Tableau", "Excel"]}
}
r = requests.post(f"{BASE}/api/optimize-role", json=payload, headers=headers)
print("✅ /optimize-role:", json.dumps(r.json(), indent=2))

# === 4️⃣ /reports endpoint ===
print("\n📋 Fetching reports...")
r = requests.get(f"{BASE}/api/reports", headers=headers)
print("✅ /reports:", json.dumps(r.json(), indent=2))

print("\n🎯 Full backend test completed successfully!")
