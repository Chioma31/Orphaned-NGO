import Link from "next/link";
import { MediaImage } from "@/components/media/MediaImage";
import { en } from "@/content/en";
import type { MediaRef } from "@/lib/media";
import { cn } from "@/lib/utils";

interface LogoProps {
  line1: string;
  line2: string;
  logo?: MediaRef;
  className?: string;
}

/** "LWB" monogram with a small heart; same design as src/app/icon.svg. */
function LwbMark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="size-full">
      <path
        d="M32 52s-6-3.6-6-7.6c0-2 1.6-3.4 3.3-3.4 1.2 0 2.2.6 2.7 1.5.5-.9 1.5-1.5 2.7-1.5 1.7 0 3.3 1.4 3.3 3.4 0 4-6 7.6-6 7.6z"
        className="fill-primary"
      />
      <text x="32" y="33" textAnchor="middle" className="fill-white font-serif" fontWeight="700" fontSize="21">
        LWB
      </text>
    </svg>
  );
}

/** Logo tile + two-line serif wordmark. Uses the uploaded logo mark when there is one. */
export function Logo({ line1, line2, logo, className }: LogoProps) {
  return (
    <Link href="/" className={cn("flex min-w-0 items-center gap-3", className)}>
      <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-dark text-white shadow-lg shadow-primary-dark/30 sm:size-14">
        {logo ? (
          <MediaImage media={logo} size="thumbnail" fill sizes="56px" alt="" className="object-contain p-1.5" />
        ) : (
          <LwbMark />
        )}
      </span>
      <span className="sr-only min-w-0 font-serif leading-snug font-black uppercase sm:not-sr-only sm:text-sm xl:text-[15px] 2xl:text-lg">
        <span className="block text-slate">{line1}</span>
        <span className="block text-primary-dark">{line2}</span>
        <span className="sr-only">, {en.header.homeLinkLabel}</span>
      </span>
    </Link>
  );
}
