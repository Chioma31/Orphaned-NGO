/**
 * Organisation details (spec section 0).
 *
 * DEMO VALUES: every value here is fake and listed in TODO-CONTENT.md.
 * In Phase 2 these move into the Payload `settings` global so they can be
 * edited in the admin panel; this file then becomes the seed source.
 */

export type SocialNetwork = "facebook" | "x" | "instagram" | "youtube" | "tiktok";

export interface SocialLink {
  network: SocialNetwork;
  label: string;
  url: string;
}

export const site = {
  name: "Hope Rising Foundation for Women and Children",
  shortName: "HRF",
  wordmark: {
    line1: "Hope Rising Foundation for Women",
    line2: "and Children",
  },
  tagline: "Restoring Hope, Building Futures",
  /** The tagline split across the two lines of the home hero heading. */
  taglineLines: ["Restoring Hope,", "Building Futures."],
  heroSubtitle:
    "We stand with women, children and less-privileged families across Nigeria through protection, education, health care and economic empowerment.",
  footerDescription:
    "A non-profit organisation working alongside communities to protect the rights, health and dignity of women, children and vulnerable families.",
  foundedYear: 2015,
  country: "Nigeria",
  address: "12 Demo Close, Wuse II, Abuja, FCT, Nigeria",
  email: "info@hoperising.example.org",
  phone: "+234 800 000 0000",
  /** Digits only, for tel: links. */
  phoneHref: "+2348000000000",
  domain: "hoperising.example.org",
  officeHours: [
    { days: "Monday – Friday", hours: "9:00 – 17:00" },
    { days: "Saturday", hours: "10:00 – 14:00" },
    { days: "Sunday", hours: "Closed" },
  ],
  socials: [
    { network: "facebook", label: "Facebook", url: "https://www.facebook.com" },
    { network: "x", label: "X", url: "https://x.com" },
    { network: "instagram", label: "Instagram", url: "https://www.instagram.com" },
    { network: "youtube", label: "YouTube", url: "https://www.youtube.com" },
    { network: "tiktok", label: "TikTok", url: "https://www.tiktok.com" },
  ] satisfies SocialLink[],
} as const;
