type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "square", strokeLinejoin: "miter", "aria-hidden": true } as const;

export const IconSearch = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
);
export const IconPhone = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>
);
export const IconPin = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
);
export const IconGrid = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>
);
export const IconUser = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
);
export const IconClock = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg>
);
export const IconCheck = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="m4 12.5 5 5L20 6.5" /></svg>
);
export const IconShield = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M12 3 20 6v6c0 4.8-3.4 7.6-8 9-4.6-1.4-8-4.2-8-9V6Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></svg>
);
export const IconClose = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="m5 5 14 14M19 5 5 19" /></svg>
);
export const IconMenu = ({ className = "size-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M3 6h18M3 12h18M3 18h18" /></svg>
);

/** Line-art glyph for a catalog category. Falls back to a reticle. */
export function ItemGlyph({ slug, className = "h-16 w-auto" }: { slug: string; className?: string }) {
  const common = { viewBox: "0 0 96 56", className, fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinejoin: "miter" as const, "aria-hidden": true };
  switch (slug) {
    case "handguns":
      return (
        <svg {...common}>
          <path d="M12 12h62v3h4v9H50l-3 5H36l-6 21H14l7-21h-9Z" />
          <path d="M36 29c0 6 3 9 9 9h3v-9M20 12v-3h4v3M68 12v-3h3v3M16 18h52" />
        </svg>
      );
    case "rifles":
      return (
        <svg {...common}>
          <path d="M3 30 20 22h18l3-4h52v4H62l-3 4H46l-4 14h-7l3-14H22L6 36Z" />
          <path d="M40 12h24M44 12v6M60 12v6M50 26v12h6l-1-12" />
        </svg>
      );
    case "shotguns":
      return (
        <svg {...common}>
          <path d="M3 30 20 21h73v4H60v3H44l-4 13h-7l3-13H22L6 36Z" />
          <path d="M60 28h30v3H60M66 25v6M78 25v6M90 21v-3" />
        </svg>
      );
    case "ammunition":
      return (
        <svg {...common}>
          {[26, 44, 62].map((x) => (
            <g key={x}>
              <path d={`M${x} 48V24c0-8 2-13 5-16 3 3 5 8 5 16v24Z`} />
              <path d={`M${x - 1} 48h12M${x} 26h10`} />
            </g>
          ))}
        </svg>
      );
    case "magazines":
      return (
        <svg {...common}>
          <path d="M36 6h22l8 44H40Z" />
          <path d="M38 16h22M40 26h22M42 36h22M36 6l-2-2h26l-2 2" />
        </svg>
      );
    case "optics-accessories":
      return (
        <svg {...common}>
          <path d="M6 20h18l6 4h36l6-4h18v16H72l-6-4H30l-6 4H6Z" />
          <path d="M42 24v-8h12v8M42 32v6h12v-6M14 20v16M82 20v16" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="48" cy="28" r="18" />
          <path d="M48 4v14M48 38v14M24 28h14M58 28h14" />
        </svg>
      );
  }
}
