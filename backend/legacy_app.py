from flask import Flask, request, jsonify
from flask_cors import CORS
import uuid, json, os

# ===== Import core model modules =====
from model.resume_parser import extract_text_from_pdf
from model.similarity import calculate_similarity
from model.ats_score import calculate_ats_score
from model.suggestor import generate_suggestions

# ===== Initialize Flask app =====
app = Flask(__name__)
CORS(app)

# ===== Data storage setup =====
DATA_FILE = "uploads/reports.json"
os.makedirs("uploads", exist_ok=True)
if not os.path.exists(DATA_FILE):
    with open(DATA_FILE, "w") as f:
        json.dump({}, f)


# ===== Helper functions =====
def save_report(report_id, data):
    """Save analysis results to the JSON database."""
    with open(DATA_FILE, "r+") as f:
        db = json.load(f)
        db[report_id] = data
        f.seek(0)
        json.dump(db, f, indent=2)
        f.truncate()


def get_report(report_id):
    """Retrieve a report by ID."""
    with open(DATA_FILE, "r") as f:
        db = json.load(f)
        return db.get(report_id)


# ===== Resume Analyzer Route =====
@app.route("/analyze", methods=["POST"])
def analyze_resume():
    """
    Endpoint: /analyze
    Upload a resume + job description → returns ATS and AI similarity scores.
    """
    resume_file = request.files.get("file")
    job_description = request.form.get("job_description")

    if not resume_file or not job_description:
        return jsonify({"error": "Missing file or job description"}), 400

    # Save uploaded resume temporarily
    file_path = os.path.join("uploads", resume_file.filename)
    resume_file.save(file_path)

    # Extract text content
    resume_text = extract_text_from_pdf(file_path)

    # Delete file after processing
    os.remove(file_path)

    # === Calculate all metrics ===
    similarity_score, ai_score, matched_skills, missing_skills = calculate_similarity(
        resume_text, job_description
    )
    ats_score = calculate_ats_score(resume_text, job_description)

    result = {
        "similarity_score": round(similarity_score, 2),
        "ai_score": round(ai_score, 2),
        "ats_score": ats_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "recommendations": [
            "Add quantifiable achievements (e.g., improved accuracy by 20%)",
            "Include recent certifications or technical skills relevant to the job",
        ],
    }

    # Save the report
    report_id = str(uuid.uuid4())[:8]
    result["report_id"] = report_id
    save_report(report_id, result)

    return jsonify(result)


# ===== AI Feedback Route =====
@app.route("/feedback", methods=["POST"])
def ai_feedback():
    """
    Endpoint: /feedback
    Accepts user-typed resume info and returns structured AI feedback.
    """
    data = request.get_json()
    if not data:
        return jsonify({"error": "Missing input data"}), 400

    # Extract fields from user input
    name = data.get("name", "")
    role = data.get("role", "")
    summary = data.get("summary", "")
    skills = data.get("skills", "")
    experience = data.get("experience", "")

    # Combine text for analysis
    combined_text = f"{summary} {skills} {experience}"
    job_context = f"{role}"

    # Calculate similarity and AI metrics
    similarity_score, ai_score, matched_skills, missing_skills = calculate_similarity(
        combined_text, job_context
    )

    # Generate improvement suggestions
    improvement_suggestions = generate_suggestions(missing_skills)

    # Build structured AI feedback response
    feedback = {
        "name": name,
        "target_role": role,
        "ai_score": round(ai_score, 2),
        "similarity_score": round(similarity_score, 2),
        "strengths": matched_skills or ["Strong baseline skillset detected."],
        "improvements": improvement_suggestions,
        "summary": (
            "Your resume strongly aligns with your target role!"
            if similarity_score > 70
            else "Your resume needs improvement for better alignment."
        ),
    }

    return jsonify(feedback)


# ===== Report Fetching Route =====
@app.route("/report/<report_id>", methods=["GET"])
def get_shared_report(report_id):
    """Retrieve an analysis report by its ID."""
    report = get_report(report_id)
    if not report:
        return jsonify({"error": "Report not found"}), 404
    return jsonify(report)


# ===== Health Check =====
@app.route("/health")
def health():
    return jsonify({"status": "ok"})


# ===== Server Entry Point =====
if __name__ == "__main__":
    from waitress import serve
    serve(app, host="0.0.0.0", port=5000)
