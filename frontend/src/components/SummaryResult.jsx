import { useState } from "react";

const TABS = [
  { id: "summary", label: "Summary" },
  { id: "keyPoints", label: "Key points" },
  { id: "improvements", label: "Improve" },
];

export default function SummaryResult({ result, onReset }) {
  const [tab, setTab] = useState("summary");
  const [copied, setCopied] = useState(false);

  const copyText =
    tab === "summary"
      ? result.summary
      : tab === "keyPoints"
      ? result.keyPoints.join("\n")
      : result.improvementSuggestions.join("\n");

  const handleCopy = () => {
    navigator.clipboard.writeText(copyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="paper-texture border border-line rounded-sm p-6">
      <div className="flex items-center justify-between mb-5 border-b border-line pb-3">
        <div className="flex gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`font-mono text-xs px-3 py-1.5 rounded-sm transition-colors
                ${tab === t.id ? "bg-ink text-paper" : "text-ink/60 hover:bg-line/50"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {result.summaryMethod === "extractive-fallback" && (
          <span className="font-mono text-[10px] text-ink/40" title="No HF_API_KEY set — using the built-in extractive fallback">
            fallback mode
          </span>
        )}
      </div>

      {tab === "summary" && (
        <p className="font-body leading-relaxed text-[15px]">{result.summary}</p>
      )}

      {tab === "keyPoints" && (
        <ul className="space-y-3">
          {result.keyPoints.map((point, i) => (
            <li key={i} className="flex gap-3 items-start">
              <span className="mt-1 w-1.5 h-1.5 rounded-full bg-rust shrink-0" />
              <span className="font-body text-[15px] leading-relaxed">{point}</span>
            </li>
          ))}
        </ul>
      )}

      {tab === "improvements" && (
        <ul className="space-y-3">
          {result.improvementSuggestions.map((s, i) => (
            <li key={i} className="flex gap-3 items-start">
              <span className="font-mono text-xs text-moss mt-0.5 shrink-0">{`0${i + 1}`}</span>
              <span className="font-body text-[15px] leading-relaxed">{s}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-between items-center mt-6 pt-4 border-t border-line">
        <button onClick={onReset} className="font-mono text-xs text-ink/50 hover:text-ink">
          ← summarize another document
        </button>
        <button
          onClick={handleCopy}
          className="font-mono text-xs px-3 py-1.5 border border-ink/30 rounded-sm hover:border-ink"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
