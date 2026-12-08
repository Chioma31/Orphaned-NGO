import type { Metadata } from "next";
import { AdvocacyFocusCard } from "@/components/cards/AdvocacyCards";
import { GetInvolved } from "@/components/home/sections";
import { PageHero } from "@/components/layout/PageHero";
import { StatCounter } from "@/components/StatCounter";
import { Container, Section } from "@/components/ui/primitives";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { en } from "@/content/en";
import { getList } from "@/lib/data";

export const metadata: Metadata = {
  title: en.impact.title,
  description: en.impact.subtitle,
  alternates: { canonical: "/programs" },
};

/** Our Impact (labelled "Our Impact" in the nav; route kept as /programs per the spec). */
export default async function ImpactPage() {
  const [stats, items] = await Promise.all([getList("impact-stats"), getList("advocacy-items")]);
  return (
    <>
      <PageHero eyebrow={en.impact.eyebrow} title={en.impact.title} subtitle={en.impact.subtitle} />

      {stats.length > 0 ? (
        <section aria-label={en.impact.statsLabel} className="bg-navy py-14">
          <Container>
            <ul className="grid grid-cols-2 items-start gap-x-6 gap-y-10 lg:grid-cols-3">
              {stats.map((stat) => (
                <li key={stat.id}>
                  <StatCounter value={stat.value} suffix={stat.suffix ?? ""} label={stat.label} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <Section tone="soft">
        <SectionHeading
          eyebrow={en.home.advocacy.eyebrow}
          title={en.home.advocacy.title}
          subtitle={en.home.advocacy.intro}
        />
        <ul className="space-y-8">
          {items.map((item) => (
            <li key={item.id}>
              <AdvocacyFocusCard item={item} />
            </li>
          ))}
        </ul>
      </Section>

      <GetInvolved />
    </>
  );
}
