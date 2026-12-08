import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Centred page container, max ~1280px with 24px side padding. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-6", className)} {...props} />;
}

const sectionTones = {
  white: "bg-white",
  soft: "bg-soft",
  mint: "bg-mint",
  lavender: "bg-lavender",
  navy: "bg-navy text-white",
} as const;

export type SectionTone = keyof typeof sectionTones;

/** Full-width page section with the standard vertical rhythm. */
export function Section({
  tone = "white",
  className,
  children,
  ...props
}: ComponentProps<"section"> & { tone?: SectionTone }) {
  return (
    <section data-reveal="" className={cn("py-16 lg:py-24", sectionTones[tone], className)} {...props}>
      <Container>{children}</Container>
    </section>
  );
}

/** Small uppercase italic label shown above section headings. */
export function Eyebrow({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-[11px] font-semibold tracking-eyebrow text-primary-dark uppercase italic sm:text-xs",
        className,
      )}
      {...props}
    />
  );
}

/** Short teal bar used under some headings. */
export function AccentBar({ className, center = false }: { className?: string; center?: boolean }) {
  return (
    <span aria-hidden="true" className={cn("block h-1 w-12 rounded-full bg-primary", center && "mx-auto", className)} />
  );
}

/** Bold italic lead paragraph with a teal left border. */
export function LeadQuote({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "border-l-[3px] border-primary pl-5 text-lg leading-relaxed font-bold text-slate italic",
        className,
      )}
      {...props}
    />
  );
}

/** Light grey box with a teal left border, e.g. "Impact:" or "Core Objective". */
export function Callout({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border-l-4 border-primary bg-soft p-5 text-sm leading-relaxed", className)}>
      <strong className="font-bold text-slate">{label}</strong> {children}
    </div>
  );
}

/** Tiny uppercase tag, e.g. blog categories. */
export function Chip({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold tracking-wider text-primary-dark uppercase",
        className,
      )}
      {...props}
    />
  );
}

const iconTileTones = {
  teal: "bg-primary/10 text-primary-dark",
  white: "bg-white text-primary-dark shadow-sm",
  translucent: "bg-white/20 text-white",
} as const;

/** Rounded square holding an icon. */
export function IconTile({
  tone = "teal",
  size = "md",
  className,
  children,
}: {
  tone?: keyof typeof iconTileTones;
  size?: "sm" | "md";
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-xl [&_svg]:size-5",
        size === "sm" ? "size-10" : "size-12",
        iconTileTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** White rounded card with a hairline border and a soft shadow that rises on hover or focus. */
export const cardClass =
  "overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-[box-shadow,translate] duration-300 hover:-translate-y-1 hover:shadow-xl focus-within:-translate-y-1 focus-within:shadow-xl [&_img]:transition-transform [&_img]:duration-700 hover:[&_img]:scale-105";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div data-reveal-item="" className={cn(cardClass, className)} {...props} />;
}
