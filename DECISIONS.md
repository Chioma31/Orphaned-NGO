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
