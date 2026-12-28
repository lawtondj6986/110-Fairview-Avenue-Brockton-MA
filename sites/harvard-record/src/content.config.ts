import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { curly } from './lib/text';

const links = z.array(z.object({ label: z.string(), url: z.string().url() })).default([]);

/** Plain-language definitions of terms used on the site. */
const glossary = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/glossary' }),
  schema: z.object({
    term: z.string().transform(curly),
    short: z.string().max(240).transform(curly),
    category: z.enum([
      'Law and compliance',
      'Campus safety',
      'Fundraising and development',
      'University governance',
      'Genetics and biomedical research',
      'Research ethics',
      'Records and sourcing',
      'Legal procedure',
    ]),
    aliases: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    links,
    /** Date on which every checkable statement was compared with an official text. */
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
});

/** Explainers on statutes and regulations that set the boundaries of the record. */
const law = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/law' }),
  schema: z.object({
    title: z.string().transform(curly),
    /** A shorter title for the page's <title> element only, when the one above is too long to be shown whole in a search result. */
    metaTitle: z.string().max(60).transform(curly).optional(),
    citation: z.string(),
    short: z.string().max(280).transform(curly),
    jurisdiction: z.enum(['Federal', 'Massachusetts', 'Other']),
    enforcedBy: z.string().transform(curly),
    links,
    /** Date on which every checkable statement was compared with the statute or regulation text. */
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    /** Date the explainer was added, when later than 21 November 2026, the date of the first set. Used in the page's structured data, which gives no date before site.publicSince. */
    published: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
});

/** Practical guides: evaluating an institution, reading documents, research methods, templates. */
const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string().transform(curly),
    /** A shorter title for the page's <title> element only, when the one above is too long to be shown whole in a search result. */
    metaTitle: z.string().max(60).transform(curly).optional(),
    description: z.string().max(280).transform(curly),
    /** A shorter description for search results and link previews, when the one above is too long to be shown whole. */
    metaDescription: z.string().max(247).transform(curly).optional(),
    audience: z.enum(['Prospective students', 'Students', 'Alumni', 'Researchers', 'Everyone']),
    series: z.enum(['Course', 'Primers', 'Evaluating an institution', 'Reading documents', 'Research methods', 'Worked examples', 'Templates']),
    order: z.number().default(50),
    /** Date on which every checkable statement was compared with an official text. */
    checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    /** Date the guide was added, when later than 21 November 2026, the date of the first set. Used in the page's structured data, which gives no date before site.publicSince. */
    published: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  }),
});

export const collections = { glossary, law, guides };
