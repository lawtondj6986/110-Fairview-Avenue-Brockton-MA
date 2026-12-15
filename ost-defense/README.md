# OST Defense — website and Command Center

Public catalog and lead-generation site plus the internal operations panel for OST Defense
(FFL Type 07, 38 B Sixth Road, Woburn, MA 01801).

**This is not an online gun store.** No firearm, ammunition or feeding device can be purchased or
shipped through it. Customers submit hold requests and inquiries; staff work them in the Command
Center; every transfer happens in person at the licensed premises.

**It is also not the bound book.** It does not hold A&D records, Form 4473 data, NICS results,
license numbers or dates of birth. Keep those in your ATF-compliant system of record.

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Prisma 7 · PostgreSQL · Auth.js (NextAuth v5)

## Run locally

Requires Node 20.9+ and PostgreSQL 14+.

```bash
cd ost-defense
cp .env.example .env          # then set DATABASE_URL, AUTH_SECRET and SEED_ADMIN_PASSWORD
npm install                   # also generates the Prisma client
npm run db:deploy             # apply migrations
npm run db:seed               # admin account, page copy, SAMPLE products and leads
npm run dev                   # http://localhost:3000
```

Generate `AUTH_SECRET` with `openssl rand -base64 32`.

Seeded accounts (all use `SEED_ADMIN_PASSWORD` unless `SEED_DEMO_PASSWORD` is set):

| Role | Email |
| --- | --- |
| Admin | value of `SEED_ADMIN_EMAIL` (default `admin@ostdefense.local`) |
| Staff (sample) | `staff@ostdefense.local` |
| Customer (sample) | `customer@example.com` |

The Command Center is at `/command`. Without an email provider configured, every email is written
to the server console and to **Command Center → Outbox**, so the whole workflow can be exercised offline.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Develop, build, serve |
| `npm run lint` / `typecheck` | ESLint, `tsc --noEmit` |
| `npm run db:migrate` | Create and apply a migration in development |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Seed (safe to re-run; never overwrites) |
| `npm run db:studio` | Prisma Studio |

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `AUTH_SECRET` | yes | Session signing secret |
| `APP_URL` | yes | Public origin, no trailing slash. Used in emails, sitemap, metadata |
| `RESEND_API_KEY` | production | Transactional email via Resend. Empty = Outbox only |
| `EMAIL_FROM` | production | Verified sender, e.g. `OST Defense <no-reply@yourdomain>` |
| `LEAD_NOTIFY_TO` | no | Fallback staff recipients; normally set in Settings |
| `SEED_ADMIN_RESET` | no | Set to `1` for one deploy (with `SEED_ON_DEPLOY=1`) to reset a forgotten admin password from `SEED_ADMIN_PASSWORD`, then remove it |
| `STORAGE_DRIVER` | no | `local`, `db` or `s3`. Unset: `db` on Vercel, `local` elsewhere |
| `STORAGE_LOCAL_DIR` | no | Local upload directory, default `./storage` |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | with `s3` | AWS S3, Cloudflare R2 or MinIO. The bucket stays private |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD` | seed only | If no admin password is given, one is generated and printed once |

## Deploying to Vercel

1. Create a Vercel project from this repository with **Root Directory** set to `ost-defense`.
2. Add a Postgres database from the project's **Storage** tab (Neon). It injects `DATABASE_URL` and `DATABASE_URL_UNPOOLED`.
3. Set `AUTH_SECRET`, and for the first deploy `SEED_ADMIN_PASSWORD` and `SEED_ON_DEPLOY=1`.
4. If the app is not on the default branch yet, set the project's Production Branch to the branch that contains it.
5. Deploy. The build (`npm run vercel-build`) applies migrations and, while `SEED_ON_DEPLOY=1`, runs the idempotent seed. Remove that variable once seeded.

`APP_URL` is optional on Vercel (the deployment URL is used). Uploads need `STORAGE_DRIVER=s3`; the local driver cannot write on Vercel.

## What is in it

**Public site** — homepage, catalog with search and filters, product pages with compliance
indicators and transfer notices, Request Hold / Inquire forms, contact form, transfer guide, about,
location, privacy and terms, age acknowledgement, customer accounts (requests, replies, cancel).

**Command Center** (`/command`)

- **Dashboard** — live counts, work queue (oldest waiting first), expiring holds, low stock, recent activity. Refreshes every 30 seconds.
- **Leads & Holds** — search and filter, full conversation history, reply to the customer by email, internal notes, status workflow, assignment, hold expiry, staff-only attachments, CSV export.
- **Inventory** — products, categories, pricing, stock adjustments with a required reason, images, compliance flags, draft / active / hidden.
- **Customers** — CRM record per person, staff notes, request history.
- **Content** — About, Transfers & Compliance, Privacy, Terms.
- **Outbox** — every lead email generated, with delivery status.
- **Audit log** — who did what, when, from where.
- **Users** and **Settings** (admin only) — staff accounts, roles, password resets, hours, announcement bar, hold length, notification recipients, retention.

### Roles

| | Customer | Staff | Admin |
| --- | --- | --- | --- |
| Own requests and profile | yes | yes | yes |
| Leads, inventory, customers, content, outbox, audit log | | yes | yes |
| Delete products and categories | | | yes |
| Users, settings, retention | | | yes |

## Business rules built into the code

- **No shipping path exists.** There is no cart, checkout or shipping address anywhere in the schema.
- **Regulatory class comes from the category** (firearm, ammunition, magazine, accessory) and drives the notices on every page.
- **Web holds are only accepted for items staff have marked MA Compliant.** Restricted, unverified, NFA and LE-only items accept inquiries only (`src/lib/compliance.ts`).
- **The declared license must meet the item's requirement** (FID or LTC) to place a hold. It is self-declared and labelled as such for staff; the card is verified in person.
- **Contradictory listings cannot be saved**: handguns and large-capacity items require LTC, firearms and ammunition require at least FID, LE-only and NFA items cannot be marked MA Compliant, the roster flag is handguns only.
- **Hold workflow**: New → Contacted → Hold Confirmed → Ready for Pickup → Completed / Declined / Cancelled. Confirming a hold reserves stock; completing deducts it; declining or cancelling releases it. The reservation is a conditional update inside a transaction, so two staff cannot confirm against the same last unit (`src/lib/leads.ts`).
- **Attestations** (age, in-person transfer) are captured with every regulated request and shown to staff.

## Security

- Passwords: bcrypt (cost 12), 12-character minimum. Account lockout after 8 failures, plus rate limits per IP and per email.
- Sessions: signed, HTTP-only JWT cookies, 12 hours. The user is re-read from the database on every request, so deactivation and role changes apply immediately; password changes sign out all other sessions.
- Authorization is checked in every page and every server action, not only in the layout. Customer queries include ownership in the `where` clause.
- Guest requests are attached to an account only after the email address is verified.
- CSRF: Server Actions enforce same-origin; Auth.js protects its own endpoints; cookies are `SameSite=Lax`.
- Validation with Zod on every input. No raw HTML is ever rendered from user or admin content.
- Rate limiting (database-backed) on login, registration, password reset, lead forms and replies. Honeypot on public forms.
- Uploads: type decided by magic bytes, size limits, random keys, served through an access-checked route. Lead attachments are staff-only and always downloaded, never rendered.
- Headers: CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy; `no-store` and `noindex` on `/command` and `/account`.
- Staff notification emails contain a reference and a link only, never customer contact details or message text.
- Audit log covers sign-ins and failures, lead status changes, replies, exports, inventory and compliance changes, stock adjustments, user and settings changes.
- Retention: an admin action anonymises guest customers whose requests all closed longer ago than the configured period (default 24 months).

## Trade-offs and things to know

- **No online payments.** Accessories use the same reserve-for-pickup flow as everything else. Stripe checkout for unregulated items was left out deliberately: it would add a shipping and tax surface that needs its own review.
- **CSP allows inline scripts and styles.** A nonce-based policy is stricter but forces all rendering through the proxy layer. Nothing user-supplied is rendered as HTML.
- **Cache Components is turned off.** Nearly every page is per-request (session, live stock), so the classic dynamic model is simpler and correct.
- **Rate limiting uses PostgreSQL**, one small write per limited request, instead of adding Redis.
- **Client IP** is read from `X-Forwarded-For`. Deploy behind a proxy that overwrites that header (Vercel does).
- **The age gate is an acknowledgement**, not identity verification.
- **The public site shows the FFL number masked** (`6-04-XXX-XX-XX-16813`). The full number is visible to admins in Settings. Change in `src/lib/site.ts` if you prefer otherwise.
- **Stock counts are listing counts.** Inventory moves automatically only through confirmed holds; counter sales are entered as stock adjustments.
- **File storage on serverless hosts.** Local disk is read-only there, so on Vercel uploads default to the `db` driver, which stores file bytes in Postgres (`StoredFile` table). That suits a shop-sized catalog; product photos are downscaled in the browser before upload. Set `STORAGE_DRIVER=s3` when media outgrows the database. The S3 driver was not exercised in development; test an upload after configuring it.
- **Retention is a button, not a schedule.** Run it periodically or call the action from a cron job.
- **Email verification and reset links are not shown in the Outbox** (they are single-use secrets). In development, read them from the server console.
- **No map embed.** The location page links out to maps rather than loading a third-party tracker.
- **Product photos**: none are seeded; listings show a "photo pending" panel until images are uploaded.

## Before going live

1. Replace the sample inventory. **Compliance flags on sample products are illustrative.** Review every listing against the current Approved Firearms Roster, Attorney General regulations and current Massachusetts law.
2. Have counsel review the Transfers & Compliance, Privacy and Terms pages (editable under Content).
3. Deactivate the sample staff and customer accounts; change the admin password.
4. Set hours, public email and notification recipients in Settings.
5. Configure `RESEND_API_KEY`, `EMAIL_FROM`, `APP_URL`, S3 storage and a strong `AUTH_SECRET`.
6. Serve over HTTPS only.

## Layout

```
prisma/              schema, migrations, seed
src/auth.ts          Auth.js configuration (credentials, lockout, throttling)
src/lib/             db, session guards, leads workflow, compliance rules, email, storage, audit, rate limit
src/app/(site)/      public site, auth pages, customer account
src/app/command/     Command Center pages and server actions
src/app/media/       access-checked file serving
src/components/      UI components
```
