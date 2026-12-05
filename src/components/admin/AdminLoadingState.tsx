type AdminLoadingStateProps = { label?: string; error?: string; onRetry?: () => void };

export default function AdminLoadingState({ label = "Loading store data…", error, onRetry }: AdminLoadingStateProps) {
  if (error) return (
    <div className="border border-red-900/15 bg-red-50 p-5" role="alert">
      <p className="font-sans text-sm text-red-900">{error}</p>
      {onRetry && <button className="mt-3 border-b border-red-900/40 font-sans text-xs text-red-900" onClick={onRetry} type="button">Try again</button>}
    </div>
  );
  return <div aria-live="polite" className="border border-charcoal/10 bg-ivory px-5 py-8 font-sans text-sm text-charcoal/55">{label}</div>;
}
