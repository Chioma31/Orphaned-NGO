"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/ui/Button";
import { en } from "@/content/en";

/** Shown when a page throws. Rendered inside the site layout, so the header and footer stay. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorState
      eyebrow={en.errors.serverEyebrow}
      title={en.errors.serverTitle}
      text={en.errors.serverText}
      actions={
        <>
          <Button onClick={reset}>{en.errors.tryAgain}</Button>
          <Button href="/" variant="outline">
            {en.errors.home}
          </Button>
        </>
      }
    />
  );
}
