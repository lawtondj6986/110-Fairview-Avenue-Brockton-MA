"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function Gallery({ images, name }: { images: { storageKey: string; alt: string }[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const count = images.length;
  const current = images[Math.min(index, count - 1)]!;

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZoom(false);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % count);
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [zoom, count]);

  const arrow = "absolute top-1/2 z-10 inline-flex size-12 -translate-y-1/2 items-center justify-center border border-line-2 bg-ink/80 font-display text-2xl text-khaki hover:border-olive hover:text-white";

  return (
    <div>
      <button
        type="button"
        onClick={() => setZoom(true)}
        aria-label={`Enlarge photo of ${name}`}
        className="group relative block aspect-[4/3] w-full cursor-zoom-in border border-line bg-carbon"
      >
        <Image src={`/media/${current.storageKey}`} alt={current.alt || name} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.03]" />
        <span className="tag tag-neutral absolute right-2 bottom-2 bg-ink/85">{count > 1 ? `${index + 1} / ${count} · ` : ""}Tap to enlarge</span>
      </button>
      {count > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <li key={img.storageKey}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1} of ${count}`}
                aria-current={i === index}
                className={`relative block aspect-square w-full border bg-carbon ${i === index ? "border-olive" : "border-line hover:border-line-2"}`}
              >
                <Image src={`/media/${img.storageKey}`} alt="" fill sizes="120px" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {zoom && (
        <div role="dialog" aria-modal="true" aria-label={`${name} photos`} className="fixed inset-0 z-50 bg-ink/97" onClick={() => setZoom(false)}>
          <div className="relative h-full w-full" onClick={(e) => e.stopPropagation()}>
            <Image src={`/media/${current.storageKey}`} alt={current.alt || name} fill sizes="100vw" className="object-contain p-4 sm:p-12" />
            <button type="button" autoFocus onClick={() => setZoom(false)} className="btn btn-sm btn-outline absolute top-4 right-4 z-10 min-h-11 bg-ink/80">Close</button>
            {count > 1 && (
              <>
                <button type="button" aria-label="Previous photo" className={`${arrow} left-3`} onClick={() => setIndex((i) => (i - 1 + count) % count)}>←</button>
                <button type="button" aria-label="Next photo" className={`${arrow} right-3`} onClick={() => setIndex((i) => (i + 1) % count)}>→</button>
                <p className="absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-sm text-khaki-dim">{index + 1} / {count}</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
