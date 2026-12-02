"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useState, type ReactNode } from "react";
import { en } from "@/content/en";
import { cn } from "@/lib/utils";

/**
 * Horizontal swipe/drag carousel with overlaid prev/next buttons.
 * `slideClassName` sets each slide's width (e.g. "basis-4/5 sm:basis-1/2").
 */
export function Carousel({
  children,
  slideClassName,
  label,
  counter = false,
  className,
}: {
  children: ReactNode;
  slideClassName: string;
  label: string;
  /** Show a "2/14" pill in the top-right corner. */
  counter?: boolean;
  className?: string;
}) {
  const [viewportRef, embla] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps" });
  const [state, setState] = useState({ canPrev: false, canNext: false, selected: 0, snaps: 0 });
  const slides = Children.toArray(children);

  const update = useCallback(() => {
    if (!embla) return;
    setState({
      canPrev: embla.canScrollPrev(),
      canNext: embla.canScrollNext(),
      selected: embla.selectedScrollSnap(),
      snaps: embla.scrollSnapList().length,
    });
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    embla.on("init", update).on("reInit", update).on("select", update);
    const frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      embla.off("init", update).off("reInit", update).off("select", update);
    };
  }, [embla, update]);

  const arrow =
    "absolute top-1/2 z-10 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-slate shadow-lg transition hover:text-primary-dark disabled:pointer-events-none disabled:opacity-0";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className={cn("relative", className)}>
      <div ref={viewportRef} className="overflow-hidden">
        <div className="-ml-4 flex touch-pan-y">
          {slides.map((slide, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={en.common.slideOf(i + 1, slides.length)}
              className={cn("min-w-0 shrink-0 grow-0 pl-4", slideClassName)}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      {counter && slides.length > 1 ? (
        <span
          aria-live="polite"
          className="absolute top-4 right-4 z-10 rounded-full bg-navy/70 px-3 py-1 text-xs font-semibold text-white"
        >
          {state.selected + 1}/{slides.length}
        </span>
      ) : null}

      {state.snaps > 1 ? (
        <>
          <button
            type="button"
            onClick={() => embla?.scrollPrev()}
            disabled={!state.canPrev}
            aria-label={en.common.carouselPrevious}
            className={cn(arrow, "left-2 lg:-left-5")}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => embla?.scrollNext()}
            disabled={!state.canNext}
            aria-label={en.common.carouselNext}
            className={cn(arrow, "right-2 lg:-right-5")}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </>
      ) : null}
    </div>
  );
}
