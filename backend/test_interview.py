import requests
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

BASE_URL = "http://127.0.0.1:8000/api"
headers = {"Content-Type": "application/json"}

print("====================================")
print("🎬 STARTING MOCK INTERVIEW")
print("====================================")

# 1. INIT
init_payload = {
    "role": "Frontend Developer",
    "skills": ["React", "JavaScript", "TypeScript"],
    "mode": "technical",
    "persona": "sarah",
    "round": "technical",
    "resume_data": {
        "experience": [{"title": "React Engineer", "company": "TechCorp", "bullets": ["Built a fast dashboard"]}]
    }
}

print("\n--- Sending /init ---")
init_res = requests.post(f"{BASE_URL}/interview/init", json=init_payload, headers=headers)
if init_res.status_code != 200:
    print(f"Error {init_res.status_code}: {init_res.text}")
    exit(1)

init_data = init_res.json().get("data", {})
fact_sheet = init_data.get("recruiter_fact_sheet", "")
first_msg = init_data.get("message", "")

print(f"🧠 RECRUITER FACT SHEET:\n{fact_sheet}\n")
print(f"🤖 INTERVIEWER:\n{first_msg}\n")

# 2. TURN
history = [
    {"role": "ai", "content": first_msg}
]
user_answer = "At TechCorp, I built the dashboard using React context for state management and React Query for fetching data from our REST APIs. I also used useMemo to prevent unnecessary re-renders of the data grids, which improved rendering performance significantly."
print(f"👤 CANDIDATE:\n{user_answer}\n")

turn_payload = {
    "history": history,
    "user_answer": user_answer,
    "role": "Frontend Developer",
    "skills": ["React", "JavaScript"],
    "mode": "technical",
    "persona": "sarah",
    "round": "technical",
    "recruiter_fact_sheet": fact_sheet
}

print("--- Sending /turn (Streaming) ---")
turn_res = requests.post(f"{BASE_URL}/interview/turn", json=turn_payload, headers=headers, stream=True)

if turn_res.status_code != 200:
    print(f"Error {turn_res.status_code}: {turn_res.text}")
    exit(1)

for line in turn_res.iter_lines(decode_unicode=True):
    if line and line.startswith("data: "):
        data_str = line[6:]
        try:
            data = json.loads(data_str)
            if data["type"] == "text":
                print("📊 EVALUATION:")
                print(json.dumps(data["payload"]["evaluation"], indent=2))
                print(f"\n🤖 INTERVIEWER NEXT MESSAGE:\n{data['payload']['next_message']}\n")
            elif data["type"] == "audio_chunk":
                print("🎵 (Received Audio Chunk)", end=" ", flush=True)
            elif data["type"] == "done":
                print("\n✅ Stream Completed!")
        except Exception as e:
            pass

print("\n====================================")
print("🏁 INTERVIEW TEST FINISHED")
print("====================================")
