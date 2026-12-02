import { cn } from "@/lib/utils";
import { AccentBar, Container, Eyebrow } from "@/components/ui/primitives";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /**
   * "light": light-weight Title Case heading (Blog, Impact, Projects, Contact).
   * "bold": uppercase black heading with an accent bar (About Us).
   */
  variant?: "light" | "bold";
}

/** Solid dark-teal banner at the top of inner pages. */
export function PageHero({ eyebrow, title, subtitle, variant = "light" }: PageHeroProps) {
  const bold = variant === "bold";
  return (
    <section className="bg-primary-dark text-white">
      <Container className="flex min-h-56 flex-col items-center justify-center py-16 text-center lg:min-h-[290px]">
        {eyebrow ? <Eyebrow className="mb-4 text-white/80">{eyebrow}</Eyebrow> : null}
        <h1
          className={cn(
            "font-serif text-4xl lg:text-5xl",
            bold ? "font-black tracking-tight uppercase" : "font-light tracking-[0.02em]",
          )}
        >
          {title}
        </h1>
        {bold ? <AccentBar center className="mt-6" /> : null}
        {subtitle ? <p className="mt-4 max-w-xl text-sm text-white/80">{subtitle}</p> : null}
      </Container>
    </section>
  );
}
