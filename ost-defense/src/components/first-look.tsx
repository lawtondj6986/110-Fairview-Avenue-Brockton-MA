import { subscribeAction } from "@/app/(site)/subscribe-actions";
import { INTERESTS } from "@/lib/subscribers";
import { ActionForm } from "./action-form";

/** Sign-up band for the new-arrivals list. */
export function FirstLook({ source }: { source: string }) {
  return (
    <section className="relative overflow-hidden border-y border-line bg-carbon" aria-labelledby="fl-h">
      <div className="keylight pointer-events-none absolute inset-0" aria-hidden />
      <div className="container-x relative grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow flex items-center gap-3"><span className="inline-block h-px w-8 bg-signal" aria-hidden />The First Look list</p>
          <h2 id="fl-h" className="display mt-4 text-4xl leading-[0.98] sm:text-6xl">
            <span className="metal">The best pieces</span> <span className="metal-olive">rarely reach the website.</span>
          </h2>
          <p className="mt-5 max-w-xl text-lg text-khaki-dim">
            Join the list and hear about notable arrivals before they are listed. A short note when something is worth it. No weekly sales email.
          </p>
        </div>
        <div className="panel p-5 sm:p-7">
          <ActionForm action={subscribeAction} replaceOnSuccess successTitle="You are on the list" className="space-y-4">
            <input type="hidden" name="source" value={source} />
            <div className="hidden" aria-hidden><label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="fl-email">Email</label>
                <input id="fl-email" name="email" type="email" className="input" required maxLength={200} autoComplete="email" />
              </div>
              <div>
                <label className="label" htmlFor="fl-name">Name (optional)</label>
                <input id="fl-name" name="name" className="input" maxLength={120} autoComplete="name" />
              </div>
            </div>
            <fieldset>
              <legend className="label">Tell me about (optional)</legend>
              <div className="mt-1 flex flex-wrap gap-2">
                {INTERESTS.map((i) => (
                  <label key={i} className="chip cursor-pointer has-checked:border-olive has-checked:text-khaki">
                    <input type="checkbox" name="interest" value={i} className="check" />
                    {i}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="flex gap-3 text-sm text-khaki-dim">
              <input type="checkbox" name="attestedAge" className="check" required />
              <span>I am at least 21 years old and want to receive email from OST Defense about new arrivals.</span>
            </label>
            <button type="submit" className="btn btn-primary btn-lg w-full">Join the list</button>
            <p className="text-xs text-muted">Unsubscribe at any time with the link in every email. We do not share your address.</p>
          </ActionForm>
        </div>
      </div>
    </section>
  );
}
