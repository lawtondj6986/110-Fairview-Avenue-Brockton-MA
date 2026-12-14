"use client";

import Image from "next/image";
import { useState } from "react";

export function Gallery({ images, name }: { images: { storageKey: string; alt: string }[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[Math.min(index, images.length - 1)]!;
  return (
    <div>
      <div className="relative aspect-[4/3] border border-line bg-carbon">
        <Image src={`/media/${current.storageKey}`} alt={current.alt || name} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-contain p-4" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <li key={img.storageKey}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === index}
                className={`relative block aspect-square w-full border bg-carbon ${i === index ? "border-olive" : "border-line hover:border-line-2"}`}
              >
                <Image src={`/media/${img.storageKey}`} alt="" fill sizes="120px" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
