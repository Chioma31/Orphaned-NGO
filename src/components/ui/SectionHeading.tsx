import { cn } from "@/lib/utils";
import { Eyebrow } from "./primitives";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  /** Use "dark" on navy backgrounds. */
  tone?: "light" | "dark";
  as?: "h1" | "h2" | "h3";
  className?: string;
}

/** Eyebrow + uppercase serif heading + optional subtitle, as used on every home section. */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  tone = "light",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={cn("mb-12 lg:mb-14", centered && "mx-auto text-center", className)}>
      {eyebrow ? <Eyebrow className={cn("mb-3", tone === "dark" && "text-primary")}>{eyebrow}</Eyebrow> : null}
      <Heading
        className={cn(
          "font-serif text-3xl leading-tight font-black tracking-tight uppercase sm:text-4xl lg:text-5xl",
          tone === "dark" ? "text-white" : "text-ink",
        )}
      >
        {title}
      </Heading>
      {subtitle ? (
        <p className={cn("mt-4 max-w-2xl", centered && "mx-auto", tone === "dark" ? "text-white/80" : "text-muted")}>
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}
