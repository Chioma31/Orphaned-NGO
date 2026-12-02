"use client";

import Script from "next/script";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import { en } from "@/content/en";

const KEY = "analytics-consent";
const CHANGE = "analytics-consent-change";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}
const getConsent = () => window.localStorage.getItem(KEY);

function setConsent(value: "granted" | "denied") {
  window.localStorage.setItem(KEY, value);
  window.dispatchEvent(new Event(CHANGE));
}

/** Google Analytics 4, loaded only after the visitor accepts cookies. */
export function Ga4({ measurementId }: { measurementId: string }) {
  // "unknown" on the server, so the notice never flashes before we can read localStorage.
  const consent = useSyncExternalStore(subscribe, getConsent, () => "unknown");

  if (consent === "granted") {
    return (
      <>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',${JSON.stringify(measurementId)},{anonymize_ip:true});`}
        </Script>
      </>
    );
  }
  if (consent !== null) return null;

  return (
    <div
      role="region"
      aria-label={en.analytics.label}
      className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-2xl flex-col gap-4 rounded-2xl bg-navy p-5 text-sm text-white shadow-2xl sm:flex-row sm:items-center"
    >
      <p className="flex-1">{en.analytics.text}</p>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => setConsent("granted")}>
          {en.analytics.accept}
        </Button>
        <Button size="sm" variant="dark" onClick={() => setConsent("denied")}>
          {en.analytics.decline}
        </Button>
      </div>
    </div>
  );
}
