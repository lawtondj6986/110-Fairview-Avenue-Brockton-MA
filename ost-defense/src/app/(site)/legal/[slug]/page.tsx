import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content-page";
import { getContent } from "@/lib/content";

const LEGAL = ["privacy", "terms"];
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!LEGAL.includes(slug)) return {};
  const page = await getContent(slug);
  return { title: page?.title, alternates: { canonical: `/legal/${slug}` } };
}

export default async function LegalPage({ params }: Props) {
  const { slug } = await params;
  if (!LEGAL.includes(slug)) notFound();
  return <ContentPageView slug={slug} eyebrow="Legal" />;
}
