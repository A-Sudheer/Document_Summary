import { useState, useCallback, useRef } from "react";

const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg"];
const MAX_SIZE_MB = 10;

export default function FileUpload({ onFileSelected }) {
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const inputRef = useRef(null);

  const validateAndSelect = useCallback(
    (file) => {
      if (!file) return;
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setValidationError("Unsupported format. Upload a PDF, PNG, or JPG.");
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setValidationError(`File is larger than ${MAX_SIZE_MB}MB.`);
        return;
      }
      setValidationError(null);
      onFileSelected(file);
    },
    [onFileSelected]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      validateAndSelect(e.dataTransfer.files?.[0]);
    },
    [validateAndSelect]
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`paper-texture border-2 border-dashed rounded-sm px-8 py-16 text-center cursor-pointer transition-colors
          ${isDragging ? "border-rust bg-rust/5" : "border-line hover:border-indigo/50"}`}
      >
        <p className="font-display text-xl mb-2">Drop a document here</p>
        <p className="font-body text-sm text-ink/60 mb-4">
          or click to choose a file — PDF, PNG, or JPG, up to {MAX_SIZE_MB}MB
        </p>
        <span className="inline-block font-mono text-xs px-3 py-1.5 border border-ink/30 rounded-sm">
          Choose file
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg"
          className="hidden"
          onChange={(e) => validateAndSelect(e.target.files?.[0])}
        />
      </div>
      {validationError && (
        <p className="mt-3 text-sm text-rust font-mono">{validationError}</p>
      )}
    </div>
  );
}
