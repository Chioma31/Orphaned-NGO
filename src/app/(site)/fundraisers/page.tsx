import type { Metadata } from "next";
import Image from "next/image";
import { FundraiserCard } from "@/components/fundraisers/FundraiserCard";
import { DonateButton } from "@/components/layout/DonateButton";
import { Container, Eyebrow, Section } from "@/components/ui/primitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { en } from "@/content/en";
import { getFundraisers, getFundraiserTotals } from "@/lib/data";

const t = en.fundraisers;

export const metadata: Metadata = {
  title: t.eyebrow,
  description: t.subtitle,
  alternates: { canonical: "/fundraisers" },
};

export default async function FundraisersPage() {
  const fundraisers = await getFundraisers();
  const totals = await getFundraiserTotals(
    fundraisers.map(({ id, offlineRaised, offlineDonors }) => ({ id, offlineRaised, offlineDonors })),
  );
  const active = fundraisers.filter((f) => f.status === "active");
  const ended = fundraisers.filter((f) => f.status === "ended");

  return (
    <>
      <section className="relative overflow-hidden bg-navy text-white">
        <Image src="/images/donate/fundraise.webp" alt="" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-navy via-navy/80 to-navy/30" />
        <Container className="relative flex min-h-[420px] flex-col justify-center py-16">
          <Eyebrow className="text-white">{t.eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-tight font-bold lg:text-5xl">{t.title}</h1>
          <p className="mt-5 max-w-xl text-lg text-white/90">{t.subtitle}</p>
          <div className="mt-8">
            <DonateButton label={en.donate.buttonLong} variant="white" />
          </div>
        </Container>
      </section>

      <Section tone="soft">
        <SectionHeading title={t.activeTitle} subtitle={t.activeSubtitle} />
        {active.length === 0 ? (
          <p className="rounded-2xl bg-white p-10 text-center">{t.empty}</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((fundraiser) => (
              <li key={fundraiser.id}>
                <FundraiserCard fundraiser={fundraiser} totals={totals[fundraiser.id]!} headingLevel="h2" />
              </li>
            ))}
          </ul>
        )}
      </Section>

      {ended.length > 0 ? (
        <Section>
          <SectionHeading title={t.endedTitle} />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {ended.map((fundraiser) => (
              <li key={fundraiser.id}>
                <FundraiserCard fundraiser={fundraiser} totals={totals[fundraiser.id]!} headingLevel="h2" />
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
