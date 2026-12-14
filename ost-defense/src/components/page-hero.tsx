export function PageHero({ eyebrow, title, lead, children }: { eyebrow: string; title: React.ReactNode; lead?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-carbon">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_0%,#1e2218_0%,transparent_60%)]" aria-hidden />
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-x relative py-10 sm:py-14">
        <p className="rise eyebrow">{eyebrow}</p>
        <h1 className="rise display mt-3 max-w-4xl text-5xl sm:text-6xl" style={{ "--i": 1 } as React.CSSProperties}>{title}</h1>
        <div className="rise rule-red mt-5 w-20" style={{ "--i": 2 } as React.CSSProperties} />
        {lead && <p className="rise mt-5 max-w-2xl text-lg text-khaki-dim" style={{ "--i": 2 } as React.CSSProperties}>{lead}</p>}
        {children}
      </div>
    </header>
  );
}
