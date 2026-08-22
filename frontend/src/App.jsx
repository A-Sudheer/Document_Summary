import Navbar from "./components/Navbar";
import FileUpload from "./components/FileUpload";
import SummaryOptions from "./components/SummaryOptions";
import SummaryResult from "./components/SummaryResult";
import LoadingSpinner from "./components/LoadingSpinner";
import { useDocumentUpload } from "./hooks/useDocumentUpload";

export default function App() {
  const { stage, STAGES, document, result, error, upload, summarize, reset } =
    useDocumentUpload();

  return (
    <div className="min-h-screen bg-paper text-ink font-body">
      <Navbar />

      <main className="max-w-2xl mx-auto px-6 py-12">
        {stage === STAGES.IDLE && <FileUpload onFileSelected={upload} />}

        {stage === STAGES.EXTRACTING && (
          <LoadingSpinner label="Reading document — parsing text / running OCR…" />
        )}

        {stage === STAGES.EXTRACTED && (
          <SummaryOptions document={document} onGenerate={summarize} />
        )}

        {stage === STAGES.SUMMARIZING && (
          <LoadingSpinner label="Generating summary…" />
        )}

        {stage === STAGES.DONE && <SummaryResult result={result} onReset={reset} />}

        {stage === STAGES.ERROR && (
          <div className="border border-rust/40 bg-rust/5 rounded-sm p-6 text-center">
            <p className="font-body text-sm text-rust mb-4">{error}</p>
            <button
              onClick={reset}
              className="font-mono text-xs px-3 py-1.5 border border-rust/40 rounded-sm hover:bg-rust/10"
            >
              Try again
            </button>
          </div>
        )}
      </main>

      <footer className="max-w-2xl mx-auto px-6 py-8 text-center">
        <p className="font-mono text-[11px] text-ink/40">
          PDF parsing · Tesseract OCR · Hugging Face summarization (free tier)
        </p>
      </footer>
    </div>
  );
}
