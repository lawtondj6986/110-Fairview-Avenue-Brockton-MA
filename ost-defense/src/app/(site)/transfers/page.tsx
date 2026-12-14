import type { Metadata } from "next";
import { ContentPageView } from "@/components/content-page";

export const metadata: Metadata = {
  title: "Transfers & Massachusetts Compliance",
  description: "How firearm transfers work at OST Defense: in-person only, Massachusetts LTC/FID verification, ATF Form 4473 and NICS. No firearms are shipped to individuals.",
  alternates: { canonical: "/transfers" },
};

export default function TransfersPage() {
  return <ContentPageView slug="transfers" eyebrow="Compliance" />;
}
