import type { Metadata } from "next";
import { ErrorState } from "@/components/ErrorState";
import { SiteDocument } from "@/components/layout/SiteDocument";
import { Button } from "@/components/ui/Button";
import { en } from "@/content/en";
import "./(site)/globals.css";

export const metadata: Metadata = { title: en.errors.notFoundTitle, robots: { index: false } };

/**
 * 404 for URLs that match no route. Needed because the app has two root
 * layouts (site and admin), so there is no single layout to build it from.
 */
export default function GlobalNotFound() {
  return (
    <SiteDocument>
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
    </SiteDocument>
  );
}
