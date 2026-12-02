"use client";

import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/styles.css";
import type { GalleryItem } from "./GalleryLightbox";

/** The lightbox itself, split out so its library and CSS load only when a photo is opened. */
export default function LightboxViewer({
  items,
  index,
  onClose,
}: {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
}) {
  return (
    <Lightbox
      open
      index={index}
      close={onClose}
      plugins={[Captions]}
      slides={items.map((item) => ({
        src: item.full.src,
        width: item.full.width,
        height: item.full.height,
        alt: item.alt,
        description: item.caption ?? undefined,
      }))}
    />
  );
}
