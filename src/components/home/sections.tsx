import {
  ArrowRight,
  Check,
  ChevronRight,
  Gavel,
  GraduationCap,
  HandCoins,
  HeartPulse,
  House,
  MapPin,
  MessageCircle,
  Scale,
  Shield,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdvocacyPosterCard } from "@/components/cards/AdvocacyCards";
import { BlogCard } from "@/components/cards/BlogCard";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { FundraiserCard } from "@/components/fundraisers/FundraiserCard";
import { DonateButton } from "@/components/layout/DonateButton";
import { Carousel } from "@/components/media/Carousel";
import { GalleryLightbox, type GalleryItem } from "@/components/media/GalleryLightbox";
import { LiteYouTube } from "@/components/media/LiteYouTube";
import { MediaImage } from "@/components/media/MediaImage";
import { Button } from "@/components/ui/Button";
import { Container, Eyebrow, IconTile, LeadQuote, Section } from "@/components/ui/primitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { en } from "@/content/en";
import {
  getAboutPage,
  getFundraisers,
  getFundraiserTotals,
  getLatestPosts,
  getList,
  getProjects,
  getRaisedByProject,
  getSettings,
} from "@/lib/data";
import { whatsappHref } from "@/lib/format";
import { imageSource, type MediaRef } from "@/lib/media";
import { cn } from "@/lib/utils";
import { SuccessStoriesSlider } from "./SuccessStoriesSlider";

const pillarIcons: Record<string, LucideIcon> = {
  gavel: Gavel,
  "heart-pulse": HeartPulse,
  "hand-coins": HandCoins,
  home: House,
  "graduation-cap": GraduationCap,
  shield: Shield,
  users: Users,
  scale: Scale,
};

/** Convert media library entries to lightbox items (card-size thumbnail, original in the lightbox). */
export function toGalleryItems(entries: { image: MediaRef; caption?: string | null }[]): GalleryItem[] {
  return entries.flatMap(({ image, caption }) => {
    const thumb = imageSource(image, "card");
    const full = imageSource(image);
    return thumb && full ? [{ thumb, full, alt: thumb.alt, caption }] : [];
  });
}

// S1 ─────────────────────────────────────────────────────────────────────────
export async function Hero() {
  const settings = await getSettings();
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div aria-hidden="true" className="absolute inset-0 motion-safe:animate-hero-zoom">
        <MediaImage media={settings.heroImage} size="hero" fill preload sizes="100vw" alt="" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-navy/75 via-navy/60 to-navy/85" />
      <Container className="relative flex min-h-[560px] flex-col items-center justify-center py-24 text-center">
        <p className="mb-6 rounded-full border border-primary px-4 py-1.5 text-[10px] font-semibold tracking-[0.3em] text-primary uppercase motion-safe:animate-fade-up">
          {en.hero.since} {settings.foundedYear}
        </p>
        <h1 className="font-serif text-4xl leading-tight font-black motion-safe:animate-fade-up motion-safe:[animation-delay:120ms] sm:text-5xl lg:text-6xl">
          <span className="block">{settings.heroLine1}</span>
          <span className="block text-primary">{settings.heroLine2}</span>
        </h1>
        <p className="mt-6 max-w-xl text-white/90 motion-safe:animate-fade-up motion-safe:[animation-delay:240ms]">
          {settings.heroSubtitle}
        </p>
        <div className="mt-10 flex flex-col gap-4 motion-safe:animate-fade-up motion-safe:[animation-delay:360ms] sm:flex-row">
          <DonateButton label={en.hero.donate} variant="give" size="lg" />
          <Button href="/contact?subject=volunteer" variant="dark" size="lg">
            {en.hero.getInvolved}
          </Button>
        </div>
      </Container>
    </section>
  );
}

// S2 ─────────────────────────────────────────────────────────────────────────
export async function CoreValues() {
  const pillars = await getList("pillars");
  const cards = pillars.filter((p) => p.placement === "value-card");
  const bento = pillars.filter((p) => p.placement === "bento");
  const teal = bento.find((p) => p.variant === "teal");
  const others = bento.filter((p) => p !== teal);

  return (
    <Section>
      <SectionHeading eyebrow={en.home.values.eyebrow} title={en.home.values.title} />
      <ul className="grid gap-6 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = pillarIcons[card.icon ?? ""] ?? Shield;
          return (
            <li key={card.id} className="rounded-3xl bg-soft p-8">
              <IconTile tone="white">
                <Icon aria-hidden="true" />
              </IconTile>
              <h3 className="mt-6 font-serif text-lg font-black text-ink uppercase">{card.title}</h3>
              <p className="mt-3 text-sm">{card.description}</p>
            </li>
          );
        })}
      </ul>

      {bento.length > 0 ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:grid-rows-2">
          {teal ? (
            <article className="rounded-3xl bg-primary-dark p-8 text-white shadow-2xl shadow-primary-dark/30 sm:p-10 lg:row-span-2">
              <h3 className="font-serif text-2xl font-black uppercase sm:text-3xl">{teal.title}</h3>
              <ul className="mt-8 space-y-6">
                {(teal.items ?? []).map((item) => (
                  <li key={item.id ?? item.title} className="flex gap-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-primary-dark">
                      <Check aria-hidden="true" className="size-4" />
                    </span>
                    <span>
                      <span className="block font-serif font-bold">{item.title}</span>
                      {item.description ? (
                        <span className="mt-1 block text-sm text-white">{item.description}</span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ) : null}
          {others.map((card) =>
            card.variant === "navy" ? (
              <article key={card.id} className="rounded-3xl bg-navy p-8 sm:p-10">
                <h3 className="font-serif text-xl font-black text-primary uppercase">{card.title}</h3>
                <p className="mt-3 text-sm text-slate-300">{card.description}</p>
              </article>
            ) : (
              <article key={card.id} className="rounded-3xl border border-border bg-white p-8 sm:p-10">
                <h3 className="font-serif text-xl font-black text-ink uppercase">{card.title}</h3>
                <p className="mt-3 text-sm">{card.description}</p>
                {card.tags?.length ? (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {card.tags.map((tag) => (
                      <li
                        key={tag.id ?? tag.label}
                        className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold tracking-wider text-primary-dark uppercase"
                      >
                        {tag.label}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </article>
            ),
          )}
        </div>
      ) : null}
    </Section>
  );
}

// S3 ─────────────────────────────────────────────────────────────────────────
export async function AboutPreview() {
  const about = await getAboutPage();
  return (
    <Section tone="soft">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="relative aspect-[5/4] overflow-hidden rounded-3xl bg-white shadow-2xl shadow-navy/10">
          <MediaImage media={about.previewImage} size="card" fill sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
        <div>
          <Eyebrow className="mb-3">{en.home.about.eyebrow}</Eyebrow>
          <h2 className="font-serif text-3xl font-black tracking-tight text-ink uppercase sm:text-4xl lg:text-5xl">
            {en.home.about.title}
          </h2>
          <LeadQuote className="mt-8">{about.previewLead}</LeadQuote>
          <p className="mt-6">{about.previewText}</p>
          <Button href="/about" className="mt-8">
            {en.home.about.cta} <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
    </Section>
  );
}

// S4 ─────────────────────────────────────────────────────────────────────────
export async function AdvocacyCarousel() {
  const items = await getList("advocacy-items");
  if (items.length === 0) return null;
  return (
    <Section tone="soft" className="pt-0 lg:pt-0">
      <SectionHeading
        eyebrow={en.home.advocacy.eyebrow}
        title={en.home.advocacy.title}
        subtitle={en.home.advocacy.intro}
      />
      <Carousel label={en.home.advocacy.title} slideClassName="basis-[83%] sm:basis-1/2 lg:basis-1/4">
        {items.map((item) => (
          <AdvocacyPosterCard key={item.id} item={item} />
        ))}
      </Carousel>
    </Section>
  );
}

// S5 ─────────────────────────────────────────────────────────────────────────
export async function LatestProjects() {
  const { docs } = await getProjects({ page: 1 });
  const projects = docs.slice(0, 6);
  const raised = await getRaisedByProject(projects.filter((p) => p.acceptsDonations).map((p) => p.id));
  return (
    <Section tone="mint">
      <SectionHeading
        eyebrow={en.home.projects.eyebrow}
        title={en.home.projects.title}
        subtitle={en.home.projects.subtitle}
      />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} raised={raised[project.id]} />
          </li>
        ))}
      </ul>
      <div className="mt-12 text-center">
        <Button href="/projects">
          {en.home.projects.cta} <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </Section>
  );
}

// S6 ─────────────────────────────────────────────────────────────────────────
/** Up to three open fundraisers, after the projects. Hidden when none are open. */
export async function FeaturedFundraisers() {
  const fundraisers = (await getFundraisers({ status: "active" })).slice(0, 3);
  if (fundraisers.length === 0) return null;
  const totals = await getFundraiserTotals(
    fundraisers.map(({ id, offlineRaised, offlineDonors }) => ({ id, offlineRaised, offlineDonors })),
  );
  return (
    <Section>
      <SectionHeading
        eyebrow={en.fundraisers.eyebrow}
        title={en.fundraisers.activeTitle}
        subtitle={en.fundraisers.activeSubtitle}
      />
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {fundraisers.map((fundraiser) => (
          <li key={fundraiser.id}>
            <FundraiserCard fundraiser={fundraiser} totals={totals[fundraiser.id]!} />
          </li>
        ))}
      </ul>
      <div className="mt-12 text-center">
        <Button href="/fundraisers">
          {en.fundraisers.all} <ArrowRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </Section>
  );
}

export async function SuccessStories() {
  const stories = await getList("success-stories");
  if (stories.length === 0) return null;
  return (
    <Section tone="soft">
      <SectionHeading eyebrow={en.home.stories.eyebrow} title={en.home.stories.title} />
      <SuccessStoriesSlider
        stories={stories.map(({ id, projectLabel, name, quote, impact }) => ({
          id,
          projectLabel,
          name,
          quote,
          impact,
        }))}
      />
    </Section>
  );
}

// S7 ─────────────────────────────────────────────────────────────────────────
export async function LatestPosts() {
  const posts = await getLatestPosts(3);
  if (posts.length === 0) return null;
  return (
    <Section tone="mint">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <SectionHeading eyebrow={en.home.posts.eyebrow} title={en.home.posts.title} align="left" className="mb-0" />
        <Link
          href="/blog"
          className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary-dark hover:underline"
        >
          {en.common.viewAll} <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <li key={post.id}>
            <BlogCard post={post} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

// S8 ─────────────────────────────────────────────────────────────────────────
export async function Documentaries() {
  const videos = await getList("documentaries");
  if (videos.length === 0) return null;
  return (
    <Section tone="navy">
      <SectionHeading eyebrow={en.home.documentaries.eyebrow} title={en.home.documentaries.title} tone="dark" />
      <ul className="grid gap-8 md:grid-cols-2">
        {videos.map((video) => (
          <li key={video.id}>
            <LiteYouTube id={video.youtubeId} title={video.title} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

// S9 ─────────────────────────────────────────────────────────────────────────
export async function GalleryGrid() {
  const images = await getList("gallery-images");
  if (images.length === 0) return null;
  return (
    <Section>
      <SectionHeading eyebrow={en.home.gallery.eyebrow} title={en.home.gallery.title} />
      <GalleryLightbox items={toGalleryItems(images)} />
    </Section>
  );
}

// S10 ────────────────────────────────────────────────────────────────────────
export async function PartnerMarquee() {
  const partners = await getList("partners");
  if (partners.length === 0) return null;
  const logo = (partner: (typeof partners)[number], hidden: boolean) => (
    <li key={`${partner.id}-${hidden}`} className="shrink-0 px-3">
      <div className="group/logo relative grid h-24 w-40 place-items-center rounded-2xl border border-border bg-white p-4">
        <MediaImage
          media={partner.logo}
          size="card"
          fill
          sizes="160px"
          alt={hidden ? "" : partner.name}
          className="object-contain p-3 grayscale transition duration-300 group-hover/logo:grayscale-0"
        />
      </div>
    </li>
  );
  return (
    <Section tone="soft">
      <SectionHeading
        eyebrow={en.home.partners.eyebrow}
        title={en.home.partners.title}
        subtitle={en.home.partners.subtitle}
      />
      <div className="group relative overflow-hidden mask-x-from-90% motion-reduce:overflow-x-auto">
        <div className="flex w-max animate-marquee group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          <ul className="flex">{partners.map((p) => logo(p, false))}</ul>
          <ul className="flex motion-reduce:hidden" aria-hidden="true">
            {partners.map((p) => logo(p, true))}
          </ul>
        </div>
      </div>
      <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-white p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <p className="font-bold text-ink">{en.home.partners.ctaTitle}</p>
          <p className="mt-1 text-sm">{en.home.partners.ctaText}</p>
        </div>
        <Button href="/contact?subject=partnership" className="shrink-0">
          {en.home.partners.cta}
        </Button>
      </div>
    </Section>
  );
}

// S11 ────────────────────────────────────────────────────────────────────────
function OfficeRow({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4">
      <IconTile tone="translucent">{icon}</IconTile>
      <div>
        <p className="text-xs font-semibold tracking-wider uppercase">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </li>
  );
}

export async function HeadOffice() {
  const [settings, locations] = await Promise.all([getSettings(), getList("locations")]);
  // The US office, from Admin → Office locations, shown next to the head office.
  const usOffice = locations.find((location) => location.name === "United States");
  return (
    <Section>
      <div className="grid items-center gap-10 rounded-[2rem] bg-primary-dark p-8 text-white shadow-2xl shadow-primary-dark/30 sm:p-12 lg:grid-cols-[1fr_auto]">
        <div>
          <h2 className="font-serif text-2xl font-black uppercase sm:text-3xl">{en.home.office.title}</h2>
          <p className="mt-3 max-w-xl text-white">{en.home.office.text}</p>
          <ul className="mt-8 space-y-5">
            <OfficeRow icon={<MapPin aria-hidden="true" />} label={en.home.office.address}>
              <address className="whitespace-pre-line not-italic">{settings.address}</address>
            </OfficeRow>
            {usOffice ? (
              <OfficeRow icon={<MapPin aria-hidden="true" />} label={en.home.office.usAddress}>
                <address className="whitespace-pre-line not-italic">{usOffice.address}</address>
              </OfficeRow>
            ) : null}
            <OfficeRow icon={<MessageCircle aria-hidden="true" />} label={en.home.office.whatsapp}>
              <a
                href={whatsappHref(settings.phone)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-2xl font-bold hover:underline"
              >
                {settings.phone}
              </a>
            </OfficeRow>
          </ul>
        </div>
        {locations.length > 0 ? (
          <Button href="/contact#locations" variant="white">
            {en.home.office.allLocations(locations.length)}
          </Button>
        ) : null}
      </div>
    </Section>
  );
}

// S12 ────────────────────────────────────────────────────────────────────────
export function GetInvolved({ className }: { className?: string }) {
  return (
    <Section tone="navy" className={cn("text-center", className)}>
      <SectionHeading
        eyebrow={en.home.involved.eyebrow}
        title={en.home.involved.title}
        subtitle={en.home.involved.subtitle}
        tone="dark"
      />
      <div className="flex flex-col justify-center gap-4 sm:flex-row">
        <DonateButton label={en.donate.buttonLong} />
        <Button href="/contact?subject=volunteer" variant="outline-light">
          {en.home.involved.cta}
        </Button>
      </div>
    </Section>
  );
}
