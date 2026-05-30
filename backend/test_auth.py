import requests

BASE = "http://127.0.0.1:8000"

print("🔍 Testing NeuraHire Backend Authentication...\n")

# --- Register
try:
    r = requests.post(
        f"{BASE}/auth/register",
        data={
            "name": "PythonTester",
            "email": "pytester@example.com",
            "password": "TestPassword123",
        },
    )
    print("✅ Registration:", r.json())
except Exception as e:
    print("⚠️ Registration failed:", e)

# --- Login
try:
    r = requests.post(
        f"{BASE}/auth/login",
        data={
            "email": "pytester@example.com",
            "password": "TestPassword123",
        },
    )
    data = r.json()
    token = data.get("token")
    print("✅ Login:", data)
except Exception as e:
    print("❌ Login failed:", e)
    raise SystemExit

# --- Check reports
try:
    headers = {"Authorization": f"Bearer {token}"}
    r = requests.get(f"{BASE}/reports", headers=headers)
    print("✅ Reports:", r.json())
except Exception as e:
    print("❌ Failed to fetch reports:", e)

print("\n🎯 Backend authentication test completed!")
