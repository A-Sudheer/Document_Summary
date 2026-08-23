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

**Key points** — even when the AI summary
path succeeds. The reasoning: a "key point" implies traceability back to
something actually stated in the document, so picking real top-scoring
sentences (rather than an LLM's paraphrase) keeps that contract honest.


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

## API

| Method | Route                        | Body                          | Purpose |
|--------|-------------------------------|--------------------------------|---------|
| POST   | `/api/documents/upload`       | multipart `file`               | extract text (PDF parse or OCR) |
| POST   | `/api/documents/:id/summarize`| `{ length: "short/medium/long" }` | generate summary + key points + suggestions |
| GET    | `/api/documents/:id`          | —                               | fetch one document's full record |
| GET    | `/api/documents`              | —                               | recent history (last 20) |
