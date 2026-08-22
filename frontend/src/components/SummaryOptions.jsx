import { useState } from "react";

const OPTIONS = [
  { value: "short", label: "Short", hint: "~3 sentences" },
  { value: "medium", label: "Medium", hint: "~6 sentences" },
  { value: "long", label: "Long", hint: "~10 sentences" },
];

export default function SummaryOptions({ document, onGenerate }) {
  const [length, setLength] = useState("medium");

  return (
    <div className="paper-texture border border-line rounded-sm p-6">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="font-display text-lg">{document.originalName}</h2>
        <span className="font-mono text-xs text-ink/50">{document.wordCount} words extracted</span>
      </div>

      <p className="font-body text-sm text-ink/70 mb-6 leading-relaxed">
        {document.textPreview}
        {document.textPreview?.length >= 400 && "…"}
      </p>

      <fieldset className="mb-6">
        <legend className="font-mono text-xs text-ink/50 mb-2 uppercase tracking-wide">
          Summary length
        </legend>
        <div className="flex gap-2">
          {OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setLength(opt.value)}
              className={`flex-1 border rounded-sm px-3 py-3 text-left transition-colors
                ${
                  length === opt.value
                    ? "border-indigo bg-indigo/5"
                    : "border-line hover:border-indigo/40"
                }`}
            >
              <div className="font-body text-sm font-medium">{opt.label}</div>
              <div className="font-mono text-xs text-ink/50">{opt.hint}</div>
            </button>
          ))}
        </div>
      </fieldset>

      <button
        onClick={() => onGenerate(length)}
        className="w-full bg-indigo text-paper font-body font-medium py-3 rounded-sm hover:bg-indigo-light transition-colors"
      >
        Generate summary
      </button>
    </div>
  );
}
