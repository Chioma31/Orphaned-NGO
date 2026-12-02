"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

const LightboxViewer = dynamic(() => import("./LightboxViewer"));

export interface GalleryItem {
  /** Thumbnail shown in the grid. */
  thumb: { src: string; width: number; height: number };
  /** Full-size image shown in the lightbox. */
  full: { src: string; width: number; height: number };
  alt: string;
  caption?: string | null;
}

/**
 * Image grid that opens a keyboard-navigable lightbox with captions.
 * "grid": square tiles with a caption overlay on hover (home page).
 * "masonry": natural aspect ratios in CSS columns (project pages).
 */
export function GalleryLightbox({ items, layout = "grid" }: { items: GalleryItem[]; layout?: "grid" | "masonry" }) {
  const [index, setIndex] = useState(-1);
  if (items.length === 0) return null;

  return (
    <>
      <ul
        className={cn(
          layout === "grid"
            ? "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
            : "columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4 [&>li]:break-inside-avoid",
        )}
      >
        {items.map((item, i) => (
          <li key={`${item.full.src}-${i}`}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className={cn(
                "group relative block w-full overflow-hidden rounded-xl bg-soft",
                layout === "grid" && "aspect-square",
              )}
            >
              <Image
                src={item.thumb.src}
                width={item.thumb.width}
                height={item.thumb.height}
                // The caption already names the button; repeating it as alt text would be read twice.
                alt={item.caption ? "" : item.alt}
                sizes={layout === "grid" ? "(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
                className={cn(
                  "w-full transition-transform duration-500 group-hover:scale-105",
                  layout === "grid" ? "h-full object-cover" : "h-auto",
                )}
              />
              {item.caption ? (
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-linear-to-t from-navy/90 to-transparent p-3 pt-8 text-left text-xs font-semibold text-white transition-transform duration-300 group-hover:translate-y-0 group-focus-visible:translate-y-0">
                  {item.caption}
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>

      {index >= 0 ? <LightboxViewer items={items} index={index} onClose={() => setIndex(-1)} /> : null}
    </>
  );
}
