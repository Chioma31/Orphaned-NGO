# Claude Code Build Prompt — NGO Website for Women, Children & the Less Privileged

> **How to use:** Fill in the `[PLACEHOLDERS]` in Section 0 first. Then open an empty folder, start Claude Code, and paste everything below the line. Claude Code works in phases and stops at each checkpoint so you can review before it continues.

---

## ROLE & GOAL

You are a senior full-stack engineer and UI designer. Build a complete, production-ready NGO website for **[ORG_NAME]**, a non-profit serving **women, children and less-privileged people** in **[COUNTRY / STATE]**.

The visual design, page structure and component patterns must closely follow the reference site **https://glohwoc.org** (Global Hope for Women and Children Foundation). I have analysed every page of it, and the full spec is below. **Copy the layout, spacing, colour system, typography and interaction patterns. Do NOT copy GLOHWOC's name, logo, photos or written content.** All brand assets and text must be ours, or clearly marked placeholders until I supply real content.

The site must include a **secure online donation feature**: donors pay by card, bank transfer or USSD through a payment gateway, every payment is verified on the server, and admins see donations in a dashboard.

Work in **phases** (Section 9). At the end of each phase, stop, summarise what you built, list anything I need to provide, and wait for my "continue".

---

## 0. PROJECT VARIABLES (fill these in)

```
ORG_NAME            = [e.g. "Hope Rising Foundation"]
ORG_SHORT_NAME      = [e.g. "HRF"]
TAGLINE             = [e.g. "Empowering Lives, Protecting Rights"]
FOUNDED_YEAR        = [e.g. 2015]                → hero badge "SINCE 2015"
HQ_ADDRESS          = [full street address]
EMAIL               = [info@yourdomain.org]
PHONE               = [+234...]
OFFICE_HOURS        = Mon–Fri 9:00–17:00, Sat 10:00–14:00, Sun Closed
SOCIALS             = Facebook, X, Instagram, YouTube, TikTok URLs
DOMAIN              = [yourdomain.org]
PAYMENT_GATEWAY     = Paystack (primary)  | Flutterwave (optional second)
CURRENCY            = NGN (primary), USD (optional for international donors)
MIN_DONATION        = 100 (NGN)
PRESET_AMOUNTS      = 500, 1000, 2500, 5000, 10000 (NGN)
```

If any value is still a placeholder, use clearly fake demo values and list them in a `TODO-CONTENT.md` file.

---

## 1. TECH STACK

Use exactly this stack. **Everything is written in TypeScript (strict mode), and the backend is Node.js.** The whole site, the admin panel and the payment API live in one Next.js app running on Node.js 20+:

- **Frontend:** Next.js pages and React components
- **Backend (Node.js):** Next.js Route Handlers in `src/app/api/**` and Server Actions. All of them must use the Node.js runtime (`export const runtime = "nodejs"`), never the Edge runtime, because payments, webhooks, email, PDF generation and the database all need Node APIs (`crypto`, streams, Buffer).
- **Admin + content API:** Payload CMS 3, which is also Node.js and runs inside the same app
- Do **not** create a separate Express/NestJS server; one deployable Node.js app is the requirement.

- **Framework:** **Next.js 15 (App Router) + React 19 + TypeScript** (`"strict": true`), **Node.js 20 LTS or newer** (pin it in `package.json` `engines` and `.nvmrc`)
  - Server Components by default; Client Components only where they need interaction (modal, carousels, forms, mobile nav)
  - Route Handlers (`app/api/**/route.ts`) and Server Actions for the backend logic
  - Static generation + ISR (`revalidate`) for public pages, with on-demand `revalidatePath` when content is edited in the admin
- **Styling:** Tailwind CSS 4 with a custom theme (tokens in Section 2), `@tailwindcss/typography` for rich text, `clsx` + `tailwind-merge`
- **Fonts:** `next/font/google` for Merriweather and Inter (self-hosted automatically, no layout shift)
- **CMS / Admin panel:** **Payload CMS 3**, which installs inside the Next.js app at `/admin` (TypeScript-native, auto-generated types, built-in auth, roles, media uploads and image resizing)
- **Database:** PostgreSQL (Neon, Supabase or a local Docker container) via Payload's Postgres adapter (Drizzle under the hood)
- **Media storage:** local `/media` in development; S3-compatible storage (Cloudflare R2 / AWS S3 / Supabase Storage) in production via the Payload storage plugin
- **Validation:** Zod schemas shared by the frontend forms and the API (`react-hook-form` + `@hookform/resolvers/zod`)
- **Payments:** Paystack (`@paystack/inline-js` popup on the client; REST API calls from Route Handlers on the server; webhook). Hide the gateway behind a `PaymentGateway` TypeScript interface so Flutterwave can be added as a second driver later.
- **Email:** React Email templates sent with Resend (or Nodemailer + SMTP, switchable through `.env`)
- **PDF receipts:** `@react-pdf/renderer`
- **Images:** `next/image` everywhere (automatic WebP/AVIF, `srcset`, lazy loading)
- **State (donate modal):** Zustand
- **Icons:** lucide-react
- **Carousels/lightbox:** Embla Carousel + yet-another-react-lightbox
- **Animation:** Framer Motion (light use only: fade-up on scroll, modal transitions)
- **Testing:** Vitest for unit/API tests; Playwright for one end-to-end donation flow in Paystack test mode
- **Quality:** ESLint (next/core-web-vitals + typescript-eslint), Prettier, Husky + lint-staged
- **Hosting:** Vercel (recommended) + Neon Postgres + R2. Document a VPS (Docker) alternative too.

---

## 2. DESIGN SYSTEM (taken from glohwoc.org)

### 2.1 Colour tokens — add to `tailwind.config` as `brand.*`

| Token | Hex | Where it is used |
|---|---|---|
| `primary` | `#59BFCB` | Donate buttons, active nav, eyebrow labels, accent bars, icons, big "GBV" card, 2nd line of hero heading |
| `primary-dark` | `#3A7E86` | Page-hero banners on inner pages (solid teal band) |
| `heading-teal` | `#264A50` | Card titles on project/blog cards |
| `navy` | `#0F172A` | Footer, dark sections (Documentaries, Get Involved), "Monitoring & Evaluation" card, Mission card |
| `ink` | `#1E293B` | Main section headings |
| `slate` | `#334155` | Logo wordmark line 1, strong text |
| `muted` | `#6B7280` / `#64748B` | Body copy, meta text |
| `border` | `#E5E7EB` | Card borders, dividers, input borders |
| `bg-soft` | `#F8FAFC` | Alternating section background |
| `bg-mint` | `#EDF8F9` | "Our Projects" and "Latest Blog" sections on Home |
| `bg-lavender` | `#F4F2F8` | Background of the Projects listing page |
| `white` | `#FFFFFF` | Cards, header |

### 2.2 Typography
- **Headings:** `Merriweather` (serif), loaded with `next/font/google` with weights 300, 400, 700 and 900, exposed as the CSS variable `--font-serif`
  - Home section headings: UPPERCASE, weight 900, tight letter-spacing (`tracking-tight`), ~40–48px desktop, colour `ink`
  - Inner page hero H1: Title Case, **weight 300**, 48px, white, letter-spacing ~0.02em (e.g. "Our Projects", "Contact Us")
  - Card titles: 20px, weight 600–700, colour `heading-teal`
- **Body / UI:** `Inter`, 14–16px, line-height 1.7, colour `muted`
- **Eyebrow labels** (above every section heading): 11–12px, UPPERCASE, *italic*, very wide letter-spacing (`tracking-[0.35em]`), colour `primary`. Examples: "CORE VALUES", "THE FOUNDATION", "VOICES OF CHANGE", "OUR IMPACT", "PROVEN IMPACT", "FROM OUR DESK", "FROM OUR ARCHIVE", "VISUAL SHOWCASE", "COLLABORATORS", "GET INVOLVED", "REACH OUT"
- **Nav links:** 11–12px, UPPERCASE, weight 600, letter-spacing ~0.12em, colour `muted`. Active link is `primary` with a 2px `primary` underline set ~8px below the text.

### 2.3 Shape, depth & motion
- **Buttons:** pill-shaped (`rounded-full`), UPPERCASE, bold, letter-spacing 0.1em, padding ~`px-7 py-3`
  - Primary: `bg-primary text-white` + soft teal shadow (`shadow-lg shadow-primary/30`), hover darkens slightly and lifts 1px
  - Secondary on dark: translucent dark fill (`bg-white/10`) + `border-white/30`, white text
  - Outline: white border, white text (on navy); or teal border with teal text (on light)
  - Small pill (e.g. "Next →", "< All Projects"): white bg, thin teal border, sentence case
- **Cards:** white, `rounded-2xl` (16–24px), 1px `border`, very soft shadow, hover raises shadow; image corners match the card radius
- **Accent bar:** short horizontal teal bar (`w-12 h-1 rounded-full bg-primary`) under some headings: donate modal title, About hero, footer brand block, advocacy cards
- **Quote/lead block:** italic text with a 3px `primary` left border and left padding
- **Icon tiles:** 40–48px rounded squares with a light teal (`bg-primary/10`) or white background and a teal icon
- **Motion:** subtle fade-up on scroll for sections (IntersectionObserver, 400ms, once only). Respect `prefers-reduced-motion`.
- **Layout container:** max-width ~1216px (`max-w-7xl`), horizontal padding 24px; section vertical padding ~96px on desktop and ~64px on mobile

### 2.4 Global header (all pages)
- Sticky, white, ~96px tall, soft bottom shadow once the page has scrolled
- **Left:** logo mark in a 56px rounded-square tile with a teal background and drop shadow, then a **two-line serif wordmark** in UPPERCASE: line 1 in `slate` (e.g. "HOPE RISING FOUNDATION FOR WOMEN"), line 2 in `primary` (e.g. "AND CHILDREN"), ~18px, weight 900
- **Right:** nav items `HOME · ABOUT US · BLOG · OUR IMPACT · OUR PROJECTS · CONTACT US`, then a **DONATE** primary pill button that opens the Donate modal (it is a button, not a link)
- **Mobile (<1024px):** hamburger opens a full-height slide-in drawer with the same links stacked and a full-width DONATE button; lock body scroll; close on Esc and on overlay click

### 2.5 Global footer (all pages)
- Background `navy`, generous padding, 3 columns on desktop (stacked on mobile):
  1. **Brand:** org name in serif UPPERCASE `primary` (2 lines), tagline in *italic* `primary` small text, short teal accent bar, a 2–3 line description in light grey, then circular outline social icons (Facebook, X, Instagram)
  2. **QUICK ACCESS** (serif, `primary`, letter-spaced): Home, About Us, Blog, Our Impact, Our Projects, Contact Us in white UPPERCASE bold small text
  3. **CONTACT** (serif, `primary`): address with MapPin icon, email with Mail icon, phone with Phone icon; icons in `primary`
- Thin divider, then a centred copyright line: tiny, UPPERCASE, very wide letter-spacing (~0.4em), grey: "© {year} {ORG_NAME}. ALL RIGHTS RESERVED."

### 2.6 Inner-page hero band (About, Blog, Impact, Projects, Contact)
Solid `primary-dark` band, ~290px tall, centred: small UPPERCASE letter-spaced eyebrow in white/80, H1 in light serif (weight 300, 48px, white), then a one-line subtitle in white/80 14px. About Us uses an UPPERCASE bold H1 with a short teal accent bar below it. That variation is intentional.

---

## 3. SITE MAP (same page count as the reference)

The reference has **6 main navigation pages + 2 detail templates + 1 donate modal**. Build exactly these, plus the donation-flow pages and the admin panel:

| # | Route | Page |
|---|---|---|
| 1 | `/` | Home (12 sections) |
| 2 | `/about` | About Us |
| 3 | `/blog` | Blog index (with category filter + pagination) |
| 3a | `/blog/{slug}` | Blog post detail |
| 4 | `/programs` | Our Impact (labelled "OUR IMPACT" in nav) |
| 5 | `/projects` | Our Projects index (12 per page, `?page=n`) |
| 5a | `/projects/{id-or-slug}` | Project detail + photo gallery |
| 6 | `/contact` | Contact Us |
| — | (modal) | Donate modal, opened from any DONATE / DONATE NOW button |
| + | `/donate` | Standalone donate page (same form; for sharing on social media and for no-JS fallback) |
| + | `/donate/thank-you?ref=` | Success page after a verified payment |
| + | `/donate/failed?ref=` | Failure / cancelled page with a "Try again" button |
| + | `/privacy`, `/terms` | Simple legal pages (linked in the footer bottom bar) |
| + | `/admin` | Payload CMS admin panel |
| + | `404`, `500` | Branded error pages that use the same header and footer |

---

## 4. PAGE-BY-PAGE SPECIFICATION

### 4.1 HOME `/` — 12 sections in this order

**S1 — Hero** (navy bg, ~560px tall, full-bleed photo with a dark gradient overlay ~60%)
- Centred content: outlined pill badge `SINCE {FOUNDED_YEAR}` (teal border, teal text, tiny letter-spaced)
- H1 serif, 2 lines, ~64px desktop / 40px mobile: line 1 white "Empowering Lives,", line 2 `primary` "Protecting Rights." (use our TAGLINE split in two)
- Subtitle in white/90, max-w-xl: one sentence about who we serve
- Buttons: `VIEW OUR PROJECTS` (primary) → `/projects`; `CONTACT US` (dark translucent outline) → `/contact`

**S2 — Core Values / "WHAT MAKES US UNIQUE"** (white bg)
- Eyebrow "CORE VALUES", centred UPPERCASE heading
- Row of **3 equal cards** (light `bg-soft`, rounded-3xl): icon tile at the top left, UPPERCASE serif title, short paragraph. Reference themes: *Legislative Action* (gavel), *Integrated Support* (home/medical), *Economic Justice* (hand with coin). Use our own three pillars.
- Below that, a **bento grid** (2 columns, about 50/50):
  - Left, spanning 2 rows: large `primary` card with heavy shadow, white UPPERCASE serif title (e.g. "ENDING GBV & SGBV"), then 3 items, each with a white circular check icon, a bold serif sub-title and a 1–2 line description
  - Right top: white bordered card, UPPERCASE serif title (e.g. "EDUCATION & CRISIS RESPONSE"), paragraph, then 2 small pill tags (`bg-primary/10`, teal text, UPPERCASE tiny)
  - Right bottom: `navy` card, title in `primary` UPPERCASE serif (e.g. "MONITORING & EVALUATION"), paragraph in light grey

**S3 — About preview** (`bg-soft`)
- 2 columns: left a rounded-3xl image with shadow (~5:4); right eyebrow "THE FOUNDATION", heading "ABOUT US", an italic bold lead paragraph with a teal left border, one muted paragraph, then button `READ MORE ABOUT US →` → `/about`

**S4 — Advocacy carousel / "OUR ADVOCACY"** (`bg-soft`)
- Eyebrow "VOICES OF CHANGE", centred heading, centred intro paragraph (max-w-2xl)
- Horizontal **carousel of poster cards** (4 visible on desktop, 2 on tablet, 1.2 on mobile with peek). Each card: square campaign-poster image at the top, then a white footer with an UPPERCASE bold title (e.g. "EQUITY IS NOT A FAVOUR", "EDUCATION IS YOUR RIGHT") and a short teal bar below it
- White circular prev/next arrow buttons overlaid on the left and right edges; drag/swipe enabled
- Data comes from the `advocacy_items` table (shared with the Impact page)

**S5 — Latest projects / "OUR PROJECTS"** (`bg-mint`)
- Eyebrow "OUR IMPACT", centred heading, short subtitle
- **3-column grid of the 6 latest projects** using the same `ProjectCard` as `/projects` (spec in 4.5)
- Centred button `SHOW ALL PROJECTS →` → `/projects`

**S6 — Success stories / "OUR SUCCESS STORIES"** (`bg-soft`)
- Eyebrow "PROVEN IMPACT", centred heading
- **One large centred white card** (max-w-3xl, rounded-3xl, big shadow) acting as a testimonial slider:
  - Eyebrow-style line "PROJECT: {project name}" in `primary`
  - Large light-teal opening quote mark (“)
  - Beneficiary name in bold serif
  - Italic quote in `slate`
  - **Impact callout:** light grey box with a teal left border; bold "Impact:" followed by the measurable outcome
  - Bottom left: two circular outline prev/next buttons in teal
- Data comes from `success_stories`; autoplay every 8s, paused on hover

**S7 — Latest blog posts** (`bg-mint`)
- Header row: eyebrow "FROM OUR DESK" and heading "LATEST BLOG POSTS" on the left, `View All >` link on the right
- 3 `BlogCard`s (spec in 4.3)

**S8 — Documentaries / "OUR DOCUMENTARIES"** (`navy` bg)
- Eyebrow "FROM OUR ARCHIVE", white centred heading
- 2-column grid of YouTube videos. Use a **lite-youtube facade** (thumbnail + play button; the iframe loads only on click) with rounded-2xl corners. Data comes from `documentaries` (title, youtube_id).

**S9 — Project galleries / "PROJECT GALLERIES"** (white)
- Eyebrow "VISUAL SHOWCASE", centred heading
- 5-column grid of square, rounded-xl thumbnails (3 cols tablet, 2 mobile), about 10–15 images. Hover zooms the image and shows a caption overlay (e.g. "Skill Acquisition Training Session"). Click opens a **lightbox** with captions and keyboard navigation.

**S10 — Partners / "OUR PARTNERS"** (`bg-soft`)
- Eyebrow "COLLABORATORS", heading, subtitle "Global Partners & Collaborators"
- **Infinite auto-scrolling logo marquee**: white rounded cards ~160×100 with the logo centred, greyscale until hover, paused on hover, accessible (logo names as alt text, duplicated track marked `aria-hidden`)
- Below it, a white CTA bar (rounded-2xl, border): left "Interested in partnering with us?" (bold) plus a sub-line; right a `CONTACT US TO PARTNER` primary button → `/contact?subject=partnership`

**S11 — Visit our head office** (white bg)
- A large `primary` rounded-[2rem] card with heavy shadow, 2 columns: left white UPPERCASE serif heading "VISIT OUR HEAD OFFICE", a short white paragraph, then rows with white/20 icon tiles for the address and the phone (phone large and bold). Right: a white pill button `VIEW ALL {n} LOCATIONS` → `/contact#locations`

**S12 — Get involved CTA** (`navy`)
- Eyebrow "GET INVOLVED", white centred UPPERCASE heading "JOIN US IN MAKING A DIFFERENCE", one-line subtitle
- Buttons: `DONATE NOW` (primary, **opens the donate modal**) and `GET INVOLVED` (white outline) → `/contact?subject=volunteer`

Then the global footer.

### 4.2 ABOUT US `/about`
- Hero band: eyebrow "THE FOUNDATION", UPPERCASE bold H1 "ABOUT US", teal accent bar
- Narrow reading column (max-w-4xl):
  - Bold italic **lead paragraph** with a teal left border
  - 3–4 body paragraphs (who we are, how we work, where we work, which states/regions)
  - A closing **bold italic** statement of our approach
- **Vision / Mission / Goal:** 3 tall cards in a row (rounded-3xl): Vision = `primary` bg with white text; Mission = `navy` bg, title in `primary`, light text; Goal = `bg-soft` with border, title in `primary`. Each has an UPPERCASE serif title and a paragraph.
- **CORE VALUES:** heading on the left, then a grid of 5 numbered value cards (3 on the first row, 2 on the second, with the last card spanning 2 columns). Each card: title "1. TRANSPARENCY & ACCOUNTABILITY" in `primary` UPPERCASE serif + a short description. Values are editable in the admin.
- Optional (recommended): a **Leadership / Team** grid (photo, name, role) and a **Board of Trustees** list, both driven from the admin. Hide the section when it has no entries.

### 4.3 BLOG `/blog` and `/blog/{slug}`
**Index**
- Hero band: eyebrow "FROM OUR DESK", H1 "Blog", subtitle "Stories, Events, Updates & Impact from Our Foundation"
- Layout: **2/3 posts grid (2 columns) + 1/3 sticky sidebar**
- **BlogCard:** image on top (16:10, rounded top corners), then a category chip (tiny UPPERCASE, `bg-primary/10`, teal text) and the date in muted text on one line, a bold UPPERCASE serif title (2-line clamp), an excerpt (2-line clamp), and `Read More >` in `primary`
- **Sidebar:**
  1. "Categories" white card: "All Posts" plus each category with its post count on the right; the active category is bold. Filter via `?category=slug`.
  2. "Stay Updated" newsletter card in `primary-dark`: white title, short text, email input, full-width "Subscribe" button. Store subscribers in a `subscribers` table with double opt-in by email.
- Pagination: 9 per page, using the "← Previous / Next →" pill style

**Post detail**
- Narrow column (max-w-3xl): meta row with category chip · date · "By {author}", a large UPPERCASE serif H1, the excerpt as an italic lead with a grey left border
- **Image slider** (rounded-2xl) with a counter pill "2/14" in the top right, arrows and swipe
- Rich-text body (Tailwind Typography `prose`, tuned to the brand colours)
- **"Share This Article":** pill buttons Facebook (#1877F2), X (black), WhatsApp (#25D366), Instagram (gradient; copies the link and shows a "Link copied" toast because Instagram has no web share URL). On mobile, use `navigator.share` when it is available.
- `< Back to Blog` link, and a "Related posts" row (3 cards from the same category)
- SEO: OpenGraph and Twitter cards using the post's cover image

### 4.4 OUR IMPACT `/programs`
- Hero band: eyebrow "OUR JOURNEY & REACH", H1 "Our Impact", 1–2 line subtitle
- Section: eyebrow "VOICES OF CHANGE", heading "OUR ADVOCACY", intro paragraph
- **Vertical list of 9 advocacy focus cards** (same data as Home S4). Each card is wide, white, rounded-[2rem] with a soft shadow, laid out in 2 columns split by a thin vertical divider:
  - Left: campaign poster image, rounded-2xl, ~380×220
  - Right: eyebrow "ADVOCACY FOCUS" (tiny teal), serif title (e.g. "Challenge Gender Stereotypes"), a paragraph, then a **"Core Objective" callout** (light grey box, teal left border, bold label + text)
- Reference topics, to adapt to ours: Challenge Gender Stereotypes · Gender Equity · Say No to FGM · Violence Against Women · Equity Is Not a Favour · Education Is Your Right · Stand for Disability Rights · Maternal & Child Health Is a Human Right · End Harmful Social Norms & Traditional Practices
- **Recommended addition:** an **impact stats band** above the advocacy list with animated counters (e.g. "7,848 women reached", "1,000+ children treated", "11 states", "20+ years"), editable in the admin
- End with the S12 "Get involved" CTA

### 4.5 OUR PROJECTS `/projects` and `/projects/{id}`
**Index**
- Hero band: eyebrow "OUR IMPACT", H1 "Our Projects", subtitle "See the work we are doing in our communities."
- Page background `bg-lavender`
- **3-column grid** (2 tablet, 1 mobile), **12 projects per page**, newest first
- **ProjectCard** (white, rounded-2xl, overflow hidden):
  - Title: serif 20px semibold `heading-teal`
  - Funder/partner line: bold muted 14px (e.g. "Global Fund / IHVN / ACOMIN")
  - Summary: *italic* muted, clamped to 2 lines with an ellipsis
  - Meta line: tiny muted "May 2014 – Feb 2017 · Kogi State" (date range · location)
  - `View Gallery >` link in `ink`, semibold
  - **Cover image at the bottom** of the card (~190px, `object-contain` for partner logos, `object-cover` for photos), with a dark pill badge "+2 more" in the top-right corner when the project has more than 1 photo
  - The whole card is clickable
- Optional filters above the grid: status (Ongoing / Completed), state/location, thematic area
- Pagination: a centred "Next →" / "← Previous" small pill with a teal border

**Detail**
- **Image hero** (~300px): cover image with a dark gradient overlay; bottom left: a translucent `< All Projects` pill, a large white serif title, and a meta row with icons (Calendar = date range, Images = "3 photos")
- Body in a narrow column: funder line (bold), italic project-title/date line, description paragraphs, an **"Achievements"** sub-heading followed by a bullet list (rich text from the admin)
- **Gallery section** (`bg-soft`): eyebrow "GALLERY", heading "Photos", a **masonry grid** (CSS columns) of rounded-xl images that open in a lightbox
- **"Support Our Work"** CTA block: heading, the line "Your donation helps us continue making a difference in communities across [COUNTRY].", a `Donate Now` button that **opens the donate modal with this project pre-selected** as the cause, and a `View All Projects` outline button
- Prev/next project links at the bottom

### 4.6 CONTACT US `/contact`
- Hero band: eyebrow "REACH OUT", H1 "Contact Us", subtitle "Get in touch with us"
- 2 columns:
  - **Left: "Send Us a Message"** (serif heading). Fields with labels above them: Full Name, Email Address, Phone Number, **Subject** select (General Inquiry · Partnership Opportunity · Donation Information · Program Application · Volunteer), Message (textarea). Then a full-width primary `Send Message` button. Pre-select the subject from `?subject=`.
    - Validate on the server, use a honeypot field + rate limiting (5/min/IP), optionally Cloudflare Turnstile; store in `contact_messages` and email the admin; show an inline success state
  - **Right: "Get In Touch"** (serif heading): 3 rows with light-teal icon tiles (Address, Email as a `mailto:`, Phone as a `tel:`), a **"Follow Us"** row of solid `heading-teal` circular icons (Facebook, X, Instagram, YouTube, TikTok), and an **"Office Hours"** card (Mon–Fri / Sat / Sun)
- **`#locations` section** (the Home S11 button links here): grid of office cards (state name, address, phone, "Get directions" link to Google Maps). Data comes from `locations`.
- Optional: an embedded Google Map (lazy-loaded) for the HQ

---

## 5. DONATION FEATURE (most important)

### 5.1 Donate modal — UI (matches the reference, with extensions)
Opens from **every** DONATE / DONATE NOW button. It is a Client Component rendered once in the root `app/(site)/layout.tsx` and controlled by a Zustand store (`useDonateModal.open({ causeId? })`). Also reachable at `/donate`.

- Centred white modal, max-w-md, rounded-[2rem], big shadow, dimmed backdrop (navy/60 + blur), close "×" at the top right; Esc and backdrop click close it; focus trapped; `role="dialog"` + `aria-modal`
- Title "MAKE A DONATION" (serif, bold, UPPERCASE, centred) + teal accent bar + small muted line "Secure payment via Paystack" with a lock icon
- Fields (labels are tiny, UPPERCASE, letter-spaced, bold `slate`):
  1. **Donation type** toggle: `One-time` | `Monthly` (segmented control). Monthly uses Paystack Plans/Subscriptions.
  2. **Cause** select: "Where needed most" (default) + every active project marked `accepts_donations` (pre-filled when opened from a project page)
  3. **Full Name**
  4. **Email Address** (the receipt is sent here)
  5. **Phone** (optional)
  6. **Currency** toggle: `₦ NGN` | `$ USD` (only if USD is enabled in settings)
  7. **AMOUNT (₦)**: a row of preset chips (`₦500 ₦1,000 ₦2,500 ₦5,000 ₦10,000`, rounded-full, bordered, the selected chip filled with `primary`), then a number input "Enter amount in Naira" synced with the chips; helper text "Minimum: ₦100"
  8. Checkbox: "Make my donation anonymous" (hides the name on any public donor wall)
  9. Checkbox: "Cover the transaction fee" (adds the gateway fee, calculated on the server)
- Full-width primary button: **`PROCEED TO PAYMENT →`**, which shows a spinner and is disabled while processing
- Small trust line below: "Payments are encrypted and processed by Paystack. We never see or store your card details."
- Client-side validation with inline error messages, mirrored by server validation

### 5.2 Payment flow (server is the source of truth)
1. **POST `/api/donations/initialize`** (Route Handler): check the `Origin` header, rate-limit (Upstash Ratelimit or an in-memory limiter in dev) and validate with the shared Zod schema (amount ≥ min, valid email, cause exists). The server:
   - creates a `donations` row with `status = pending`, a unique `reference` (e.g. `DON-{ULID}`) and amounts stored in **kobo/cents as integers**
   - calls Paystack `POST /transaction/initialize` with the email, amount, currency, reference, `callback_url = /donate/callback`, `metadata` (donation_id, cause, anonymous flag) and `channels: ["card","bank","ussd","bank_transfer","qr"]`
   - returns `access_code` / `authorization_url`
2. The frontend opens the **Paystack Popup** (`@paystack/inline-js`, `resumeTransaction(access_code)`). Fallback: redirect to `authorization_url`.
3. On popup success **or** callback redirect, the browser hits **GET `/api/donations/verify?reference=`** (Route Handler). The server calls Paystack **`GET /transaction/verify/{reference}`** and checks that `status === "success"` **and** that the amount and currency match the DB row. Only then does it mark the donation `successful`, store `paid_at`, `channel`, `gateway_response` and the card brand/last4 (never full card data), and redirect to `/donate/thank-you?ref=`.
4. **Webhook** **POST `/api/webhooks/paystack`** (Route Handler with `export const runtime = "nodejs"`): read the **raw** body with `await req.text()` before parsing JSON, and verify the `x-paystack-signature` HMAC-SHA512 of it against the secret key using Node `crypto` with `timingSafeEqual`; handle `charge.success`, `subscription.create`, `subscription.disable` and `invoice.payment_failed`. Process **idempotently** (ignore a reference that is already successful) and log every event in `payment_events`. The webhook is authoritative when the user closes the browser early.
5. After success, send a **receipt email** (React Email template via Resend) with the org logo, amount, date, reference, cause and a "Thank you" message, plus a PDF receipt attachment generated with `@react-pdf/renderer`. Notify the admin by email. Make sure the email is sent only once even if both the verify call and the webhook fire (use a `receipt_sent_at` field).
6. Thank-you page: a confetti-free, calm success state; amount + reference; share buttons ("I just donated to {ORG_NAME}"); CTA to subscribe to the newsletter.
7. Failed/cancelled: friendly message, "Try again" button (re-opens the modal pre-filled), and the contact email.

### 5.3 Security & reliability rules
- Secret keys live **only** in `.env` (`PAYSTACK_PUBLIC_KEY`, `PAYSTACK_SECRET_KEY`); only the public key is exposed to the frontend
- **Never trust amounts from the client** at verification time; compare with the DB row
- HTTPS only, HSTS, secure cookies, Origin checks on all POST Route Handlers/Server Actions, rate limits on initialize/contact/newsletter
- Payment code lives in `server-only` modules so the secret key can never be bundled to the browser
- Store money as integers (kobo); format with `Intl.NumberFormat('en-NG', {style:'currency', currency:'NGN'})`
- Add a `PAYMENTS_MODE=test|live` switch, and show a yellow "TEST MODE" ribbon in the modal when it is in test mode
- A scheduled job (Vercel Cron, hourly, calling `/api/cron/reverify-donations` protected by a `CRON_SECRET` bearer token) re-verifies `pending` donations older than 30 minutes and marks them `abandoned` after 24 hours

### 5.4 Admin donation tools (Payload admin)
- **Donations collection** (read-only for editors; finance role only): list view with filters (status, date range, cause, currency, one-time/monthly), search by email/reference, **CSV export** (custom admin button calling `/api/admin/donations/export`), and custom "Re-verify with Paystack" and "Resend receipt" buttons on the edit view
- **Dashboard widgets** (custom Payload admin dashboard component, charts with Recharts): total raised (this month / this year / all-time), number of donors, a donations-over-time line chart, top causes, latest 10 donations
- **Per-project progress:** optional `goal_amount` on a project shows a progress bar on the project page ("₦1.2M raised of ₦3M")
- Optional public "Recent supporters" wall (respects the anonymous flag)

---

## 6. DATA MODEL & ADMIN CMS (Payload CMS 3)

Everything on the public site must be editable without code. Define these as **Payload collections** (in `src/collections/*.ts`) and **globals** (in `src/globals/*.ts`), generate TypeScript types with `payload generate:types`, and use Payload's Local API (`getPayload()`) inside Server Components to fetch data. Image fields use a shared `media` upload collection with required `alt` text and auto-generated sizes (thumbnail, card, hero). "Child" tables like `project_images` can be Payload `array` fields on the parent.

| Collection / Global | Key fields |
|---|---|
| `settings` (**Global**) | org name, tagline, founded year, logo, favicon, HQ address, email, phone, office hours, social links, hero image, hero texts, footer description, donation presets, min amount, USD enabled, Paystack mode |
| `projects` | title, slug, funder, summary, body (rich), start_label, end_label, start_date, end_date, location/state, status, cover_image, is_featured, accepts_donations, goal_amount, sort |
| `project_images` | project_id, path, caption, sort |
| `posts` | title, slug, excerpt, body (rich), cover_image, category_id, author_name, published_at, status (draft/published), seo_title, seo_description |
| `post_images` | post_id, path, caption, sort (for the post slider) |
| `categories` | name, slug |
| `advocacy_items` | title, short_title (UPPERCASE, for the carousel), description, core_objective, image, sort |
| `core_values` | number, title, description, sort |
| `pillars` | the 3 Home value cards + the bento items (title, description, icon, variant: teal/white/navy, bullet items JSON, tags JSON) |
| `success_stories` | project_label, name, quote, impact, photo (optional), sort |
| `documentaries` | title, youtube_id, sort |
| `gallery_images` | path, caption, sort (Home S9) |
| `partners` | name, logo, url, sort |
| `locations` | name/state, address, phone, map_url, is_hq |
| `team_members` | name, role, photo, bio, group (staff/board), sort |
| `impact_stats` | label, value, suffix, sort |
| `donations` | reference, donor_name, email, phone, amount (int), fee (int), currency, type (one_time/monthly), cause_project_id (nullable), anonymous, status (pending/successful/failed/abandoned), channel, paid_at, gateway, gateway_response JSON, subscription_code |
| `payment_events` | gateway, event, reference, payload JSON, processed_at |
| `contact_messages` | name, email, phone, subject, message, read_at |
| `subscribers` | email, confirmed_at, token |

Admin roles: **Super Admin** (everything), **Editor** (content only), **Finance** (donations only). Implement with a `role` field on the `users` collection and Payload `access` functions on each collection. Rich text uses Payload's Lexical editor, rendered on the frontend with `@payloadcms/richtext-lexical/react`. Add `afterChange` hooks that call `revalidatePath` so edits show up on the live site immediately.

**Seed script** (`pnpm seed`, using the Payload Local API): realistic demo content: 19 projects (so the pagination shows 2 pages, as on the reference), 3 blog posts across 2 categories, 9 advocacy items, 5 core values, 3 success stories, 2 documentaries, 12 gallery images, 15 partners, 7 locations. Use placeholder images (generate simple branded SVG/PNG placeholders locally; do not hotlink third-party images).

---

## 7. NON-FUNCTIONAL REQUIREMENTS

- **Responsive:** test at 360, 768, 1024, 1280 and 1440px. No horizontal scroll. Tap targets ≥ 44px.
- **Accessibility:** WCAG 2.1 AA, semantic landmarks, a skip-to-content link, visible focus rings (teal), alt text required in the admin, carousels with accessible controls and paused autoplay on focus, colour contrast checked (white text on `#59BFCB` needs bold/large text; use `primary-dark` behind small white text)
- **Performance:** Lighthouse ≥ 90 on mobile for Performance, Accessibility, Best Practices and SEO. `next/image` for every image (hero uses `priority`), `next/font`, lite YouTube embeds, keep Client Components small, and no large libraries in the shared bundle.
- **SEO:** Next.js `generateMetadata` on every page, OpenGraph/Twitter images (`opengraph-image.tsx` where useful), `app/sitemap.ts`, `app/robots.ts`, canonical URLs, JSON-LD `NGO` / `Organization` schema with `DonateAction`, `Article` schema on posts, clean slugs
- **Analytics:** optional GA4/Plausible via a setting; fire a `donation_completed` event on the thank-you page (amount, currency, no personal data)
- **Privacy:** cookie notice only if analytics is on; a privacy policy covering donor data
- **Security:** security headers set in `next.config.ts` / middleware (CSP allowing Paystack domains `js.paystack.co`, `checkout.paystack.com`, `api.paystack.co`, plus YouTube for the documentaries), Payload login lockout (`maxLoginAttempts`), strong admin passwords, environment variables validated at startup with Zod (`src/env.ts`), daily Postgres backups (Neon point-in-time restore, or a `pg_dump` cron on a VPS)

---

## 8. FILE / FOLDER STRUCTURE (Next.js App Router + Payload)

```
src/
  app/
    (site)/                          ← public website (route group)
      layout.tsx                     Header, Footer, <DonateModal/>, <Toaster/>
      page.tsx                       Home (12 sections)
      about/page.tsx
      programs/page.tsx              Our Impact
      projects/page.tsx              list, ?page=n (12 per page)
      projects/[slug]/page.tsx       detail + gallery (generateStaticParams)
      blog/page.tsx                  list, ?category=&page=
      blog/[slug]/page.tsx           post detail
      contact/page.tsx
      donate/page.tsx
      donate/thank-you/page.tsx
      donate/failed/page.tsx
      privacy/page.tsx  terms/page.tsx
      not-found.tsx  error.tsx
    (payload)/                       ← Payload admin (/admin) + its REST/GraphQL API
    api/
      donations/initialize/route.ts
      donations/verify/route.ts
      webhooks/paystack/route.ts
      cron/reverify-donations/route.ts
      admin/donations/export/route.ts
      contact/route.ts  newsletter/route.ts  newsletter/confirm/route.ts
    sitemap.ts  robots.ts
  components/
    layout/   Header.tsx  MobileNav.tsx  Footer.tsx  PageHero.tsx
    ui/       Button.tsx  SectionHeading.tsx  Pagination.tsx  Chip.tsx  Callout.tsx
    cards/    ProjectCard.tsx  BlogCard.tsx  AdvocacyPosterCard.tsx  AdvocacyFocusCard.tsx
    home/     Hero.tsx  CoreValues.tsx  AboutPreview.tsx  AdvocacyCarousel.tsx  LatestProjects.tsx
              SuccessStories.tsx  LatestPosts.tsx  Documentaries.tsx  GalleryGrid.tsx
              PartnerMarquee.tsx  HeadOffice.tsx  GetInvolved.tsx
    media/    Lightbox.tsx  LiteYouTube.tsx  ImageSlider.tsx
    donate/   DonateModal.tsx  DonateForm.tsx  AmountPicker.tsx  useDonateModal.ts
    forms/    ContactForm.tsx  NewsletterForm.tsx
    ShareButtons.tsx  StatCounter.tsx  RichText.tsx  FadeIn.tsx
  collections/   Projects.ts Posts.ts Categories.ts AdvocacyItems.ts CoreValues.ts Pillars.ts
                 SuccessStories.ts Documentaries.ts GalleryImages.ts Partners.ts Locations.ts
                 TeamMembers.ts ImpactStats.ts Donations.ts PaymentEvents.ts
                 ContactMessages.ts Subscribers.ts Media.ts Users.ts
  globals/       Settings.ts
  lib/
    payments/    gateway.ts (interface)  paystack.ts  money.ts (kobo helpers, formatters)
    email/       send.ts  templates/DonationReceipt.tsx  templates/AdminNotice.tsx
    pdf/         ReceiptPdf.tsx
    validation/  donation.ts  contact.ts  newsletter.ts   (shared Zod schemas)
    payload.ts   ratelimit.ts  utils.ts
  env.ts                             Zod-validated environment variables
  payload.config.ts
  seed/index.ts
tests/  unit/  e2e/
```

---

## 9. BUILD PHASES (stop after each one for my review)

1. **Scaffold & design system:** create the app with `pnpm dlx create-payload-app` (Next.js + TypeScript + Postgres template) or `create-next-app` and then add Payload 3; set up Tailwind theme tokens, `next/font`, ESLint/Prettier, `src/env.ts`, and the base components (Button, SectionHeading, PageHero, Header, MobileNav, Footer). Build a `/styleguide` route (development only) that shows every token and component. **Checkpoint.**
2. **Data layer & admin:** all Payload collections and globals, roles/access control, generated types, revalidation hooks, and the seed script with demo content. **Checkpoint:** I log in at `/admin` and see everything.
3. **Public pages:** Home (all 12 sections), About, Impact, Projects index + detail, Blog index + detail, Contact (form working), legal and error pages. Pixel-check against the spec in Section 4. **Checkpoint:** send me screenshots at desktop and mobile width.
4. **Donations:** modal + `/donate`, Paystack initialize → popup → verify → webhook → receipt email → thank-you/failed pages, admin donation resource + dashboard widgets, re-verify job. **Checkpoint:** demonstrate a full **test-mode** payment with Paystack test card `4084 0840 8408 4081` (any future expiry, CVV 408) and a webhook test (use a local tunnel such as `ngrok` or `cloudflared` to receive Paystack webhooks on your machine).
5. **Polish & quality:** animations, accessibility audit (axe), Lighthouse pass, SEO (sitemap, schema), security headers, Vitest tests (donation initialize validation, verify rejects an amount mismatch, webhook signature rejected/accepted, idempotency, contact rate limit) and one Playwright E2E. `pnpm typecheck`, `pnpm lint` and `pnpm build` must all pass with zero errors. **Checkpoint.**
6. **Deployment:** write `DEPLOY.md` covering (a) **Vercel + Neon Postgres + Cloudflare R2** (recommended), including the Vercel Cron config in `vercel.json`, and (b) a VPS with Docker + Nginx + PM2. Include `.env.example`, how to switch Paystack to live keys, how to set the webhook URL in the Paystack dashboard, SSL, and backups. **Final checkpoint.**

---

## 10. RULES FOR YOU (Claude Code)

- Ask me before adding any paid service or changing the stack.
- Never commit secrets; use `.env.example` with empty keys.
- Keep components small and typed; no inline magic numbers for colours. Always use the Tailwind tokens.
- TypeScript strict mode everywhere: no `any`, no `@ts-ignore`. Use Payload's generated types for all CMS data.
- Use Server Components by default; add `"use client"` only where it is needed.
- Every API route uses the Node.js runtime. Keep backend logic in `src/lib/**` service modules (marked `server-only`) and keep Route Handlers thin: they validate input, call a service and return a response.
- Every user-facing string should come from the admin/settings or a single `src/content/en.ts` file, so content can change without code.
- Use pnpm. After each phase, run `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` with zero errors before reporting.
- If anything in this spec is ambiguous, pick the option that most closely matches glohwoc.org's look and note the decision in `DECISIONS.md`.
- Do not copy GLOHWOC's logo, photos, partner list or text. Use our content or labelled placeholders.

**Start with Phase 1 now.**
