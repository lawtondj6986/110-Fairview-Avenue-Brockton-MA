import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { Markdown } from "./markdown";

export async function ContentPageView({ slug, eyebrow }: { slug: string; eyebrow: string }) {
  const page = await getContent(slug);
  if (!page) notFound();
  return (
    <article className="container-x max-w-3xl py-12">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display mt-2 text-5xl">{page.title}</h1>
      <div className="rule-red mt-5 mb-8" />
      <Markdown source={page.body} />
      {page.updatedAt && <p className="mt-10 border-t border-line pt-4 text-xs text-muted">Last updated {formatDate(page.updatedAt)}</p>}
    </article>
  );
}
