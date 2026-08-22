# Marginalia — Document Summary AI Assistant

A MERN-stack app that takes a PDF or scanned image, extracts its text, and
generates a summary, key points, and structural improvement suggestions.

```
document-summary-ai/
├── backend/                  Express API
│   ├── config/db.js          MongoDB connection
│   ├── models/Document.js    Mongoose schema
│   ├── middleware/           multer upload config + centralized error handler
│   ├── services/             pdfService, ocrService, summaryService (the actual logic)
│   ├── controllers/          request/response glue
│   ├── routes/                REST routes
│   ├── utils/textCleaner.js  shared text helpers
│   └── server.js
└── frontend/                 React (Vite) SPA
    └── src/
        ├── components/       FileUpload, SummaryOptions, SummaryResult, LoadingSpinner, Navbar
        ├── hooks/useDocumentUpload.js   the upload→summarize state machine
        ├── services/api.js   axios calls to the backend
        └── App.jsx
```

## Why it's built this way

**Two-phase flow, not one big endpoint.** Uploading and extracting text
(OCR especially) is the slow, expensive step. Summarizing is comparatively
cheap. So `POST /upload` only extracts and stores text; `POST /:id/summarize`
generates the summary. This means picking "short" then changing your mind to
"long" never re-runs OCR — it just re-calls summarization on text already in
Mongo. Try tracing this through `useDocumentUpload.js`: `stage` moves
`idle → extracting → extracted → summarizing → done`, and only the `extracted`
stage lets the user pick a length before the second network call fires.

**Abstractive summary with a free-tier-safe fallback.** `summaryService.js`
calls Hugging Face's free Inference API (`facebook/bart-large-cnn`) for a real
abstractive (i.e., paraphrased, not just copied) summary. But free-tier APIs
rate-limit or go cold. Rather than let the feature fail outright, there's a
dependency-free extractive fallback: score every word by frequency, score
every sentence by the sum of its words' scores, keep the top N. It's a classic,
explainable algorithm — worth understanding on its own even outside this
project, since it's the same idea behind things like TextRank. If `HF_API_KEY`
is empty in `.env`, the app silently uses this path — the frontend shows a
small "fallback mode" tag so it's not invisible.

**Key points are always extractive, on purpose** — even when the AI summary
path succeeds. The reasoning: a "key point" implies traceability back to
something actually stated in the document, so picking real top-scoring
sentences (rather than an LLM's paraphrase) keeps that contract honest.

**Improvement suggestions are rule-based heuristics, not another AI call** —
average sentence length, passive-voice density, presence of headings, overall
length. This was a deliberate design choice to keep the app usable on a
free-tier API budget (one AI call per document, not two or three). If you
want to upgrade this later to LLM-generated feedback, the swap is contained
entirely inside `suggestImprovements()` in `summaryService.js` — the
controller and frontend don't need to change.

**OCR runs in-process via `tesseract.js`**, not a paid API — it downloads and
caches the English language model on first use, so image uploads never leave
your server and never touch quota.

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env      # fill in MONGO_URI; HF_API_KEY optional
npm run dev                # nodemon, http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env       # VITE_API_URL, only needed for prod builds
npm run dev                 # http://localhost:5173
```

Getting a free `HF_API_KEY`: create an account at huggingface.co →
Settings → Access Tokens → generate a "Read" token. Without one, the app
still works end-to-end using the extractive fallback described above — good
for demoing without any signup at all.

## API

| Method | Route                        | Body                          | Purpose |
|--------|-------------------------------|--------------------------------|---------|
| POST   | `/api/documents/upload`       | multipart `file`               | extract text (PDF parse or OCR) |
| POST   | `/api/documents/:id/summarize`| `{ length: "short/medium/long" }` | generate summary + key points + suggestions |
| GET    | `/api/documents/:id`          | —                               | fetch one document's full record |
| GET    | `/api/documents`              | —                               | recent history (last 20) |

## Deployment

- **Backend** → Render or Railway free tier (both support long-running
  Node processes, which Heroku's newer free tier does not). Set the same
  env vars from `.env.example` in the dashboard.
- **Database** → MongoDB Atlas free M0 cluster; put its connection string
  in `MONGO_URI`.
- **Frontend** → Vercel or Netlify; set `VITE_API_URL` to the deployed
  backend's `/api` URL at build time.

## Things intentionally left simple (and why)

- **No auth.** Nothing here is genuinely private, and adding JWT auth would
  roughly double the surface area without changing the core assignment —
  it's the natural "v2" if you want to extend this (Sudheer, you've already
  built JWT + guest-session flows before in the chatbot project, so this
  would be a fast add if you want the practice).
- **No file persistence.** Uploaded files are deleted right after text
  extraction; only the extracted text is stored. Keeps storage costs at
  zero and sidesteps a whole class of "stale file cleanup" bugs.
- **10MB upload cap / single English OCR model** — reasonable defaults for
  a free-tier demo; both are one-line changes in `middleware/upload.js`
  and `services/ocrService.js` respectively if you need more.
