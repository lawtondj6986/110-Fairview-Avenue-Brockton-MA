import { cache } from "react";
import { DEFAULT_CONTENT } from "./content-defaults";
import { db } from "./db";

export { DEFAULT_CONTENT };

export const CONTENT_SLUGS = Object.keys(DEFAULT_CONTENT);

export const getContent = cache(async (slug: string) => {
  const fallback = DEFAULT_CONTENT[slug];
  if (!fallback) return null;
  const row = await db.contentPage.findUnique({ where: { slug } });
  return row ? { title: row.title, body: row.body, updatedAt: row.updatedAt } : { ...fallback, updatedAt: null };
});
