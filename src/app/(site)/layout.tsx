import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteDocument } from "@/components/layout/SiteDocument";
import { env } from "@/env";
import { getSettings } from "@/lib/data";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: { default: settings.orgName, template: `%s | ${settings.orgName}` },
    description: settings.heroSubtitle,
    openGraph: { siteName: settings.orgName, type: "website", locale: "en_NG" },
  };
}

/**
 * Root layout for the public website. The Payload admin has its own root
 * layout in the (payload) route group, so there is no shared src/app/layout.tsx.
 */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteDocument>{children}</SiteDocument>;
}
