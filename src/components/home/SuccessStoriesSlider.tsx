"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { en } from "@/content/en";

export interface Story {
  id: number;
  projectLabel: string;
  name: string;
  quote: string;
  impact: string;
}

const AUTOPLAY_MS = 8000;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** One large testimonial card. Autoplays every 8s; pauses on hover, on focus and for reduced motion. */
export function SuccessStoriesSlider({ stories }: { stories: Story[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = stories.length;

  useEffect(() => {
    if (paused || count < 2 || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) return null;
  const story = stories[index % count];
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={en.home.stories.title}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-2xl shadow-navy/10 sm:p-12"
    >
      <div key={story.id} aria-live={paused ? "polite" : "off"} className="animate-fade-in">
        <p className="text-[11px] font-semibold tracking-eyebrow text-primary-dark uppercase italic">
          {en.home.stories.project}: {story.projectLabel}
        </p>
        <span aria-hidden="true" className="mt-4 block font-serif text-7xl leading-none text-primary/40">
          “
        </span>
        <p className="-mt-4 font-serif text-xl font-bold text-ink">{story.name}</p>
        <blockquote className="mt-4 text-lg leading-relaxed text-slate italic">{story.quote}</blockquote>
        <p className="mt-6 rounded-xl border-l-4 border-primary bg-soft p-5 text-sm leading-relaxed">
          <strong className="font-bold text-slate">{en.home.stories.impact}</strong> {story.impact}
        </p>
      </div>

      {count > 1 ? (
        <div className="mt-8 flex items-center gap-3">
          {[
            { delta: -1, label: en.common.carouselPrevious, Icon: ChevronLeft },
            { delta: 1, label: en.common.carouselNext, Icon: ChevronRight },
          ].map(({ delta, label, Icon }) => (
            <button
              key={delta}
              type="button"
              onClick={() => go(delta)}
              aria-label={label}
              className="grid size-11 place-items-center rounded-full border-2 border-primary-dark text-primary-dark transition hover:bg-primary-dark hover:text-white"
            >
              <Icon aria-hidden="true" className="size-5" />
            </button>
          ))}
          <span className="ml-2 text-xs text-muted">{en.common.slideOf(index + 1, count)}</span>
        </div>
      ) : null}
    </div>
  );
}
