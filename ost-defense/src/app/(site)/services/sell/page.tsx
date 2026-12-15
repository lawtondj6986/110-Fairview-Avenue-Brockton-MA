import type { Metadata } from "next";
import { ServicePage } from "@/components/service-page";

export const metadata: Metadata = {
  title: "Sell, trade or consign a firearm",
  description: "Sell a firearm outright, trade it toward a purchase or consign it with OST Defense in Woburn, Massachusetts. Single pieces, collections and estates.",
  alternates: { canonical: "/services/sell" },
};

export default function SellPage() {
  return (
    <ServicePage
      kind="TRADE_IN"
      eyebrow="Sell · Trade · Consign"
      title={<>Good firearms <span className="text-olive">deserve a proper look.</span></>}
      lead="One piece you no longer shoot, a trade toward something better, or a collection that needs a careful home. Tell us what you have."
      steps={[
        ["Tell us what you have", "Make, model, condition and what came with it. For a collection, a rough count is enough to start."],
        ["We arrange a look", "Staff contacts you to set a time. Please do not bring or ship anything until that is confirmed."],
        ["Inspection and offer", "We examine it in person and tell you plainly what we can offer: a purchase, trade value or consignment terms."],
        ["Paperwork done right", "If you accept, the transaction is completed at our counter and recorded as federal and Massachusetts law require."],
      ]}
    />
  );
}
