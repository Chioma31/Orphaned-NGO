import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/ui/Button";
import { en } from "@/content/en";

/** Shown when a page calls notFound(), e.g. an unknown project or post slug. */
export default function NotFound() {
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
