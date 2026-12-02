import { HeartHandshake } from "lucide-react";
import Link from "next/link";
import { en } from "@/content/en";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

/** Teal logo tile + two-line serif wordmark. The mark is a placeholder until a real logo is supplied. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${site.name} ${en.header.homeLinkLabel}`}
      className={cn("flex min-w-0 items-center gap-3", className)}
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-dark text-white shadow-lg shadow-primary-dark/30 sm:size-14">
        <HeartHandshake aria-hidden="true" className="size-6 sm:size-7" />
      </span>
      <span className="min-w-0 font-serif text-[11px] leading-snug font-black uppercase sm:text-sm xl:text-[15px] 2xl:text-lg">
        <span className="block text-slate">{site.wordmark.line1}</span>
        <span className="block text-primary-dark">{site.wordmark.line2}</span>
      </span>
    </Link>
  );
}
