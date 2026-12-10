import { ChevronLeft, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DonateForm } from "@/components/donate/DonateForm";
import { DonateButton } from "@/components/layout/DonateButton";
import { MediaImage } from "@/components/media/MediaImage";
import { RichText } from "@/components/RichText";
import { ShareButtons } from "@/components/ShareButtons";
import { GoalBar } from "@/components/ui/GoalBar";
import { Container, Section } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { env } from "@/env";
import { getFundraiserBySlug, getFundraiserSlugs, getFundraiserTotals } from "@/lib/data";
import { getDonateConfig } from "@/lib/donate-config";
import { formatDate } from "@/lib/format";
import { imageSource } from "@/lib/media";
import { formatMoney, toMinor } from "@/lib/payments/money";

const t = en.fundraisers;

export async function generateStaticParams() {
  const slugs = await getFundraiserSlugs();
  // Cache Components needs at least one param; on an empty database the placeholder just 404s.
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/fundraisers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const fundraiser = await getFundraiserBySlug(slug);
  if (!fundraiser) return {};
  const image = imageSource(fundraiser.coverImage, "hero");
  return {
    title: fundraiser.title,
    description: fundraiser.summary,
    alternates: { canonical: `/fundraisers/${slug}` },
    openGraph: {
      title: fundraiser.title,
      description: fundraiser.summary,
      images: image ? [image.src] : undefined,
    },
  };
}

export default async function FundraiserPage({ params }: PageProps<"/fundraisers/[slug]">) {
  const { slug } = await params;
  const fundraiser = await getFundraiserBySlug(slug);
  if (!fundraiser) notFound();

  const [totalsById, config] = await Promise.all([
    getFundraiserTotals([
      { id: fundraiser.id, offlineRaised: fundraiser.offlineRaised, offlineDonors: fundraiser.offlineDonors },
    ]),
    getDonateConfig(),
  ]);
  const totals = totalsById[fundraiser.id]!;
  const goal = toMinor(fundraiser.goalAmount);
  const remaining = Math.max(0, goal - totals.raised);
  const active = fundraiser.status === "active";
  const project = typeof fundraiser.project === "object" ? fundraiser.project : null;
  const cover = imageSource(fundraiser.coverImage, "card");

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <MediaImage media={fundraiser.coverImage} size="hero" fill preload sizes="100vw" alt="" />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-navy via-navy/70 to-navy/20" />
        <Container className="relative flex min-h-[420px] flex-col justify-end py-10 lg:min-h-[480px]">
          <Link
            href="/fundraisers"
            className="inline-flex min-h-11 w-fit items-center gap-1 rounded-full border border-white/30 bg-white/10 px-4 text-sm font-semibold backdrop-blur-sm hover:bg-white/20"
          >
            <ChevronLeft aria-hidden="true" className="size-4" /> {t.all}
          </Link>
          <h1 className="mt-5 max-w-4xl font-serif text-3xl leading-tight font-bold sm:text-4xl lg:text-5xl">
            {fundraiser.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/90">{fundraiser.summary}</p>
        </Container>
      </section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
          <div className="min-w-0">
            <div className="rounded-2xl bg-soft p-5 lg:hidden">
              <GoalBar raised={totals.raised} goal={goal} currency="USD" trackClass="bg-white" />
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted">
                <Users aria-hidden="true" className="size-3.5" /> {t.supporters(totals.donors)}
              </p>
            </div>
            {project ? (
              <p className="mt-6 text-sm text-muted lg:mt-0">
                {t.project}{" "}
                <Link href={`/projects/${project.slug}`} className="font-semibold text-primary-dark underline">
                  {project.title}
                </Link>
              </p>
            ) : null}
            <RichText data={fundraiser.story} className="mt-6" />
            <div className="mt-10 border-t border-border pt-6">
              <p className="mb-3 text-sm font-semibold text-ink">{t.share}</p>
              <ShareButtons
                url={`${env.NEXT_PUBLIC_SITE_URL}/fundraisers/${slug}`}
                title={t.shareText(fundraiser.title)}
              />
            </div>
          </div>

          <aside id="donate" className="scroll-mt-24 lg:sticky lg:top-24">
            <div className="rounded-[2rem] bg-white p-6 shadow-xl ring-1 ring-border sm:p-8">
              <div className="hidden lg:block">
                <GoalBar raised={totals.raised} goal={goal} currency="USD" />
                <div className="mt-2 flex justify-between text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <Users aria-hidden="true" className="size-3.5" /> {t.supporters(totals.donors)}
                  </span>
                  {fundraiser.endDate && active ? <span>{t.endsOn(formatDate(fundraiser.endDate))}</span> : null}
                </div>
                <p className="mt-3 text-sm font-semibold text-primary-dark">
                  {remaining > 0 ? t.toGo(formatMoney(remaining, "USD")) : t.goalReached}
                </p>
                <hr className="my-6 border-border" />
              </div>
              {active ? (
                <DonateForm
                  config={config}
                  prefill={{
                    currency: "USD",
                    fundraiser: { id: fundraiser.id, title: fundraiser.title, imageUrl: cover?.src ?? null },
                  }}
                />
              ) : (
                <div className="text-center">
                  <h2 className="font-serif text-xl font-bold text-ink">{t.ended}</h2>
                  <p className="mt-3 text-sm">{t.endedText}</p>
                  <div className="mt-6">
                    <DonateButton label={en.donate.buttonLong} />
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
