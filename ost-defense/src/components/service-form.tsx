import { submitLead } from "@/app/(site)/actions";
import { ActionForm } from "./action-form";

const LICENSES = [
  ["LTC", "MA License to Carry (LTC)"],
  ["FID", "MA Firearm Identification Card (FID)"],
  ["LAW_ENFORCEMENT", "Law enforcement / agency / FFL"],
  ["OUT_OF_STATE", "Out-of-state resident"],
  ["NONE", "No Massachusetts license"],
] as const;

type Props = {
  kind: "APPOINTMENT" | "SPECIAL_ORDER" | "TRADE_IN";
  defaults: { name: string; email: string; phone: string };
  emailLocked: boolean;
  /** Item the visitor asked to see, when they arrive from a product page. */
  item?: { id: string; name: string } | null;
  /** Pre-selected request type. */
  preset?: string;
  /** Values carried over from the page the visitor came from. */
  prefill?: { make?: string; model?: string; caliber?: string };
};

function Select({ id, name, label, options, required, preset = "" }: { id: string; name: string; label: string; options: readonly string[]; required?: boolean; preset?: string }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <select id={id} name={name} className="input" defaultValue={options.includes(preset) ? preset : ""} required={required}>
        <option value="" disabled={required}>{required ? "Select…" : "No preference"}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

export function ServiceForm({ kind, defaults, emailLocked, item, preset, prefill }: Props) {
  const appt = kind === "APPOINTMENT";
  const trade = kind === "TRADE_IN";
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  return (
    <ActionForm action={submitLead} replaceOnSuccess successTitle={appt ? "Appointment request received" : trade ? "Thank you. We have it." : "Request received"} className="space-y-4">
      <input type="hidden" name="type" value={kind} />
      <input type="hidden" name="subject" value={appt ? "Appointment request" : trade ? "Sell, trade or consign" : "Special order request"} />
      {item && <input type="hidden" name="productId" value={item.id} />}
      <div className="hidden" aria-hidden><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {item && (
        <p className="border-l-2 border-olive bg-panel-2 px-3 py-2 text-sm text-khaki-dim">
          Item to view: <span className="font-semibold text-khaki">{item.name}</span>
        </p>
      )}

      {appt ? (
        <>
          <Select id="sf-purpose" name="d_purpose" label="Purpose of visit" required preset={item ? "View a specific item" : preset} options={["View a specific item", "Browse the case", "Transfer or pickup", "Custom work consultation", "Something else"]} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="sf-date">Preferred day</label>
              <input id="sf-date" name="d_date" type="date" className="input" min={today} required />
            </div>
            <Select id="sf-time" name="d_time" label="Preferred time" options={["Morning", "Midday", "Afternoon", "Evening"]} />
          </div>
        </>
      ) : trade ? (
        <>
          <Select id="sf-kind" name="d_kind" label="What would you like to do?" required preset={preset} options={["Sell outright", "Trade toward something", "Consign", "Sell a collection or estate", "Not sure yet"]} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="sf-make">Make</label>
              <input id="sf-make" name="d_make" className="input" maxLength={80} placeholder="Or “several” for a collection" />
            </div>
            <div>
              <label className="label" htmlFor="sf-model">Model</label>
              <input id="sf-model" name="d_model" className="input" maxLength={80} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="sf-cal">Caliber / gauge</label>
              <input id="sf-cal" name="d_caliber" className="input" maxLength={60} />
            </div>
            <Select id="sf-cond" name="d_condition" label="Condition" options={["New in box, unfired", "Excellent", "Good, honest wear", "Fair, needs attention", "Not sure"]} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select id="sf-count" name="d_count" label="How many firearms?" options={["One", "2 to 5", "6 to 20", "More than 20"]} />
            <Select id="sf-extras" name="d_extras" label="Box, papers, extras" options={["Original box and papers", "Some of it", "Firearm only"]} />
          </div>
          <div>
            <label className="label" htmlFor="sf-asking">What are you hoping to get? (optional)</label>
            <input id="sf-asking" name="d_asking" className="input" maxLength={60} placeholder="A figure, or what you want to trade toward" />
          </div>
        </>
      ) : (
        <>
          <Select id="sf-kind" name="d_kind" label="What do you need?" required preset={preset ?? (prefill?.model ? "Locate a specific firearm" : undefined)} options={["Locate a specific firearm", "Special order a new item", "Custom work or build", "Optic or accessory"]} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="sf-make">Make</label>
              <input id="sf-make" name="d_make" className="input" maxLength={80} defaultValue={prefill?.make} />
            </div>
            <div>
              <label className="label" htmlFor="sf-model">Model</label>
              <input id="sf-model" name="d_model" className="input" maxLength={80} defaultValue={prefill?.model} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="sf-cal">Caliber / gauge</label>
              <input id="sf-cal" name="d_caliber" className="input" maxLength={60} defaultValue={prefill?.caliber} />
            </div>
            <Select id="sf-cond" name="d_condition" label="Condition" options={["New only", "Used is fine", "Either"]} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select id="sf-budget" name="d_budget" label="Budget" options={["Under $1,000", "$1,000 – $2,500", "$2,500 – $5,000", "$5,000 – $10,000", "Over $10,000"]} />
            <Select id="sf-when" name="d_timeline" label="Timeline" options={["As soon as possible", "Within a month", "No rush — the right one"]} />
          </div>
        </>
      )}

      <div>
        <label className="label" htmlFor="sf-message">{appt ? "Notes (optional)" : "Details"}</label>
        <textarea
          id="sf-message"
          name="message"
          className="input"
          maxLength={3000}
          required={!appt}
          minLength={appt ? undefined : 10}
          placeholder={appt ? "Anything we should have ready for you" : trade ? "Year or age, round count, modifications, optics, anything a buyer should know…" : "Configuration, finish, barrel length, optics, must-haves…"}
        />
      </div>

      <div>
        <label className="label" htmlFor="sf-name">Full name</label>
        <input id="sf-name" name="name" className="input" required maxLength={120} autoComplete="name" defaultValue={defaults.name} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="sf-email">Email</label>
          <input id="sf-email" name="email" type="email" className="input" required maxLength={200} autoComplete="email" defaultValue={defaults.email} readOnly={emailLocked} />
        </div>
        <div>
          <label className="label" htmlFor="sf-phone">Phone</label>
          <input id="sf-phone" name="phone" type="tel" className="input" required maxLength={30} autoComplete="tel" defaultValue={defaults.phone} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="sf-license">License you hold</label>
          <select id="sf-license" name="declaredLicense" className="input" defaultValue="" required>
            <option value="" disabled>Select…</option>
            {LICENSES.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="sf-contact">Reach me by</label>
          <select id="sf-contact" name="preferredContact" className="input" defaultValue="phone">
            <option value="phone">Phone</option>
            <option value="email">Email</option>
          </select>
        </div>
      </div>

      <label className="flex gap-3 text-sm text-khaki-dim">
        <input type="checkbox" name="attestedAge" className="check" required />
        <span>I am at least 21 years old and am not prohibited by law from possessing firearms or ammunition.</span>
      </label>
      <p className="text-xs text-muted">
        {trade
          ? "Any figure discussed before we see the firearm is an estimate. An offer is made only after inspection in person. Please do not bring or ship a firearm until staff has confirmed a time with you."
          : appt
          ? "This is a request, not a confirmed appointment. Staff will contact you to confirm the time."
          : "This is a request, not an order. No deposit or payment is taken online, and nothing is ordered until we confirm it can lawfully be transferred to you in person."}
      </p>
      <button type="submit" className="btn btn-primary btn-lg w-full">{appt ? "Request appointment" : trade ? "Send for review" : "Send request"}</button>
    </ActionForm>
  );
}
