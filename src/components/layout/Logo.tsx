import { HeartHandshake } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/media/MediaImage";
import { en } from "@/content/en";
import type { MediaRef } from "@/lib/media";
import { cn } from "@/lib/utils";

interface LogoProps {
  orgName: string;
  line1: string;
  line2: string;
  logo?: MediaRef;
  className?: string;
}

/** Logo tile + two-line serif wordmark. Uses the uploaded logo mark when there is one. */
export function Logo({ orgName, line1, line2, logo, className }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label={`${orgName} ${en.header.homeLinkLabel}`}
      className={cn("flex min-w-0 items-center gap-3", className)}
    >
      <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary-dark text-white shadow-lg shadow-primary-dark/30 sm:size-14">
        {logo ? (
          <MediaImage media={logo} size="thumbnail" fill sizes="56px" alt="" className="object-contain p-1.5" />
        ) : (
          <HeartHandshake aria-hidden="true" className="size-6 sm:size-7" />
        )}
      </span>
      <span className="min-w-0 font-serif text-[11px] leading-snug font-black uppercase sm:text-sm xl:text-[15px] 2xl:text-lg">
        <span className="block text-slate">{line1}</span>
        <span className="block text-primary-dark">{line2}</span>
      </span>
    </Link>
  );
}
