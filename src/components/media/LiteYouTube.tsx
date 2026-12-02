"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { en } from "@/content/en";

/**
 * YouTube facade: a thumbnail and play button. The (privacy-enhanced)
 * YouTube iframe loads only when the visitor clicks, keeping pages fast.
 */
export function LiteYouTube({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);

  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-linear-to-br from-heading-teal to-navy shadow-xl">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={en.common.play(title)}
          className="group absolute inset-0 grid place-items-center"
        >
          {!thumbFailed ? (
            <Image
              src={`https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg`}
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover opacity-80 transition-opacity group-hover:opacity-100"
              onError={() => setThumbFailed(true)}
            />
          ) : null}
          <span className="relative grid size-16 place-items-center rounded-full bg-primary-dark text-white shadow-lg transition-transform group-hover:scale-110">
            <Play aria-hidden="true" className="ml-1 size-7 fill-current" />
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy/90 to-transparent p-4 pt-10 text-left font-serif text-sm font-bold text-white">
            {title}
          </span>
        </button>
      )}
    </div>
  );
}
