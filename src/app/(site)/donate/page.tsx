import type { Metadata } from "next";
import { Suspense } from "react";
import { DonateForm } from "@/components/donate/DonateForm";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { getDonateConfig } from "@/lib/donate-config";
import { firstParam } from "@/lib/format";

export const metadata: Metadata = {
  title: en.donate.title,
  description: en.donate.pageSubtitle,
  alternates: { canonical: "/donate" },
};

/** The form with ?cause=<project id> pre-selected (read inside Suspense, as Cache Components requires). */
async function DonateFormFor({ searchParams }: { searchParams?: PageProps<"/donate">["searchParams"] }) {
  const config = await getDonateConfig();
  const causeId = Number(firstParam((await searchParams)?.cause));
  const valid = config.causes.some((cause) => cause.id === causeId);
  return <DonateForm config={config} prefill={{ causeId: valid ? causeId : null }} />;
}

/** Standalone donate page: shareable link and no-JavaScript fallback for the modal. */
export default function DonatePage({ searchParams }: PageProps<"/donate">) {
  return (
    <>
      <PageHero eyebrow={en.donate.pageEyebrow} title={en.donate.title} subtitle={en.donate.pageSubtitle} />
      <Section tone="soft">
        <div className="mx-auto max-w-md rounded-[2rem] bg-white p-6 shadow-xl sm:p-8">
          <Suspense fallback={<DonateFormFor />}>
            <DonateFormFor searchParams={searchParams} />
          </Suspense>
        </div>
      </Section>
    </>
  );
}
