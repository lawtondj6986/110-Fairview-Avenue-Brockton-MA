"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { FormState } from "@/lib/validation";

type Props = {
  action: (formData: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
  /** Clear the fields after a successful submit (e.g. reply boxes). */
  resetOnSuccess?: boolean;
  /** Replace the whole form with the success message (e.g. public lead forms). */
  replaceOnSuccess?: boolean;
  /** Ask before submitting (destructive actions). */
  confirm?: string;
  successTitle?: string;
};

/**
 * Thin client wrapper around a Server Action.
 * The action is invoked explicitly (not via the `action` prop) so that a
 * validation error does not wipe what the user typed.
 */
export function ActionForm({ action, children, className, resetOnSuccess, replaceOnSuccess, confirm, successTitle }: Props) {
  const ref = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    form.querySelectorAll<HTMLElement>("[name]").forEach((el) => {
      const name = el.getAttribute("name") ?? "";
      if (state.errors?.[name]) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    });
  }, [state]);

  if (replaceOnSuccess && state.ok) {
    return (
      <div className="border border-ok/40 bg-panel-2 p-5" role="status">
        <p className="eyebrow text-ok">{successTitle ?? "Received"}</p>
        {state.reference && (
          <p className="mt-2 font-mono text-2xl tracking-widest text-khaki">{state.reference}</p>
        )}
        <p className="mt-2 text-khaki-dim">{state.message}</p>
      </div>
    );
  }

  const errorList = state.errors ? Object.values(state.errors) : [];

  return (
    <form
      ref={ref}
      className={className}
      aria-busy={pending}
      data-pending={pending || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        if (confirm && !window.confirm(confirm)) return;
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          try {
            const result = await action(fd);
            setState(result ?? {});
            if (result?.ok && resetOnSuccess) ref.current?.reset();
          } catch (err) {
            // Redirects thrown by the action must propagate to the router.
            if (err && typeof err === "object" && "digest" in err && String((err as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw err;
            setState({ ok: false, message: "Something went wrong. Please try again." });
          }
        });
      }}
    >
      {children}
      {(state.message || errorList.length > 0) && (
        <div
          role={state.ok ? "status" : "alert"}
          className={`col-span-full basis-full border px-3 py-2 text-sm ${state.ok ? "border-ok/40 text-ok" : "border-signal/60 text-[#f0a3a6]"}`}
        >
          {state.message && <p className="whitespace-pre-line">{state.message}</p>}
          {!state.ok && errorList.length > 0 && (
            <ul className="mt-1 list-disc pl-5">
              {errorList.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
