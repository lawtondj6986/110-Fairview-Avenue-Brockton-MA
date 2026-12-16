"use client";

export default function CommandError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="panel max-w-xl p-6">
      <p className="eyebrow text-signal">Error</p>
      <h1 className="display mt-2 text-3xl">This page failed to load.</h1>
      <p className="mt-3 text-sm text-khaki-dim">Nothing was changed. Try again; if it keeps happening, note the reference below.</p>
      {error.digest && <p className="mt-3 font-mono text-xs text-muted">Reference: {error.digest}</p>}
      <button type="button" onClick={reset} className="btn btn-primary mt-5">Try again</button>
    </div>
  );
}
