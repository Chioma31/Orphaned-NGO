import type { Metadata } from "next";
import { Suspense } from "react";
import { ErrorState } from "@/components/ErrorState";
import { DonateButton } from "@/components/layout/DonateButton";
import { Button } from "@/components/ui/Button";
import { en } from "@/content/en";
import { getSettings } from "@/lib/data";
import { firstParam } from "@/lib/format";
import { toMajor } from "@/lib/payments/money";
import { getDonationSummary } from "@/lib/services/donations";

export const metadata: Metadata = { title: en.donate.failed.title, robots: { index: false } };

const t = en.donate.failed;

/** Explains what happened and offers "Try again" with the same cause and amount. */
async function FailedState({ searchParams }: { searchParams?: PageProps<"/donate/failed">["searchParams"] }) {
  const params = await searchParams;
  const reference = firstParam(params?.ref);
  const [donation, settings] = await Promise.all([reference ? getDonationSummary(reference) : null, getSettings()]);
  const prefill = donation
    ? { causeId: donation.causeId, amount: toMajor(donation.amount), currency: donation.currency, type: donation.type }
    : undefined;

  return (
    <ErrorState
      eyebrow={t.eyebrow}
      title={t.title}
      text={`${firstParam(params?.cancelled) ? t.cancelled : t.text} ${t.contact(settings.email)}`}
      actions={
        <>
          <DonateButton label={t.tryAgain} prefill={prefill} size="lg" />
          <Button href="/contact?subject=donation" variant="outline" size="lg">
            {en.hero.contactUs}
          </Button>
        </>
      }
    />
  );
}

export default function DonationFailedPage({ searchParams }: PageProps<"/donate/failed">) {
  return (
    <Suspense fallback={<FailedState />}>
      <FailedState searchParams={searchParams} />
    </Suspense>
  );
}
