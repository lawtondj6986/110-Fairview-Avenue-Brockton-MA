import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { PageHeader } from "@/components/command-ui";
import { getContent } from "@/lib/content";
import { requireStaff } from "@/lib/session";
import { saveContentAction } from "../../actions";

export const metadata: Metadata = { title: "Edit page" };

export default async function EditContent({ params }: { params: Promise<{ slug: string }> }) {
  await requireStaff();
  const { slug } = await params;
  const page = await getContent(slug);
  if (!page) notFound();
  return (
    <>
      <PageHeader title={page.title} eyebrow="Content">
        <Link href="/command/content" className="btn btn-sm btn-outline">← Content</Link>
      </PageHeader>
      <ActionForm action={saveContentAction.bind(null, slug)} className="max-w-4xl space-y-4">
        <div><label className="label" htmlFor="title">Title</label><input id="title" name="title" className="input" required defaultValue={page.title} maxLength={120} /></div>
        <div>
          <label className="label" htmlFor="body">Body</label>
          <textarea id="body" name="body" className="input min-h-[32rem] font-mono text-sm leading-relaxed" required defaultValue={page.body} />
          <p className="mt-1 text-xs text-muted">Formatting: <code>## Heading</code>, <code>### Sub-heading</code>, <code>- list item</code>, <code>**bold**</code>. Blank line between paragraphs. HTML is not interpreted.</p>
        </div>
        {(slug === "transfers" || slug === "privacy" || slug === "terms") && (
          <p className="border-l-2 border-warn bg-panel px-3 py-2 text-sm text-khaki-dim">This page makes legal and compliance statements. Have changes reviewed by counsel before publishing.</p>
        )}
        <button type="submit" className="btn btn-primary">Publish</button>
      </ActionForm>
    </>
  );
}
