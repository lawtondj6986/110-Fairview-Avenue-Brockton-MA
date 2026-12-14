import Link from "next/link";
import { ShieldMark } from "@/components/brand";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-24 text-center">
      <ShieldMark className="h-20 w-auto opacity-60" />
      <p className="eyebrow text-signal">404</p>
      <h1 className="display text-4xl">Not on the shelf</h1>
      <p className="max-w-md text-khaki-dim">That page does not exist, or the item is no longer listed.</p>
      <div className="flex gap-3">
        <Link href="/catalog" className="btn btn-primary">Catalog</Link>
        <Link href="/" className="btn btn-outline">Home</Link>
      </div>
    </main>
  );
}
