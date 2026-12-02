import type { Metadata } from "next";
import { DonateForm } from "@/components/donate/DonateForm";
import { PageHero } from "@/components/layout/PageHero";
import { Section } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { getDonateConfig } from "@/lib/donate-config";

export const metadata: Metadata = {
  title: en.donate.title,
  description: en.donate.pageSubtitle,
  alternates: { canonical: "/donate" },
};

/** Standalone donate page: shareable link (?cause=<project id>) and no-JavaScript fallback for the modal. */
export default async function DonatePage() {
  const config = await getDonateConfig();
  return (
    <>
      <PageHero eyebrow={en.donate.pageEyebrow} title={en.donate.title} subtitle={en.donate.pageSubtitle} />
      <Section tone="soft">
        <div className="mx-auto max-w-md rounded-[2rem] bg-white p-6 shadow-xl sm:p-8">
          <DonateForm config={config} causeFromQuery />
        </div>
      </Section>
    </>
  );
}
