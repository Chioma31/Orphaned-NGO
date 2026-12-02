import Script from "next/script";
import { getSettings } from "@/lib/data";
import { Ga4 } from "./Ga4";

/** Loads the analytics provider chosen in Site settings → Analytics (nothing by default). */
export async function Analytics() {
  const { analytics } = await getSettings();
  const siteId = analytics?.siteId?.trim();
  if (!siteId || analytics?.provider === "none") return null;

  if (analytics?.provider === "plausible") {
    return (
      <>
        {/* Queue events sent before the script loads. Plausible uses no cookies, so no notice is needed. */}
        <Script id="plausible-init" strategy="afterInteractive">
          {"window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}"}
        </Script>
        <Script src="https://plausible.io/js/script.js" data-domain={siteId} strategy="afterInteractive" />
      </>
    );
  }
  return <Ga4 measurementId={siteId} />;
}
