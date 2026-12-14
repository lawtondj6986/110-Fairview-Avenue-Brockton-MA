export function AuthShell({ eyebrow, title, children, footer }: { eyebrow: string; title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="container-x flex justify-center py-14">
      <div className="w-full max-w-md">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-2 text-4xl">{title}</h1>
        <div className="rule-red mt-4" />
        <div className="panel mt-6 p-5 sm:p-6">{children}</div>
        {footer && <div className="mt-4 text-sm text-khaki-dim">{footer}</div>}
      </div>
    </div>
  );
}
