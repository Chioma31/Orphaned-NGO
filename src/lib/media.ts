import type { Media } from "@/payload-types";

export type MediaRef = number | Media | null | undefined;
export type MediaSize = "thumbnail" | "card" | "hero";

export interface ImageSource {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** A populated media document, or null when the relationship was not populated or is empty. */
export function asMedia(ref: MediaRef): Media | null {
  return ref && typeof ref === "object" ? ref : null;
}

/**
 * Payload returns absolute URLs (because `serverURL` is set). For files it
 * serves itself, keep only the path so next/image treats them as local.
 */
function toSrc(url: string): string {
  if (url.startsWith("/")) return url;
  try {
    const parsed = new URL(url);
    return parsed.pathname.startsWith("/api/media/") ? parsed.pathname + parsed.search : url;
  } catch {
    return url;
  }
}

/** Image source for next/image, preferring a resized variant when it exists. */
export function imageSource(ref: MediaRef, size?: MediaSize): ImageSource | null {
  const media = asMedia(ref);
  if (!media?.url) return null;
  const variant = size ? media.sizes?.[size] : undefined;
  if (variant?.url && variant.width && variant.height) {
    return { src: toSrc(variant.url), width: variant.width, height: variant.height, alt: media.alt };
  }
  return { src: toSrc(media.url), width: media.width ?? 1200, height: media.height ?? 800, alt: media.alt };
}
