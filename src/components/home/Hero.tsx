import { en } from "@/content/en";
import { site } from "@/content/site";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/primitives";

/**
 * Home S1. Phase 1 uses a navy gradient; Phase 3 adds the full-bleed hero
 * photo (from the settings global) under the same dark overlay.
 */
export function Hero() {
  const [line1, line2] = site.taglineLines;
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-primary-dark)_0%,transparent_60%)] opacity-60"
      />
      <Container className="relative flex min-h-[560px] flex-col items-center justify-center py-24 text-center">
        <p className="mb-6 rounded-full border border-primary px-4 py-1.5 text-[10px] font-semibold tracking-[0.3em] text-primary uppercase">
          {en.hero.since} {site.foundedYear}
        </p>
        <h1 className="font-serif text-4xl leading-tight font-black sm:text-5xl lg:text-6xl">
          <span className="block">{line1}</span>
          <span className="block text-primary">{line2}</span>
        </h1>
        <p className="mt-6 max-w-xl text-white/90">{site.heroSubtitle}</p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Button href="/projects">{en.hero.viewProjects}</Button>
          <Button href="/contact" variant="dark">
            {en.hero.contactUs}
          </Button>
        </div>
      </Container>
    </section>
  );
}
