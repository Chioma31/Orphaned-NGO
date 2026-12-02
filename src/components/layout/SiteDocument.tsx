import { Inter, Merriweather } from "next/font/google";
import type { ReactNode } from "react";
import { DonateModal } from "@/components/donate/DonateModal";
import { Analytics } from "@/components/analytics/Analytics";
import { en } from "@/content/en";
import { getDonateConfig } from "@/lib/donate-config";
import { Footer } from "./Footer";
import { Header } from "./Header";

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-merriweather",
  display: "swap",
});

// Normal style only: the few italic labels use the browser-slanted face, saving a 50KB font download.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** <html> shell for the public site: fonts, skip link, header, footer and the donate modal. */
export async function SiteDocument({ children }: { children: ReactNode }) {
  const donateConfig = await getDonateConfig();
  return (
    <html lang="en" className={`${merriweather.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-navy px-5 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          {en.skipToContent}
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <DonateModal config={donateConfig} />
        <Analytics />
      </body>
    </html>
  );
}
