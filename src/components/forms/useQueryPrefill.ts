"use client";

import { useEffect, useRef } from "react";

/**
 * Read one query-string value after the page loads and hand it to `apply`.
 * Lets a form be part of the prerendered page (no Suspense swap that would
 * wipe what the visitor already typed) while still honouring links such as
 * /contact?subject=partnership or /donate?cause=12.
 */
export function useQueryPrefill(name: string, apply: (value: string) => void) {
  const applyRef = useRef(apply);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get(name);
    if (value) applyRef.current(value);
  }, [name]);
}
