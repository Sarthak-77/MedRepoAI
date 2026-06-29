# MedRepoAI

AI-powered medical report explainer. Upload any medical report (CBC, thyroid, lipid panel, etc.) and get a clear, plain-language explanation of every finding — what it means, how it affects your body, and what to do next.

**Educational tool only. Not a diagnostic instrument.**

---

## Architecture

```
medrepoai/
├── backend/          # FastAPI (Python)
│   ├── main.py       # API routes + Groq AI integration
│   ├── requirements.txt
│   └── .env          # GROQ_API_KEY goes here
│
└── frontend/         # React + Vite
    ├── src/
    │   ├── pages/
    │   │   ├── Dashboard.jsx      # Stats + recent reports
    │   │   ├── Analyze.jsx        # Upload + analyze
    │   │   ├── History.jsx        # All past reports
    │   │   └── ReportDetail.jsx   # Full report view
    │   ├── components/
    │   │   └── Layout.jsx         # Sidebar navigation
    │   └── utils/api.js           # API calls
    └── package.json
```

## Features

- **PDF & text upload** — drag-and-drop PDF or paste report text
- **AI analysis** — Groq (llama-3.3-70b) explains every finding in plain language
- **Report history** — all reports stored locally in SQLite, accessible anytime
- **Per-finding detail** — what it measures, what your result means, body impact, lifestyle tips, action steps
- **Category tabs** — filter findings by Blood Count, Lipids, Thyroid, etc.
- **Urgency flagging** — Routine / See Doctor Soon / Urgent
- **Key concerns** — quick summary of main issues at the top
- **Delete reports** — remove any report from history
- **Dark theme UI** — professional medical interface

---

## Setup

### 1. Get a free Groq API key
Go to [console.groq.com](https://console.groq.com) → Sign up → API Keys → Create Key

### 2. Backend setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
```

### 3. Frontend setup
```bash
cd frontend
npm install
```

### 4. Run both servers

**Terminal 1 — Backend:**
```bash
cd backend
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Tech Stack

| Layer    | Technology |
|----------|-----------|
| AI       | Groq API (llama-3.3-70b-versatile) — free tier |
| Backend  | FastAPI (Python) |
| Database | SQLite (local, no setup needed) |
| Frontend | React 18 + Vite |
| Routing  | React Router v6 |
| Styling  | CSS Modules |
| PDF      | pdfplumber |

---

## Disclaimer

MedRepoAI is for **educational purposes only**. It explains medical reports in plain language but does **not** provide medical diagnoses, treatment recommendations, or replace professional medical advice. Always consult a qualified healthcare professional for interpretation of your results and any clinical decisions.
