import type { Metadata } from "next";
import { ServicePage } from "@/components/service-page";

export const metadata: Metadata = {
  title: "Special orders & custom work",
  description: "Ask OST Defense to locate a specific firearm, place a special order or discuss custom work. Licensed manufacturer and dealer in Woburn, Massachusetts.",
  alternates: { canonical: "/services/special-order" },
};

export default async function SpecialOrderPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const custom = sp.kind === "custom";
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).slice(0, 80) : undefined);
  return (
    <ServicePage
      kind="SPECIAL_ORDER"
      prefill={{ make: one("make"), model: one("model"), caliber: one("caliber") }}
      preset={custom ? "Custom work or build" : undefined}
      eyebrow="Special order · Locate · Custom work"
      title={<>Tell us <span className="text-olive">exactly what you want.</span></>}
      lead="A particular make and model, a configuration you cannot find, or work built to your specification. Describe it and we will take it from there."
      steps={[
        ["Describe it", "Make, model, caliber, condition and budget. The more specific you are, the faster we can answer."],
        ["Legality first", "We check that it can lawfully be transferred to you in Massachusetts before anything else."],
        ["Quote", "We come back with availability, price and timing. Nothing is ordered or built until you approve."],
        ["Transfer", "When it arrives, you complete the paperwork and background check in person at our counter."],
      ]}
    />
  );
}
