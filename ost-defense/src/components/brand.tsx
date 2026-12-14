import Link from "next/link";

/** Vector rendition of the OST Defense shield: chevrons behind a crosshair, red index line. */
export function ShieldMark({ className = "h-10 w-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 140" className={className} role="img" aria-label="OST Defense shield">
      <path d="M60 4 113 23v55c0 31-24 49-53 59C31 127 7 109 7 78V23Z" fill="#3d3f2e" />
      <path d="M60 12 105 28v50c0 26-20 42-45 51-25-9-45-25-45-51V28Z" fill="#090a08" stroke="#8f9068" strokeWidth="2" />
      <g fill="none" stroke="#7d7f5a" strokeWidth="9" strokeLinejoin="miter">
        <path d="M24 44 60 72l36-28" />
        <path d="M26 66 60 92l34-26" opacity=".75" />
        <path d="M32 87 60 108l28-21" opacity=".5" />
      </g>
      <g fill="none" stroke="#a3a47c" strokeWidth="2">
        <circle cx="60" cy="68" r="23" />
        <path d="M60 36v16M60 84v16M28 68h16M76 68h16" />
        <path d="M56 41h8M56 95h8M33 64v8M87 64v8" strokeWidth="1.5" />
      </g>
      <path d="M48 68h24" stroke="#d0262d" strokeWidth="2.5" />
    </svg>
  );
}

export function Lockup({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="group flex items-center gap-3" aria-label="OST Defense — home">
      <ShieldMark className={compact ? "h-9 w-auto" : "h-11 w-auto"} />
      <span className="flex flex-col">
        <span className={`display text-olive transition-colors group-hover:text-khaki ${compact ? "text-xl" : "text-2xl sm:text-[1.7rem]"} tracking-[0.12em]`}>
          OST Defense
        </span>
        <span className="mt-1 h-0.5 w-full bg-signal" aria-hidden />
      </span>
    </Link>
  );
}
