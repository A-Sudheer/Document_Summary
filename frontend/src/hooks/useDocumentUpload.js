import { useState, useCallback } from "react";
import { uploadDocument, summarizeDocument, extractErrorMessage } from "../services/api";

// Encapsulates the two-phase flow (extract -> summarize) as a small
// state machine so components stay purely presentational.
const STAGES = {
  IDLE: "idle",
  EXTRACTING: "extracting",
  EXTRACTED: "extracted",
  SUMMARIZING: "summarizing",
  DONE: "done",
  ERROR: "error",
};

export function useDocumentUpload() {
  const [stage, setStage] = useState(STAGES.IDLE);
  const [progress, setProgress] = useState(0);
  const [document, setDocument] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const upload = useCallback(async (file) => {
    setStage(STAGES.EXTRACTING);
    setError(null);
    setProgress(0);
    try {
      const data = await uploadDocument(file, setProgress);
      setDocument(data);
      setStage(STAGES.EXTRACTED);
    } catch (err) {
      setError(extractErrorMessage(err));
      setStage(STAGES.ERROR);
    }
  }, []);

  const summarize = useCallback(
    async (length) => {
      if (!document) return;
      setStage(STAGES.SUMMARIZING);
      setError(null);
      try {
        const data = await summarizeDocument(document.documentId, length);
        setResult(data);
        setStage(STAGES.DONE);
      } catch (err) {
        setError(extractErrorMessage(err));
        setStage(STAGES.ERROR);
      }
    },
    [document]
  );

  const reset = useCallback(() => {
    setStage(STAGES.IDLE);
    setDocument(null);
    setResult(null);
    setError(null);
    setProgress(0);
  }, []);

  return { stage, STAGES, progress, document, result, error, upload, summarize, reset };
}
