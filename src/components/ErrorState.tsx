import type { ReactNode } from "react";
import { Container, Eyebrow } from "@/components/ui/primitives";

/** Centred message used by the 404 and error pages. */
export function ErrorState({
  eyebrow,
  title,
  text,
  actions,
}: {
  eyebrow: string;
  title: string;
  text: string;
  actions: ReactNode;
}) {
  return (
    <section className="bg-soft py-24 lg:py-32">
      <Container className="max-w-2xl text-center">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-4 font-serif text-4xl font-black text-ink uppercase sm:text-5xl">{title}</h1>
        <p className="mt-6">{text}</p>
        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">{actions}</div>
      </Container>
    </section>
  );
}
