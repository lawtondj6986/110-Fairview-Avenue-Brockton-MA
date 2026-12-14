import type { Metadata } from "next";
import { ContentPageView } from "@/components/content-page";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return <ContentPageView slug="about" eyebrow="The shop" />;
}
