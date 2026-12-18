/**
 * Organisation details (spec section 0).
 *
 * DEMO VALUES used by `pnpm seed` to fill the Settings global (the website
 * reads Settings, not this file). Every value is fake; see TODO-CONTENT.md.
 */

import type { SocialNetwork } from "./options";

export interface SocialLink {
  network: SocialNetwork;
  label: string;
  url: string;
}

export const site = {
  name: "Love Without Bias",
  shortName: "LWB",
  wordmark: {
    line1: "Love Without",
    line2: "Bias",
  },
  tagline: "Care for Every Child, Shelter for Every Survivor",
  /** The tagline split across the two lines of the home hero heading. */
  taglineLines: ["Love Without Bias.", "Hope Without Limits."],
  heroSubtitle:
    "We care for orphaned children, displaced families and survivors of abuse: safe shelter, healing, education and a fresh start, for everyone, without bias. We also treat victims suffering from serious ailments.",
  footerDescription:
    "A non-profit caring for orphaned, displaced and abused people with shelter, healing, education and love, without bias.",
  foundedYear: 2015,
  country: "Nigeria",
  address: "Ring Rd 2, Abuja 9001101, Federal Capital Territory, Nigeria",
  email: "support@lwbprojects.org",
  phone: "+1 360 207 4793",
  /** Digits only, for tel: links. */
  phoneHref: "+13602074793",
  domain: "www.lwbprojects.org",
  officeHours: [
    { days: "Monday – Friday", hours: "9:00 – 17:00" },
    { days: "Saturday", hours: "10:00 – 14:00" },
    { days: "Sunday", hours: "Closed" },
  ],
  socials: [
    // The three accounts below are shown first because the footer lists only the first three.
    { network: "x", label: "X", url: "https://x.com/Lwbporg" },
    { network: "instagram", label: "Instagram", url: "https://www.instagram.com/lovewithoutbiass" },
    { network: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@love.without.biases" },
    { network: "facebook", label: "Facebook", url: "https://www.facebook.com" },
    { network: "youtube", label: "YouTube", url: "https://www.youtube.com" },
  ] satisfies SocialLink[],
} as const;
