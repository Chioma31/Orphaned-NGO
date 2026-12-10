import { Users } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/media/MediaImage";
import { GoalBar } from "@/components/ui/GoalBar";
import { cardClass } from "@/components/ui/primitives";
import { en } from "@/content/en";
import type { FundraiserTotals } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { toMinor } from "@/lib/payments/money";
import { cn } from "@/lib/utils";
import type { Fundraiser } from "@/payload-types";

const t = en.fundraisers;

/** Photo-led fundraiser card. The whole card links to the fundraiser's page, where the donate form is. */
export function FundraiserCard({
  fundraiser,
  totals,
  headingLevel = "h3",
}: {
  fundraiser: Fundraiser;
  totals: FundraiserTotals;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  const active = fundraiser.status === "active";
  return (
    <article data-reveal-item="" className={cn(cardClass, "group relative flex h-full flex-col overflow-hidden")}>
      <div className="relative h-56 bg-soft">
        <MediaImage
          media={fundraiser.coverImage}
          size="card"
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={cn("transition-transform duration-500 group-hover:scale-105", !active && "grayscale-[40%]")}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-t from-navy/70 via-transparent to-transparent"
        />
        {fundraiser.endDate && active ? (
          <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink">
            {t.endsOn(formatDate(fundraiser.endDate))}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <Heading className="font-serif text-xl leading-snug font-semibold text-heading-teal">
          <Link
            href={`/fundraisers/${fundraiser.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {fundraiser.title}
          </Link>
        </Heading>
        <p className="mt-3 line-clamp-3 text-sm text-muted">{fundraiser.summary}</p>
        <GoalBar raised={totals.raised} goal={toMinor(fundraiser.goalAmount)} currency="USD" className="mt-5" />
        <p className="mt-2 mb-5 inline-flex items-center gap-1.5 text-xs text-muted">
          <Users aria-hidden="true" className="size-3.5" /> {t.supporters(totals.donors)}
        </p>
        {/* A real link above the card-wide one; "Give Now" jumps straight to the donate form. */}
        <Link
          href={`/fundraisers/${fundraiser.slug}${active ? "#donate" : ""}`}
          aria-label={`${active ? t.giveNow : t.readStory}: ${fundraiser.title}`}
          className={cn(
            "relative z-10 mt-auto inline-flex min-h-11 items-center justify-center rounded-full text-sm font-semibold transition",
            active
              ? "bg-primary-dark text-white hover:bg-primary"
              : "border border-border text-slate hover:border-primary-dark",
          )}
        >
          {active ? t.giveNow : t.readStory}
        </Link>
      </div>
    </article>
  );
}
