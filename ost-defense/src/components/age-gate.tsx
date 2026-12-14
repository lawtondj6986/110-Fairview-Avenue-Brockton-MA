"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { confirmAgeAction } from "@/app/(site)/actions";

// Sign-in and legal pages stay reachable without the gate.
const EXEMPT = ["/login", "/forgot-password", "/reset-password", "/verify-email", "/legal"];

/**
 * Age acknowledgement. This is a courtesy gate, not identity verification:
 * age and license are verified in person, against government ID, before any
 * transfer. The page content stays in the DOM so search engines can index it.
 */
export function AgeGate() {
  const pathname = usePathname();
  const dismissed = EXEMPT.some((p) => pathname.startsWith(p));
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (dismissed) return;
    confirmRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [dismissed]);

  if (dismissed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/95 p-4 backdrop-blur-sm"
    >
      <div className="panel w-full max-w-lg border-line-2 p-6 sm:p-8">
        <p className="eyebrow">Age acknowledgement</p>
        <h2 id="age-gate-title" className="display mt-2 text-3xl">
          Adults only
        </h2>
        <div className="rule-red mt-4" />
        <p className="mt-5 text-khaki-dim">
          This site lists firearms, ammunition and related products. You must be at least 18 years old to enter, and at
          least 21 to purchase a handgun. Age, identity and licensing are verified in person before any transfer.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <form action={confirmAgeAction} className="flex flex-1">
            <button ref={confirmRef} type="submit" className="btn btn-primary flex-1">
              I am 18 or older
            </button>
          </form>
          <a href="https://www.google.com" rel="noreferrer" className="btn btn-outline flex-1">
            Leave site
          </a>
        </div>
      </div>
    </div>
  );
}
