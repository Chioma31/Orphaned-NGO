"use client";

import { Share2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { SocialIcon } from "@/components/ui/SocialLinks";
import { en } from "@/content/en";
import { cn } from "@/lib/utils";

const canNativeShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";
const noop = () => () => {};

const pill =
  "inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-xs font-bold tracking-wider text-white uppercase transition hover:-translate-y-px hover:brightness-110";

/** Facebook, X and WhatsApp share links; Instagram copies the link (it has no web share URL). */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const nativeShare = useSyncExternalStore(noop, canNativeShare, () => false);
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(title);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt(en.blog.copyLink, url);
    }
  }

  return (
    <div>
      <ul className="flex flex-wrap gap-3">
        {nativeShare ? (
          <li className="sm:hidden">
            <button
              type="button"
              onClick={() => navigator.share({ title, url }).catch(() => undefined)}
              className={cn(pill, "bg-primary-dark")}
            >
              <Share2 aria-hidden="true" className="size-4" /> {en.blog.shareNative}
            </button>
          </li>
        ) : null}
        <li>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(pill, "bg-[#1877F2]")}
          >
            <SocialIcon network="facebook" /> Facebook
          </a>
        </li>
        <li>
          <a
            href={`https://x.com/intent/post?url=${encodedUrl}&text=${encodedText}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(pill, "bg-black")}
          >
            <SocialIcon network="x" /> X
          </a>
        </li>
        <li>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(pill, "bg-[#1D7A44]")}
          >
            WhatsApp
          </a>
        </li>
        <li>
          <button
            type="button"
            onClick={copyLink}
            className={cn(pill, "bg-linear-to-r from-[#833AB4] via-[#C13584] to-[#E1306C]")}
          >
            <SocialIcon network="instagram" /> Instagram
          </button>
        </li>
      </ul>
      <p role="status" className={cn("mt-3 text-sm font-semibold text-primary-dark", !copied && "sr-only")}>
        {copied ? en.blog.linkCopied : ""}
      </p>
    </div>
  );
}
