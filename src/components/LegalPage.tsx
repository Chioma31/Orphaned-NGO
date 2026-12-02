import { PageHero } from "@/components/layout/PageHero";
import { RichText } from "@/components/RichText";
import { Section } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { getLegalPages } from "@/lib/data";

/** Shared layout for /privacy and /terms. */
export async function LegalPage({ title, field }: { title: string; field: "privacyPolicy" | "terms" }) {
  const legal = await getLegalPages();
  return (
    <>
      <PageHero eyebrow={en.legal.eyebrow} title={title} />
      <Section>
        <RichText data={legal[field]} className="mx-auto max-w-3xl" />
      </Section>
    </>
  );
}
