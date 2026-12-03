# Content still to supply

Every value below is **demo content**. Edit it in the admin panel at `/admin`; organisation details are under **Admin → Site settings**. `pnpm seed` loads all of it and `pnpm seed:reset` replaces it.

| Item               | Demo value                                                                   | Notes                                                          |
| ------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Organisation name  | Hope Rising Foundation for Women and Children                                | Also the two-line header wordmark                              |
| Short name         | HRF                                                                          |                                                                |
| Tagline            | Restoring Hope, Building Futures                                             | Split over two lines in the home hero                          |
| Hero subtitle      | "We stand with women, children and less-privileged families across Nigeria…" |                                                                |
| Footer description | "A non-profit organisation working alongside communities…"                   |                                                                |
| Founded year       | 2015                                                                         | Hero badge "SINCE 2015"                                        |
| HQ address         | 12 Demo Close, Wuse II, Abuja, FCT, Nigeria                                  |                                                                |
| Email              | info@hoperising.example.org                                                  |                                                                |
| Phone              | +234 800 000 0000                                                            |                                                                |
| Domain             | hoperising.example.org                                                       | Also `NEXT_PUBLIC_SITE_URL` in production                      |
| Social links       | Network home pages (facebook.com, x.com, …)                                  | Replace with your page URLs                                    |
| Office hours       | Mon–Fri 9:00–17:00, Sat 10:00–14:00, Sun closed                              | From the spec                                                  |
| Logo               | Placeholder heart-handshake icon in a teal tile                              | `src/components/layout/Logo.tsx`, `src/app/icon.svg` (favicon) |
| Hero photo         | None yet (navy gradient)                                                     | Added in Phase 3                                               |

## Seeded demo content (Phase 2)

`pnpm seed` creates all of this, and all of it is fictional. Replace or delete it in the admin before launch.

| Collection               | Demo content                                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| Projects                 | 19 projects across 7 states (8 ongoing, 11 completed)                                           |
| Blog                     | 3 posts in 2 categories                                                                         |
| Advocacy items           | 9 campaign topics with placeholder posters                                                      |
| Pillars                  | 3 value cards + 3 bento cards                                                                   |
| Core values              | 5 values                                                                                        |
| Success stories          | 3 stories (Grace, Amina, Ngozi)                                                                 |
| Documentaries            | 2 entries with **fake YouTube IDs** (`DEMO0000001`, `DEMO0000002`): replace with real videos    |
| Gallery images           | 12 captioned placeholder images                                                                 |
| Partners                 | 15 fictional partner names with generated logos                                                 |
| Locations                | 7 offices with demo addresses and phone numbers                                                 |
| Impact stats             | 12,500+ women, 3,200+ children, 7 states, 10+ years                                             |
| About page / legal pages | Demo About text; **placeholder** privacy policy and terms, which must be reviewed before launch |
| Images                   | 60 generated placeholder images marked "PLACEHOLDER IMAGE"                                      |

## Before launch (from Phase 3)

- **Real photos.** Every image is a generated placeholder. Upload real photos in the admin; the hero photo and About photo are in **Site settings → Home hero** and **About page → Home page preview**.
- **Logo.** Upload a square logo mark in **Site settings → Organisation**; until then a heart icon is shown.
- **Documentaries.** The two videos have fake IDs, so they show a play button on a plain background. Paste real YouTube links in **Home page → Documentaries**.
- **Legal pages.** The privacy policy and terms are placeholders that need review by a qualified adviser.

## Payments setup (from Phase 4)

- **Stripe test keys.** Add `STRIPE_SECRET_KEY=sk_test_…` to `.env` (Stripe dashboard → Developers → API keys). For webhooks locally: `stripe listen --forward-to localhost:3000/api/webhooks/stripe` and put the `whsec_…` it prints in `STRIPE_WEBHOOK_SECRET`.
- **PayPal sandbox.** Create an app at developer.paypal.com → Apps & Credentials (Sandbox) and set `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET`. Until a gateway's keys are set it is not offered; with none, the form says donations are unavailable.
- **Email provider.** Set `RESEND_API_KEY` (or SMTP settings) and `EMAIL_FROM` so receipts are actually delivered.
- **Fundraising goals.** Set "Fundraising goal (₦)" on projects to show progress bars (Safe Spaces, Back to School and others have demo goals).
