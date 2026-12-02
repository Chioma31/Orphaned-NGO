/** Globals added by the optional analytics scripts. */
interface Window {
  plausible?: ((event: string, options?: { props?: Record<string, string | number> }) => void) & { q?: unknown[] };
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
}
