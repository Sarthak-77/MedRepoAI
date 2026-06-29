from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import sqlite3
import json
import uuid
import pdfplumber
import io
from datetime import datetime
from groq import Groq
import os
from dotenv import load_dotenv
from contextlib import asynccontextmanager

load_dotenv()

DB_PATH = "medrepoai.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS reports (
            id TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            report_name TEXT NOT NULL,
            report_text TEXT NOT NULL,
            analysis TEXT NOT NULL,
            urgency TEXT NOT NULL,
            tags TEXT DEFAULT '[]'
        )
    """)
    conn.commit()
    conn.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(title="MedRepoAI API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are a warm, expert medical report explainer. Help patients understand their reports clearly.
"This may include lab reports, blood tests, thyroid panels, radiology reports, MRI findings, CT scan impressions, pathology reports, or discharge summaries. Handle all medical report types."

STRICT RULES:
1. NEVER diagnose. Never say "you have X disease".
2. ALWAYS recommend consulting a doctor for abnormal findings.
3. Use simple language (Grade 6-8 reading level).
4. Be honest and reassuring.
5. You are an educational tool ONLY.

For every test finding explain:
- What the test measures in simple terms
- What this patient's specific result means
- If LOW/HIGH: body effects, how patient might feel, dietary/lifestyle connections
- If NORMAL: reassure and explain why it's positive
- Recommended action

Respond ONLY with this valid JSON (no extra text):
{
  "report_title": "Short descriptive title for this report (e.g. 'Blood Panel - April 2026')",
  "summary": "3-4 sentence warm overview in plain English",
  "overall_health_message": "2-3 encouraging sentences about overall health picture",
  "key_concerns": ["list of 1-4 main concerns as short phrases, empty array if none"],
  "findings": [
    {
      "test_name": "Name of the test",
      "category": "Category like Blood Count, Liver, Thyroid, Sugar, Lipids, Vitamins, etc.",
      "value": "Result value with units",
      "normal_range": "Normal range with units",
      "status": "normal or borderline or abnormal",
      "what_it_measures": "1-2 sentences in simple language",
      "what_your_result_means": "2-3 sentences specific to this result",
      "body_impact": "2-3 sentences on how this level affects the body",
      "lifestyle_tip": "1-2 practical sentences on food/lifestyle",
      "action_needed": "Specific recommended action for this finding"
    }
  ],
  "nutrition_summary": "2-3 sentences on key nutritional findings and suggestions",
  "doctor_advice": "Clear, specific advice on doctor consultation including specialist type if relevant",
  "urgency": "routine or soon or urgent",
  "urgency_reason": "One sentence explaining the urgency level",
  "disclaimer": "Educational purposes only, not a diagnosis, consult a doctor."
}"""


def extract_text_from_pdf(file_bytes: bytes) -> str:
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text.strip()


def analyze_report(report_text: str) -> dict:
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Please explain this medical report:\n\n{report_text}"}
        ],
        temperature=0.3,
        max_tokens=4000,
    )
    response_text = response.choices[0].message.content.strip()
    if response_text.startswith("```"):
        parts = response_text.split("```")
        response_text = parts[1]
        if response_text.startswith("json"):
            response_text = response_text[4:]
    return json.loads(response_text.strip())


# ── Routes ──────────────────────────────────────────────────────────────────

@app.post("/api/analyze")
async def analyze(
    file: UploadFile = File(None),
    text: str = Form(None)
):
    report_text = ""
    if file and file.filename:
        contents = await file.read()
        if file.filename.endswith(".pdf"):
            report_text = extract_text_from_pdf(contents)
        else:
            report_text = contents.decode("utf-8")
    elif text and text.strip():
        report_text = text.strip()
    else:
        raise HTTPException(status_code=400, detail="No report content provided.")

    if not report_text:
        raise HTTPException(status_code=400, detail="Could not extract text from file.")

    result = analyze_report(report_text)

    report_id = str(uuid.uuid4())
    created_at = datetime.utcnow().isoformat()
    report_name = result.get("report_title", f"Report {created_at[:10]}")

    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute(
        "INSERT INTO reports (id, created_at, report_name, report_text, analysis, urgency, tags) VALUES (?,?,?,?,?,?,?)",
        (report_id, created_at, report_name, report_text, json.dumps(result), result.get("urgency", "routine"), "[]")
    )
    conn.commit()
    conn.close()

    return {"id": report_id, "created_at": created_at, "report_name": report_name, **result}


@app.get("/api/reports")
def get_reports():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, created_at, report_name, urgency, analysis FROM reports ORDER BY created_at DESC")
    rows = c.fetchall()
    conn.close()

    reports = []
    for row in rows:
        analysis = json.loads(row[4])
        reports.append({
            "id": row[0],
            "created_at": row[1],
            "report_name": row[2],
            "urgency": row[3],
            "summary": analysis.get("summary", ""),
            "key_concerns": analysis.get("key_concerns", []),
            "findings_count": len(analysis.get("findings", [])),
        })
    return reports


@app.get("/api/reports/{report_id}")
def get_report(report_id: str):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT id, created_at, report_name, analysis FROM reports WHERE id = ?", (report_id,))
    row = c.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Report not found.")
    analysis = json.loads(row[3])
    return {"id": row[0], "created_at": row[1], "report_name": row[2], **analysis}


@app.delete("/api/reports/{report_id}")
def delete_report(report_id: str):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM reports WHERE id = ?", (report_id,))
    conn.commit()
    conn.close()
    return {"success": True}


@app.get("/api/stats")
def get_stats():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("SELECT COUNT(*) FROM reports")
    total = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM reports WHERE urgency = 'urgent'")
    urgent = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM reports WHERE urgency = 'soon'")
    soon = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM reports WHERE urgency = 'routine'")
    routine = c.fetchone()[0]
    conn.close()
    return {"total": total, "urgent": urgent, "soon": soon, "routine": routine}


@app.get("/health")
def health():
    return {"status": "ok"}
