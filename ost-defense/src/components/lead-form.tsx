"use client";

import { useState } from "react";
import { submitLead } from "@/app/(site)/actions";
import { ActionForm } from "./action-form";

type Props = {
  productId: string;
  regulated: boolean;
  firearm: boolean;
  hold: { allowed: boolean; reason?: string };
  defaults: { name: string; email: string; phone: string };
  emailLocked: boolean;
};

const LICENSES = [
  ["LTC", "MA License to Carry (LTC)"],
  ["FID", "MA Firearm Identification Card (FID)"],
  ["LAW_ENFORCEMENT", "Law enforcement / agency / FFL"],
  ["OUT_OF_STATE", "Out-of-state resident"],
  ["NONE", "No Massachusetts license"],
] as const;

export function LeadForm({ productId, regulated, firearm, hold, defaults, emailLocked }: Props) {
  const [mode, setMode] = useState<"HOLD" | "INQUIRY">(hold.allowed ? "HOLD" : "INQUIRY");
  const isHold = mode === "HOLD";

  const tab = (m: "HOLD" | "INQUIRY", label: string, disabled = false) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === m}
      disabled={disabled}
      onClick={() => setMode(m)}
      className={`font-display flex-1 border-b-2 px-3 py-3 text-lg font-semibold uppercase tracking-[0.14em] transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        mode === m ? "border-signal text-khaki" : "border-line text-muted hover:text-khaki"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="panel scroll-mt-24" id="request">
      <div role="tablist" aria-label="Request type" className="flex">
        {tab("HOLD", regulated ? "Request Hold" : "Reserve for Pickup", !hold.allowed)}
        {tab("INQUIRY", "Inquire")}
      </div>
      <div className="p-4 sm:p-5">
        {!hold.allowed && hold.reason && (
          <p className="mb-4 border-l-2 border-warn bg-panel-2 px-3 py-2 text-sm text-khaki-dim">
            <span className="font-semibold text-warn">Holds unavailable. </span>
            {hold.reason}
          </p>
        )}
        <p className="mb-4 text-sm text-muted">
          {isHold
            ? "A hold request is not a purchase and no payment is taken. Staff will contact you to confirm."
            : "Ask about availability, specifications, pricing or eligibility. We reply during business hours."}
        </p>
        <ActionForm key={mode} action={submitLead} replaceOnSuccess successTitle={isHold ? "Hold request received" : "Inquiry received"} className="space-y-4">
          <input type="hidden" name="type" value={mode} />
          <input type="hidden" name="productId" value={productId} />
          <div className="hidden" aria-hidden>
            <label>
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <div>
            <label className="label" htmlFor="lf-name">Full name</label>
            <input id="lf-name" name="name" className="input" required maxLength={120} autoComplete="name" defaultValue={defaults.name} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="lf-email">Email</label>
              <input id="lf-email" name="email" type="email" className="input" required maxLength={200} autoComplete="email" defaultValue={defaults.email} readOnly={emailLocked} />
            </div>
            <div>
              <label className="label" htmlFor="lf-phone">Phone{isHold ? "" : " (optional)"}</label>
              <input id="lf-phone" name="phone" type="tel" className="input" required={isHold} maxLength={30} autoComplete="tel" defaultValue={defaults.phone} />
            </div>
          </div>
          {regulated && (
            <div>
              <label className="label" htmlFor="lf-license">License you hold{isHold ? "" : " (optional)"}</label>
              <select id="lf-license" name="declaredLicense" className="input" required={isHold} defaultValue="">
                <option value="" disabled={isHold}>Select…</option>
                {LICENSES.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
              <p className="mt-1 text-xs text-muted">Do not send license numbers. Your license is verified in person.</p>
            </div>
          )}
          <div>
            <label className="label" htmlFor="lf-contact">Preferred contact</label>
            <select id="lf-contact" name="preferredContact" className="input" defaultValue="email">
              <option value="email">Email</option>
              <option value="phone">Phone</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="lf-message">{isHold ? "Notes (optional)" : "Your question"}</label>
            <textarea id="lf-message" name="message" className="input" maxLength={4000} required={!isHold} placeholder={isHold ? "Preferred pickup day, questions…" : ""} />
          </div>
          {regulated && (
            <label className="flex gap-3 text-sm text-khaki-dim">
              <input type="checkbox" name="attestedAge" className="check" required />
              <span>
                I am at least {firearm ? "21 years old (18 for rifles and shotguns where my license permits)" : "18 years old"} and am
                not prohibited by law from possessing firearms or ammunition.
              </span>
            </label>
          )}
          {regulated && isHold && (
            <label className="flex gap-3 text-sm text-khaki-dim">
              <input type="checkbox" name="attestedInPerson" className="check" required />
              <span>
                I understand this item will not be shipped. I must appear in person at OST Defense in Woburn, MA with my
                valid license and complete all required paperwork and background checks before any transfer.
              </span>
            </label>
          )}
          <button type="submit" className="btn btn-primary w-full">
            {isHold ? "Submit hold request" : "Send inquiry"}
          </button>
        </ActionForm>
      </div>
    </div>
  );
}
