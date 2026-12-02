# Decisions

Where the build differs from or interprets `CLAUDE_CODE_PROMPT_NGO_SITE.md`.

## Phase 1

### Next.js 16.4.6 instead of 15

The repo was created with Next 16.4.6. Payload CMS 3.94 officially supports `next >=16.4.5 <17`, so we kept 16 rather than downgrading.

### No `export const runtime = "nodejs"` on routes

The project has `cacheComponents: true`. Next 16 rejects any `runtime` export when Cache Components is on, and every route already runs on Node.js by default. Route handlers still use Node APIs (`crypto`, `Buffer`) freely. Spec §1 and §5.2 ask for the export; we leave it out.

### Caching uses `"use cache"` instead of `revalidate`

With Cache Components, ISR-style `export const revalidate` is replaced by `"use cache"` + `cacheLife()` + `cacheTag()`. Payload `afterChange` hooks will call `revalidateTag`/`revalidatePath` (Phase 2).

### `middleware.ts` will be `proxy.ts`

Next 16 renamed middleware to `proxy`. Security headers go in `next.config.ts` `headers()` and, if needed, `src/proxy.ts`.

### Tailwind 4 theme lives in CSS

There is no `tailwind.config`. Tokens are declared in `@theme` in `src/app/(site)/globals.css`. Token names drop the `brand-` prefix so classes read like the spec examples (`bg-primary`, `text-ink`). The spec's `bg-soft`, `bg-mint` and `bg-lavender` tokens are named `soft`, `mint` and `lavender`, so the classes are `bg-soft` and so on rather than `bg-bg-soft`. Tailwind is loaded through `@tailwindcss/turbopack` (the create-next-app default for this version), not PostCSS.

### Desktop nav starts at 1280px (`xl`), not 1024px

Our two-line wordmark plus six nav items and the Donate button don't fit in one row at 1024px. Below 1280px the header shows the hamburger and drawer.

### Brand icons from `simple-icons`

`lucide-react` 1.x removed brand logos (Facebook, Instagram, YouTube, etc.). Social icons use path data from the free `simple-icons` package.

### Route groups as separate root layouts

`src/app/(site)/layout.tsx` is the public site's root layout. Payload adds `src/app/(payload)/layout.tsx` in Phase 2. There is no shared `src/app/layout.tsx`, which is how Payload's own template is laid out.

### Content until Phase 2

Organisation details are in `src/content/site.ts` and interface strings in `src/content/en.ts`. In Phase 2 the organisation details move to the Payload `settings` global.

### Donate button is a link for now

Until the modal exists (Phase 4), DONATE links to `/donate`.

### Colour contrast: dark teal for text and button fills

White on `primary` (#59BFCB) is only about 2.2:1, which fails WCAG AA. You chose option 2:

- `primary-dark` (#3A7E86, 4.7:1 with white) is used for button fills, small teal text on light backgrounds (eyebrows, the active nav link, the wordmark's second line), icons in icon tiles, and the logo tile.
- `primary` stays for decoration (accent bars, underlines, borders, tinted backgrounds) and for teal text on navy, where it is about 8:1.
- In Phase 3, teal cards with white text (Home S2 bento, S11 head office) use `primary-dark` for the same reason.

## Phase 2

### Node.js 24 LTS

Payload 3.94 requires Node `^22.23.5 || ^24.22.3 || >=26.13.1`. Node 25 (your system default) and the older 22.x versions installed through nvm are not supported, so `.nvmrc` pins 24.23.0 and `package.json` `engines` matches Payload.

### Payload admin opts out of instant-navigation checks

With Cache Components, Next validates that each route renders a static shell. The admin reads the login cookie on every request, so `src/app/(payload)/layout.tsx` and `admin/[[...segments]]/page.tsx` export `instant = false`. Otherwise these two files are Payload's generated files; keep the added lines if Payload regenerates them.

### Cache invalidation by tag

Each collection and global expires a cache tag named after its slug (`projects`, `settings`, …) in `afterChange`/`afterDelete` hooks. They use `revalidateTag(tag, { expire: 0 })` so the next visit sees the edit. Phase 3 pages tag their queries with the same names. This replaces the per-path `revalidatePath` calls in spec §6.

### Field and slug naming

Field names are camelCase (Payload convention); Postgres columns are snake_case automatically (`cover_image_id`, `start_date`). Collection slugs are kebab-case (`advocacy-items`), which Postgres stores as `advocacy_items`.

### Child tables are array fields

`project_images` and `post_images` are `gallery` array fields on projects and posts, as spec §6 allows. Gallery, partner and similar images live in the shared `media` collection.

### Small collections share files

The 11 small content collections are in `src/collections/content.ts`. The 4 collections written by server code (donations, payment events, contact messages, subscribers) are in `src/collections/records.ts`. The spec has one file per collection.

### Simplified fields

- Projects: `startDate`/`endDate` (month pickers) replace the `start_label`/`end_label` text fields. The "May 2014 – Feb 2017" label is formatted from the dates, and an empty end date means ongoing. Projects sort newest first by start date, so there is no `sort` field.
- Core values are numbered by their sort order, so there is no separate `number` field.
- Posts use Payload's built-in drafts (`_status`) instead of a custom `status` field.
- Settings has no Paystack mode switch. `PAYMENTS_MODE` in `.env` is the single source of truth (spec §5.3), because it must match the API keys.
- The fundraising goal (`goalAmount`) is in whole naira, which is easier for editors. Donation amounts are stored in kobo, as the spec requires.

### Added content stores

The spec says everything must be editable, but §6 had nowhere to keep the About page text or the legal pages. Added globals `about-page` (lead, body, closing statement, vision/mission/goal, home preview) and `legal-pages` (privacy policy, terms).

### Admin security

- Passwords must be at least 12 characters, on create and on change.
- 5 failed logins lock the account for 10 minutes. Sessions last 8 hours.
- The first account ever created becomes a Super Admin. After that, only a Super Admin can create users or change roles.
- Donations, payment events, contact messages and subscribers cannot be created through the admin or REST API, only by server code.
- GraphQL is disabled; the site uses the Local API and REST only.

### Migrations

Development uses Payload's automatic schema push. Phase 6 generates the initial migration (`payload migrate:create`) for production deploys.

## Phase 3

### Data access

All public-page queries live in `src/lib/data.ts` as `"use cache"` functions tagged with the collection/global slugs they read (see Phase 2 "Cache invalidation by tag"). Pages that read `?page=`, `?category=`, `?status=` or `?subject=` do it inside a `<Suspense>` boundary, which Cache Components requires. The rest of the page is still prerendered. Project and blog detail pages use `generateStaticParams` and have `loading.tsx` skeletons.

### Two 404 pages

`src/app/(site)/not-found.tsx` handles `notFound()` (unknown project or post slug). `src/app/global-not-found.tsx` handles URLs that match no route at all; that needs `experimental.globalNotFound` because the app has two root layouts (site + admin). Both use the same header and footer through `SiteDocument`.

### Email until Phase 4

There is no email provider yet. The contact form saves the message (admin → Inbox) and calls `payload.sendEmail`, which only logs the subject for now. The newsletter double opt-in works end to end; in development the confirmation link is also printed to the server console so it can be tested. Phase 4 adds Resend/SMTP.

### Rate limiting is in memory

`src/lib/ratelimit.ts` is a per-process limiter (contact and newsletter: 5 per minute per IP). That is fine for one server. On Vercel each instance has its own memory, so Phase 4 swaps in Upstash behind the same function, as spec §5.2 suggests.

### Project filters

The optional filters (status, thematic area, location) are a plain GET form, so they work without JavaScript and keep the URL shareable.

### Lightbox images

Grid thumbnails use `next/image`. The lightbox shows the original upload directly, because the lightbox library renders its own `<img>`.

### Share buttons

Facebook, X and Instagram use the spec colours. WhatsApp uses a darker green (#1D7A44) instead of #25D366, because white text on #25D366 fails contrast.

### Country setting

Added `country` to Settings (used in "communities across Nigeria") so it is editable instead of hard-coded.

### Donate buttons

Until Phase 4, every DONATE button links to `/donate`, which does not exist yet and returns 404. Project pages link to `/donate?cause=<slug>` so the cause is pre-selected once the form exists.
