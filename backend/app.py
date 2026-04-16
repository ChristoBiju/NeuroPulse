"""
app.py
------
NeuroPulse Flask API Server

Endpoints:
  POST /api/score       - Upload & score a video/audio file
  GET  /api/health      - Health check
  GET  /api/demo        - Get demo scores (no upload needed)
"""

import os
import uuid
import time
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from dotenv import load_dotenv
from tribe_scorer import get_scorer

load_dotenv()

app = Flask(__name__)
CORS(app)  # Allow React frontend on localhost:5173

# ── CONFIG ────────────────────────────────────────────────────────────────────
UPLOAD_FOLDER = Path("uploads")
UPLOAD_FOLDER.mkdir(exist_ok=True)

MAX_FILE_SIZE_MB = 200
app.config["MAX_CONTENT_LENGTH"] = MAX_FILE_SIZE_MB * 1024 * 1024

ALLOWED_EXTENSIONS = {
    "mp4", "mov", "avi", "mkv", "webm",   # video
    "mp3", "wav", "flac", "ogg", "m4a"     # audio
}

def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


# ── ROUTES ────────────────────────────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    scorer = get_scorer()
    return jsonify({
        "status": "ok",
        "model": "TRIBE v2 (loaded)" if scorer.model_loaded else "NeuroPulse Feature Engine",
        "device": scorer.device,
        "version": "1.0.0"
    })


@app.route("/api/score", methods=["POST"])
def score_content():
    """
    Upload a video or audio file and receive NeuroPulse brain engagement analysis.

    Request: multipart/form-data with field 'file'
    Response: JSON with scores, heatmap data, and suggestions
    """
    # Validate file in request
    if "file" not in request.files:
        return jsonify({"error": "No file provided. Send file as multipart/form-data."}), 400

    file = request.files["file"]

    if file.filename == "":
        return jsonify({"error": "No file selected."}), 400

    if not allowed_file(file.filename):
        return jsonify({
            "error": f"File type not supported. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        }), 400

    # Save file temporarily
    filename = secure_filename(file.filename)
    unique_id = str(uuid.uuid4())[:8]
    save_name = f"{unique_id}_{filename}"
    file_path = UPLOAD_FOLDER / save_name

    try:
        file.save(file_path)
        file_size_mb = file_path.stat().st_size / (1024 * 1024)
        print(f"[NeuroPulse] Saved: {save_name} ({file_size_mb:.1f} MB)")

        # Run scoring pipeline
        start_time = time.time()
        scorer = get_scorer()
        result = scorer.score(str(file_path))
        elapsed = round(time.time() - start_time, 2)

        # Add metadata
        result["filename"] = filename
        result["file_size_mb"] = round(file_size_mb, 2)
        result["processing_time_s"] = elapsed
        result["analysis_id"] = unique_id

        return jsonify(result)

    except Exception as e:
        print(f"[NeuroPulse] Error: {e}")
        return jsonify({"error": str(e)}), 500

    finally:
        # Clean up uploaded file
        if file_path.exists():
            file_path.unlink()


@app.route("/api/demo", methods=["GET"])
def demo_scores():
    """
    Returns pre-computed demo scores so you can test the frontend
    without uploading a real file.
    """
    return jsonify({
        "status": "success",
        "content_type": "video",
        "model": "NeuroPulse Demo",
        "filename": "demo_video.mp4",
        "file_size_mb": 24.5,
        "processing_time_s": 3.2,
        "analysis_id": "demo-001",
        "overall_score": 72.4,
        "peak_score": 88.1,
        "low_score": 31.2,
        "consistency": 68.5,
        "retention": 74.0,
        "n_segments": 10,
        "segment_scores": [58.2, 65.4, 71.0, 88.1, 82.3, 74.5, 61.2, 31.2, 48.7, 55.9],
        "suggestions": [
            {
                "type": "warning",
                "area": "Opening Hook",
                "icon": "⚡",
                "message": "First segment score is 58/100. Add high-motion visuals or a strong audio hook in the first 4 seconds to capture attention."
            },
            {
                "type": "warning",
                "area": "Low Engagement Zone",
                "icon": "🔴",
                "message": "Segment 8 shows critically low activation (31.2). High drop-off risk — consider trimming or replacing this section."
            },
            {
                "type": "tip",
                "area": "Audio Enhancement",
                "icon": "🎵",
                "message": "Adding background music at 60-70 BPM can increase auditory cortex engagement by ~20%."
            },
            {
                "type": "success",
                "area": "Peak Moment",
                "icon": "✅",
                "message": "Segment 4 achieves peak brain activation (88.1/100). Great visual + audio sync here — replicate this pattern."
            }
        ]
    })


# ── RUN ───────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("\n╔══════════════════════════════════════╗")
    print("║   NeuroPulse API Server v1.0          ║")
    print("║   http://localhost:5000               ║")
    print("╚══════════════════════════════════════╝\n")
    app.run(debug=True, host="0.0.0.0", port=5000)
