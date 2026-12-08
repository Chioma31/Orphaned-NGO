"use client";

import { useEffect, useRef, useState } from "react";

const DURATION_MS = 1400;
const format = new Intl.NumberFormat("en-NG");

/**
 * Number that counts up when it scrolls into view. The server renders the
 * final value (correct without JavaScript and for search engines); reduced
 * motion skips the animation.
 */
export function StatCounter({ value, suffix = "", label }: { value: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / DURATION_MS);
          const eased = 1 - (1 - progress) ** 3;
          setDisplay(Math.round(value * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <div ref={ref} data-reveal-item="" className="flex h-full flex-col items-center text-center">
      <p className="font-serif text-4xl leading-none font-black whitespace-nowrap text-white tabular-nums sm:text-5xl">
        <span aria-hidden="true">
          {format.format(display)}
          {suffix}
        </span>
        <span className="sr-only">
          {format.format(value)}
          {suffix}
        </span>
      </p>
      <p className="mt-3 max-w-[16ch] text-xs font-semibold tracking-[0.2em] text-balance text-white/80 uppercase lg:max-w-none lg:whitespace-nowrap">
        {label}
      </p>
    </div>
  );
}
