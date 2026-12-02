import { MediaImage } from "@/components/media/MediaImage";
import { AccentBar, Callout, Eyebrow } from "@/components/ui/primitives";
import { en } from "@/content/en";
import type { AdvocacyItem } from "@/payload-types";

/** Square campaign poster with an uppercase title (home page carousel). */
export function AdvocacyPosterCard({ item }: { item: AdvocacyItem }) {
  return (
    <article className="h-full overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
      <div className="relative aspect-square bg-soft">
        <MediaImage
          media={item.image}
          size="card"
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 80vw"
        />
      </div>
      <div className="p-5">
        <h3 className="text-sm font-bold tracking-wide text-ink uppercase">{item.shortTitle}</h3>
        <AccentBar className="mt-3 w-8" />
      </div>
    </article>
  );
}

/** Wide advocacy card: poster on the left, text and core objective on the right (Our Impact page). */
export function AdvocacyFocusCard({ item }: { item: AdvocacyItem }) {
  return (
    <article className="grid gap-8 rounded-[2rem] bg-white p-6 shadow-xl shadow-navy/5 sm:p-8 md:grid-cols-[minmax(0,380px)_1fr] md:gap-0">
      <div className="relative aspect-[19/11] overflow-hidden rounded-2xl bg-soft md:mr-8">
        <MediaImage media={item.image} size="card" fill sizes="(min-width: 768px) 380px, 100vw" />
      </div>
      <div className="md:border-l md:border-border md:pl-8">
        <Eyebrow>{en.impact.advocacyFocus}</Eyebrow>
        <h3 className="mt-2 font-serif text-2xl font-bold text-ink">{item.title}</h3>
        <p className="mt-3">{item.description}</p>
        <Callout label={`${en.impact.coreObjective}:`} className="mt-5">
          {item.coreObjective}
        </Callout>
      </div>
    </article>
  );
}
