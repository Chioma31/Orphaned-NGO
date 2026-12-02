import { ArrowRight, Gavel, HeartPulse, HandCoins, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/Button";
import { AccentBar, Callout, Card, Chip, Container, Eyebrow, IconTile, LeadQuote } from "@/components/ui/primitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { site } from "@/content/site";

/*
 * Development-only reference of every design token and base component.
 * The text here is internal documentation, not site content, so it is not
 * routed through src/content.
 */

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const colours = [
  { token: "primary", hex: "#59BFCB", swatch: "bg-primary" },
  { token: "primary-dark", hex: "#33737A", swatch: "bg-primary-dark" },
  { token: "heading-teal", hex: "#264A50", swatch: "bg-heading-teal" },
  { token: "navy", hex: "#0F172A", swatch: "bg-navy" },
  { token: "ink", hex: "#1E293B", swatch: "bg-ink" },
  { token: "slate", hex: "#334155", swatch: "bg-slate" },
  { token: "muted", hex: "#5F6B80", swatch: "bg-muted" },
  { token: "border", hex: "#E5E7EB", swatch: "bg-border" },
  { token: "soft", hex: "#F8FAFC", swatch: "bg-soft" },
  { token: "mint", hex: "#EDF8F9", swatch: "bg-mint" },
  { token: "lavender", hex: "#F4F2F8", swatch: "bg-lavender" },
  { token: "white", hex: "#FFFFFF", swatch: "bg-white" },
];

function Block({ title, children, dark = false }: { title: string; children: ReactNode; dark?: boolean }) {
  return (
    <section className={dark ? "bg-navy py-12" : "border-b border-border py-12"}>
      <Container>
        <h2 className={`mb-8 font-mono text-xs tracking-widest uppercase ${dark ? "text-white/60" : "text-muted"}`}>
          {title}
        </h2>
        {children}
      </Container>
    </section>
  );
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <Block title="Colour tokens">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colours.map((c) => (
            <li key={c.token} className="overflow-hidden rounded-2xl border border-border">
              <div className={`h-20 ${c.swatch}`} />
              <div className="p-3 text-xs">
                <p className="font-semibold text-ink">{c.token}</p>
                <p className="font-mono">{c.hex}</p>
              </div>
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Typography">
        <div className="space-y-6">
          <p className="font-serif text-5xl font-black tracking-tight text-ink uppercase">Serif 900 heading</p>
          <p className="font-serif text-5xl font-light tracking-[0.02em] text-ink">Serif 300 hero title</p>
          <p className="font-serif text-xl font-bold text-heading-teal">Card title — serif 20px bold heading-teal</p>
          <p className="max-w-2xl">
            Body copy in Inter at 16px with a 1.7 line height in the muted colour. It is used for paragraphs, meta text
            and descriptions throughout the site.
          </p>
          <Eyebrow>Eyebrow label</Eyebrow>
        </div>
      </Block>

      <Block title="Section heading (light)">
        <SectionHeading
          eyebrow="Core values"
          title="What makes us unique"
          subtitle="A centred section heading with an eyebrow above it and an optional subtitle below."
        />
        <SectionHeading eyebrow="From our desk" title="Latest blog posts" align="left" className="mb-0" />
      </Block>

      <Block title="Section heading + buttons (dark)" dark>
        <SectionHeading
          eyebrow="Get involved"
          title="Join us in making a difference"
          subtitle="Headings switch to white on navy backgrounds."
          tone="dark"
        />
        <div className="flex flex-wrap justify-center gap-4">
          <Button>Donate now</Button>
          <Button variant="dark">Contact us</Button>
          <Button variant="outline-light">Get involved</Button>
        </div>
      </Block>

      <Block title="Buttons (light)">
        <div className="flex flex-wrap items-center gap-4">
          <Button>
            Primary <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          <Button variant="outline">Outline</Button>
          <Button variant="pill" size="sm">
            Next <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
          <span className="rounded-2xl bg-primary-dark p-4">
            <Button variant="white">White on teal</Button>
          </span>
        </div>
      </Block>

      <Block title="Accent bar, lead quote, callout, chips">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <AccentBar />
            <LeadQuote>
              A bold italic lead paragraph with a teal left border, used at the top of About and blog posts.
            </LeadQuote>
          </div>
          <div className="space-y-6">
            <Callout label="Impact:">1,200 girls returned to school across three local government areas.</Callout>
            <div className="flex gap-2">
              <Chip>Education</Chip>
              <Chip>Health</Chip>
            </div>
          </div>
        </div>
      </Block>

      <Block title="Icon tiles">
        <div className="flex flex-wrap items-center gap-4">
          <IconTile>
            <Gavel aria-hidden="true" />
          </IconTile>
          <IconTile tone="white">
            <HeartPulse aria-hidden="true" />
          </IconTile>
          <IconTile size="sm">
            <HandCoins aria-hidden="true" />
          </IconTile>
          <span className="flex gap-4 rounded-2xl bg-primary-dark p-4">
            <IconTile tone="translucent">
              <MapPin aria-hidden="true" />
            </IconTile>
            <IconTile tone="translucent">
              <Phone aria-hidden="true" />
            </IconTile>
          </span>
        </div>
      </Block>

      <Block title="Card">
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Card key={n} className="p-6">
              <h3 className="font-serif text-xl font-bold text-heading-teal">Card title {n}</h3>
              <p className="mt-2 text-sm">White card with a hairline border; hover to see the shadow rise.</p>
            </Card>
          ))}
        </div>
      </Block>

      <Block title="Social links (outline on navy, solid on white)">
        <div className="flex flex-wrap items-center gap-8">
          <span className="rounded-2xl bg-navy p-4">
            <SocialLinks links={site.socials} />
          </span>
          <SocialLinks links={site.socials} variant="solid" />
        </div>
      </Block>

      <PageHero eyebrow="Reach out" title="Contact Us" subtitle="Inner-page hero, light variant." />
      <PageHero eyebrow="The foundation" title="About Us" variant="bold" subtitle="Bold variant used on About Us." />

      <Block title="Header & mobile nav">
        <p className="text-sm">
          The header above is live. Narrow the window below 1280px to switch to the hamburger and slide-in drawer.
        </p>
      </Block>
    </>
  );
}
