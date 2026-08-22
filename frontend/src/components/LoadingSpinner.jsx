// A "scanning" motif: a horizontal line sweeps down a document silhouette.
// Ties the loading state visually to what's actually happening —
// reading through a page — rather than a generic spinner.
export default function LoadingSpinner({ label }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-4">
      <div className="relative w-24 h-32 border border-ink/20 bg-white overflow-hidden">
        <div className="absolute inset-x-0 top-2 h-1.5 bg-line" />
        <div className="absolute inset-x-2 top-6 h-1 bg-line" />
        <div className="absolute inset-x-2 top-9 h-1 bg-line" />
        <div className="absolute inset-x-2 top-12 h-1 bg-line" />
        <div className="absolute inset-x-2 top-16 h-1 w-2/3 bg-line" />
        <div className="absolute left-0 right-0 h-6 bg-rust/15 border-y border-rust/40 animate-scan" />
      </div>
      <p className="font-mono text-xs text-ink/60 tracking-wide">{label}</p>
    </div>
  );
}
