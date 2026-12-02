import Image from "next/image";
import { imageSource, type MediaRef, type MediaSize } from "@/lib/media";
import { cn } from "@/lib/utils";

interface MediaImageProps {
  media: MediaRef;
  size?: MediaSize;
  /** Fill the (positioned) parent instead of using intrinsic dimensions. */
  fill?: boolean;
  sizes?: string;
  className?: string;
  preload?: boolean;
  /** Override the alt text from the media library (e.g. "" for decorative use). */
  alt?: string;
}

/** next/image for a Payload media document. Renders nothing if the image is missing. */
export function MediaImage({ media, size, fill = false, sizes, className, preload, alt }: MediaImageProps) {
  const source = imageSource(media, size);
  if (!source) return null;
  const altText = alt ?? source.alt;
  return fill ? (
    <Image src={source.src} alt={altText} sizes={sizes} preload={preload}
      fetchPriority={preload ? "high" : undefined} fill className={cn("object-cover", className)} />
  ) : (
    <Image
      src={source.src}
      alt={altText}
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      width={source.width}
      height={source.height}
      className={className}
    />
  );
}
