import { CheckCircle2, Clock } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackDonation } from "@/components/analytics/TrackDonation";
import { NewsletterForm } from "@/components/forms/NewsletterForm";
import { ShareButtons } from "@/components/ShareButtons";
import { Button } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { en } from "@/content/en";
import { env } from "@/env";
import { getSettings } from "@/lib/data";
import { firstParam } from "@/lib/format";
import { formatMoney, toMajor } from "@/lib/payments/money";
import { getDonationSummary } from "@/lib/services/donations";

export const metadata: Metadata = { title: en.donate.thankYou.title, robots: { index: false } };

const t = en.donate.thankYou;

async function Receipt({ searchParams }: { searchParams: PageProps<"/donate/thank-you">["searchParams"] }) {
  const reference = firstParam((await searchParams).ref);
  const donation = reference ? await getDonationSummary(reference) : null;
  if (!donation) return <p>{t.text}</p>;
  const pending = donation.status !== "successful";
  return (
    <>
      {pending ? null : (
        <TrackDonation
          reference={donation.reference}
          amount={toMajor(donation.amount + donation.fee)}
          currency={donation.currency}
        />
      )}
      <p className="flex items-start justify-center gap-2">
        {pending ? <Clock aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary-dark" /> : null}
        {pending ? t.pending : t.text}
      </p>
      <dl className="mx-auto mt-8 grid max-w-sm gap-3 rounded-2xl bg-soft p-6 text-left text-sm">
        <div className="flex justify-between gap-4">
          <dt>{t.amount}</dt>
          <dd className="font-bold text-ink">{formatMoney(donation.amount + donation.fee, donation.currency)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt>{t.reference}</dt>
          <dd className="font-mono text-xs break-all text-ink">{donation.reference}</dd>
        </div>
      </dl>
    </>
  );
}

/** Calm success page after the server has verified the payment. */
export default async function ThankYouPage({ searchParams }: PageProps<"/donate/thank-you">) {
  const settings = await getSettings();
  return (
    <section className="bg-mint py-20 lg:py-28">
      <Container className="max-w-2xl text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto size-14 text-primary-dark" />
        <Eyebrow className="mt-6">{t.eyebrow}</Eyebrow>
        <h1 className="mt-3 font-serif text-3xl font-black text-ink uppercase sm:text-4xl">{t.title}</h1>
        <div className="mt-6">
          <Suspense fallback={<p>{t.text}</p>}>
            <Receipt searchParams={searchParams} />
          </Suspense>
        </div>

        <div className="mt-12 grid gap-8 text-left sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-6">
            <h2 className="mb-4 font-serif text-lg font-bold text-ink">{t.share}</h2>
            <ShareButtons url={env.NEXT_PUBLIC_SITE_URL} title={t.shareText(settings.orgName)} />
          </div>
          <div className="rounded-2xl bg-primary-dark p-6 text-white">
            <h2 className="mb-4 font-serif text-lg font-bold">{t.newsletter}</h2>
            <NewsletterForm />
          </div>
        </div>

        <Button href="/" variant="outline" className="mt-12">
          {t.home}
        </Button>
      </Container>
    </section>
  );
}
