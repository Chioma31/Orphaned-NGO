import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { en } from "@/content/en";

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

/** The 404 message, shared by not-found.tsx and global-not-found.tsx. */
export function NotFoundState() {
  return (
    <ErrorState
      eyebrow={en.errors.notFoundEyebrow}
      title={en.errors.notFoundTitle}
      text={en.errors.notFoundText}
      actions={
        <>
          <Button href="/">{en.errors.home}</Button>
          <Button href="/contact" variant="outline">
            {en.hero.contactUs}
          </Button>
        </>
      }
    />
  );
}
