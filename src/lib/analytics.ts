export type EventProps = Record<string, string | number>;

/** Send a custom event to whichever analytics provider is loaded (none, Plausible or GA4). */
export function trackEvent(name: string, props: EventProps = {}): void {
  window.plausible?.(name, { props });
  window.gtag?.("event", name, props);
}
