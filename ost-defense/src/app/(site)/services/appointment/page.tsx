import type { Metadata } from "next";
import { ServicePage } from "@/components/service-page";

export const metadata: Metadata = {
  title: "Request an appointment",
  description: "Request a private appointment at OST Defense in Woburn, Massachusetts to view an item, complete a transfer or discuss custom work.",
  alternates: { canonical: "/services/appointment" },
};

export default async function AppointmentPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const item = (await searchParams).item;
  return (
    <ServicePage
      kind="APPOINTMENT"
      eyebrow="Private appointment"
      title={<>Your time <span className="text-olive">at the counter.</span></>}
      lead="Tell us when you would like to come in and what you want to see. We will have it out and ready."
      itemSlug={typeof item === "string" ? item : undefined}
      steps={[
        ["Pick a day", "Choose the day and part of the day that suits you and tell us why you are visiting."],
        ["We confirm", "Staff contacts you to confirm the time. The appointment is not booked until you hear from us."],
        ["Come in", "Bring your valid Massachusetts license and photo ID. What you asked to see will be waiting."],
      ]}
    />
  );
}
