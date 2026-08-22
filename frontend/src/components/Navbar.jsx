export default function Navbar() {
  return (
    <header className="border-b border-line">
      <div className="max-w-4xl mx-auto px-6 py-5 flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-700 tracking-tight">Marginalia</span>
          <span className="font-mono text-xs text-ink/50">/ document summary assistant</span>
        </div>
        <span className="font-mono text-xs text-ink/40 hidden sm:block">PDF · OCR · AI</span>
      </div>
    </header>
  );
}
