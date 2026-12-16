"use client";

import Link from "next/link";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-x flex flex-col items-center gap-5 py-24 text-center">
      <p className="eyebrow text-signal">Something went wrong</p>
      <h1 className="display text-4xl sm:text-5xl">That did not load.</h1>
      <p className="max-w-md text-khaki-dim">The problem is on our side, not yours. Try again, or call the shop and we will help you directly.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary">Try again</button>
        <Link href="/catalog" className="btn btn-outline">Catalog</Link>
        <Link href="/contact" className="btn btn-outline">Contact</Link>
      </div>
    </div>
  );
}
