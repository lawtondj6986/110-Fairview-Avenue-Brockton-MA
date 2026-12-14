import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/command-ui";
import { CONTENT_SLUGS, DEFAULT_CONTENT } from "@/lib/content";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { requireStaff } from "@/lib/session";

export const metadata: Metadata = { title: "Content" };
const PATHS: Record<string, string> = { about: "/about", transfers: "/transfers", privacy: "/legal/privacy", terms: "/legal/terms" };

export default async function ContentIndex() {
  await requireStaff();
  const rows = await db.contentPage.findMany();
  return (
    <>
      <PageHeader title="Content" eyebrow="Site pages" />
      <p className="mb-4 max-w-3xl text-sm text-khaki-dim">Homepage headline, hours and the announcement bar are under Settings. Product copy is edited on each product.</p>
      <ul className="panel divide-y divide-line">
        {CONTENT_SLUGS.map((slug) => {
          const row = rows.find((r) => r.slug === slug);
          return (
            <li key={slug} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="display text-xl">{row?.title ?? DEFAULT_CONTENT[slug]!.title}</p>
                <p className="text-xs text-muted">{PATHS[slug]} · {row ? `updated ${formatDateTime(row.updatedAt)}` : "using built-in copy"}</p>
              </div>
              <div className="flex gap-2">
                <Link href={PATHS[slug]!} target="_blank" className="btn btn-sm btn-outline">View</Link>
                <Link href={`/command/content/${slug}`} className="btn btn-sm btn-primary">Edit</Link>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
