#!/usr/bin/env node
/**
 * Drafts one right-of-reply letter per person or body named on the site,
 * into docs/right-of-reply/. Each letter quotes exactly what the site says
 * about the recipient (from the named index and the claim ledger), invites a
 * correction or a response, and says what will happen to a reply.
 *
 *   node scripts/right-of-reply.mjs                 writes docs/right-of-reply/ (and clears it first)
 *   node scripts/right-of-reply.mjs --out <folder>  writes the same files to another folder, to read a sample
 *                                                   without touching docs/; the folder must be new or empty
 *
 * Which address the letters give is decided when the script runs, not by editing it:
 *   - by default the letters say that the site is online at a preview address ahead of its launch on its own
 *     domain, and give every page at the preview address, which is the one a recipient can open today;
 *   - once the domain in src/config.ts resolves to the site, set `domainLive: true` there (or, for one run, use
 *     --domain-live or the environment variable SITE_DOMAIN_LIVE=1) and the letters give the domain only and do
 *     not mention a preview:
 *       node scripts/right-of-reply.mjs --domain-live
 *       SITE_DOMAIN_LIVE=1 npm run right-of-reply
 * The contact line follows src/config.ts in the same way: while `correctionsEmail` is empty a letter promises
 * no address and asks for a reply to the address it was sent from; once it is set the letter prints it.
 *
 * These are DRAFTS for a person to review, address and send. Nothing is sent
 * by this script. Regenerate after any change to the ledger or named index,
 * and never send a letter whose statements have not yet been verified against
 * their sources: check first, then write to people.
 */
import { writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const defaultOut = join(root, 'docs', 'right-of-reply');
const outArg = process.argv.indexOf('--out');
const outDir = outArg === -1 ? defaultOut : resolve(process.argv[outArg + 1] ?? '');

/** The host's own address for the production deployment: where the site can be read before the domain resolves. */
export const PREVIEW_ADDRESS = 'https://harvard-public-record.vercel.app';
/**
 * True when the domain in src/config.ts is live: `site.domainLive` is true there, or the caller says so with the
 * flag --domain-live or with SITE_DOMAIN_LIVE set to 1, true or yes. The setting is the lasting one: once it is
 * true, a plain run can no longer write letters that speak of a preview address.
 */
export const domainIsLive = (argv = process.argv, env = process.env, config = site) =>
  config.domainLive === true || argv.includes('--domain-live') || /^(1|true|yes)$/i.test(env.SITE_DOMAIN_LIVE ?? '');
const { site } = await import('../src/config.ts');
/** The preview address while the domain is not live, and null once it is. */
export const PREVIEW_URL = domainIsLive() ? null : PREVIEW_ADDRESS;

const { named, roleLabels } = await import('../src/data/named.ts');
const { claims } = await import('../src/data/claims.ts');
const { sources } = await import('../src/data/sources.ts');
const { states } = await import('../src/data/grades.ts');
const { responseSearchedLine } = await import('../src/lib/named-response.ts');

const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Named under another role in the index, but a body and not a person. */
const BODIES = new Set(['Debra and Leon Black Family Foundation', 'Pablo Torre Finds Out']);
const byId = new Map(claims.map((c) => [c.id, c]));

/** People who cannot be written to, with the reason recorded in the index instead of a letter. */
const NO_LETTER = { 'Jeffrey Epstein': 'Deceased (2019). No letter is drafted. Consider whether the estate should be offered a reply on the U.S. Virgin Islands material.',
  'Henry A. Rosovsky': 'Deceased (2022, as his entry records). No letter is drafted.',
  'David R. Gergen': 'Deceased (the Crimson, 18 June 2026: he “died last July”). No letter is drafted.',
};

/** Whether every source behind every claim about this entry has been checked. */
const verified = (n) => n.claims.every((id) => byId.get(id)?.sources.every((s) => sources[s]?.checked));

/**
 * One letter. `opts.domainLive` and `opts.correctionsEmail` default to the state the script was run in (the flag
 * or environment variable above, and src/config.ts); the tests pass them to read a letter in each state.
 */
export function draftLetter(n, opts = {}) {
  const preview = (opts.domainLive ?? !PREVIEW_URL) ? null : PREVIEW_ADDRESS;
  const email = opts.correctionsEmail ?? site.correctionsEmail;
  const mine = n.claims.map((id) => byId.get(id)).filter(Boolean);
  const isBody = n.role === 'institution' || BODIES.has(n.name);
  const searched = responseSearchedLine(n);
  const salutation = isBody ? `To the press office, ${n.name}` : `Dear ${n.name}`;
  // Addresses in the letter are ones the recipient can open today.
  const base = preview ?? site.url;
  const lines = [
    `# Right of reply: ${n.name}`,
    '',
    '> DRAFT generated by `scripts/right-of-reply.mjs`. Review, address and send by hand. Do not send until',
    '> every statement below has been verified against its source.',
    ...(email ? [] : [
      '>',
      '> The site prints no contact address yet (`correctionsEmail` in `src/config.ts` is empty), and the letter',
      '> says so. Send it from an address the recipient can reply to, because it asks for a reply to that address.',
    ]),
    '',
    `**Role on the site:** ${roleLabels[n.role]}  `,
    `**Verification status of the statements below:** ${verified(n) ? 'all sources checked' : 'NOT YET VERIFIED. Do not send.'}  `,
    `**Send to:** ______________________ (a press office, a published professional address, or a lawyer or representative on record; not a home address, and never a public post)  `,
    `**Date sent:** ____________  **Reply requested by:** ____________ (allow at least ten working days)`,
    '',
    '---',
    '',
    `${salutation},`,
    '',
    `I am writing on behalf of ${site.name}, an independent reference site that summarizes what public`,
    'records and published reporting show about Jeffrey Epstein’s gifts to Harvard University, his access',
    'to it and the University’s response. The site is not affiliated with the University.',
    '',
    ...(preview
      ? [
        `${isBody ? `The site refers to ${n.name}.` : 'You are named on the site.'} It is online now at a preview address, ${preview},`,
        `ahead of its launch on its own domain, ${site.url}. I am writing to invite you to correct any`,
        'error and to respond. Any response you send for publication will be printed beside the passages it',
        'concerns, and every correction is recorded in the site’s public update log.',
      ]
      : [
        `${isBody ? `The site refers to ${n.name}.` : 'You are named on the site.'} I am writing to invite you to correct any error and to respond.`,
        'Any response you send for publication will be printed beside the passages it concerns, and every',
        'correction is recorded in the site’s public update log.',
      ]),
    '',
    '## Why your name appears',
    '',
    'The site gives this reason:',
    '',
    `> ${n.why}`,
    '',
    '## What the site says',
    '',
    `Your entry in the site’s index of people and bodies, ${base}/named/#${slug(n.sort)}, summarizes the record as follows:`,
    '',
    `> ${[n.recordSays, n.recordMore].filter(Boolean).join(' ')}`,
    '',
    'It also states what the record does not say:',
    '',
    `> ${n.recordDoesNotSay}`,
    '',
    ...(n.response || searched ? ['Under the heading “Response” it prints this:', '', `> ${n.response ?? searched}`, ''] : []),
    ...(n.account ? ['Separately, under the heading “An untested account (Maxwell interview, 2025)”, it relays this:', '', `> ${n.account}`, ''] : []),
    '## The individual statements and their sources',
    '',
    `These are rows of the site’s claim ledger, ${base}/ledger/. A letter and number such as ${n.claims[0]} is the reference of a row there. The classes are explained at ${base}/methodology/.`,
    '',
    ...mine.flatMap((c, i) => [
      `${i + 1}. (Row ${c.id}) ${c.claim}`,
      `   - The site classes this as: “${states[c.state].label}”.`,
      ...(c.caveat ? [`   - It adds this caveat: ${c.caveat}`] : []),
      `   - Source${c.sources.length > 1 ? 's' : ''}: ${c.sources.map((id) => `${sources[id].title} (${sources[id].publisher}${sources[id].date ? `, ${sources[id].date.slice(0, 4)}` : ''})${sources[id].url ? ` ${sources[id].url}` : ''}`).join('; ')}`,
      '',
    ]),
    `The matters above are set out on: ${n.pages.map((p) => `${base}${p}`).join(', ')}`,
    ...(preview ? ['', `After the launch the same pages will be at the same paths under ${site.url}.`] : []),
    '',
    '## What I am asking',
    '',
    '1. Is anything above inaccurate? If so, please tell me what is wrong and, if you can, point me to a',
    '   public source I can check.',
    '2. Is anything missing that a fair account should include?',
    n.response
      ? '3. Is what the site prints under “Response” accurate and complete? If you would like a response, or a further one, to appear, please send the wording.'
      : '3. Would you like a response from you to appear beside these statements? If so, please send the wording.',
    '',
    'If you can, please reply by ____________. A reply that comes later will be treated in the same way.',
    '',
    '## What happens to your reply',
    '',
    '- A confirmed error will be corrected, now or at any later time, and the correction recorded in the',
    '  site\'s public update log.',
    '- A response you send for publication will be printed beside the passages it concerns.',
    '- Anything you mark as not for publication will not be published or quoted.',
    '- If I do not hear from you, the site will say nothing about that; it will not describe you as having',
    '  declined to comment unless you tell me that is your answer.',
    '',
    ...(email
      ? [`You can reach me at ${email}. The site's corrections policy is at ${base}/about/#corrections.`]
      : [
        'Please reply to the address this letter was sent from. The site does not print a contact address at',
        `present. Its corrections policy is at ${base}/about/#corrections.`,
      ]),
    '',
    'Yours sincerely,',
    '',
    '______________________',
    `for ${site.publisher}`,
    '',
    '---',
    '',
    '## Record of this contact (keep with the letter)',
    '',
    '- [ ] Statements above verified against their sources before sending',
    '- [ ] Letter sent on ____________ to ____________ by ____________',
    '- [ ] Reply received on ____________ / no reply by the date given',
    '- [ ] Corrections made: ____________ (and logged in `src/data/updates.ts`)',
    '- [ ] Response added to the page and to `src/data/named.ts`',
    '',
  ];
  return lines.join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (outArg !== -1) {
    // Another folder is never cleared: it has to be new or empty.
    if (!process.argv[outArg + 1]) { console.error('Usage: node scripts/right-of-reply.mjs --out <folder>'); process.exit(1); }
    if (existsSync(outDir) && readdirSync(outDir).length) { console.error(`${outDir} is not empty. Give a new or empty folder.`); process.exit(1); }
  } else if (existsSync(outDir)) rmSync(outDir, { recursive: true });
  mkdirSync(outDir, { recursive: true });
  const rows = [];
  for (const n of [...named].sort((a, b) => a.sort.localeCompare(b.sort))) {
    if (NO_LETTER[n.name]) { rows.push(`| ${n.name} | ${roleLabels[n.role]} | none | ${NO_LETTER[n.name]} |`); continue; }
    const file = `${slug(n.sort)}.md`;
    writeFileSync(join(outDir, file), draftLetter(n));
    rows.push(`| ${n.name} | ${roleLabels[n.role]} | [draft](${file}) | ${verified(n) ? 'Statements verified. Ready to review and send.' : 'Statements not yet verified. Do not send.'} |`);
  }
  const index = [
    '# Right-of-reply letters',
    '',
    '> Generated by `scripts/right-of-reply.mjs`. Drafts only: nothing has been sent.',
    '',
    PREVIEW_URL
      ? `These drafts give the preview address, ${PREVIEW_URL}, because \`domainLive\` in \`src/config.ts\` was false when they were generated. Once ${site.url} resolves to the site, set it to true and run \`npm run right-of-reply\` before sending any letter not yet sent.`
      : `These drafts give the site's own domain, ${site.url}. They were generated with \`domainLive\` set to true in \`src/config.ts\` (or with \`--domain-live\`).`,
    site.correctionsEmail
      ? `Each letter gives ${site.correctionsEmail} as the address to reply to.`
      : 'No contact address is set in `src/config.ts`, so each letter asks for a reply to the address it was sent from and promises no other. Regenerate when an address is set.',
    '',
    'One draft per person or body named on the site. The launch checklist requires that each named living',
    'person is offered a reply, or that a decision not to write is recorded with the reason.',
    '',
    'Order of work: verify the sources first (`npm run verify:build`), regenerate these drafts, then review',
    'each letter, find a press office, a published professional address or a representative on record, and send.',
    'People named only as recipients of a gift should be',
    'written to as carefully as anyone else: the letter tells them exactly how little the site says.',
    '',
    '| Name | Role | Letter | Status |',
    '|---|---|---|---|',
    ...rows,
    '',
    '## Decisions not to write',
    '',
    'Record in `docs/progress/` anyone you decide not to contact, with the reason and the date, and keep there the',
    'record of each letter sent. This folder is cleared each time the drafts are regenerated, so notes made in it are lost.',
    '',
  ].join('\n');
  writeFileSync(join(outDir, 'README.md'), index);
  console.log(`Right-of-reply drafts: ${rows.length - Object.keys(NO_LETTER).length} letters -> ${outArg === -1 ? 'docs/right-of-reply/' : outDir}`);
}
