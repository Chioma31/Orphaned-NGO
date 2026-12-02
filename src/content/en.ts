/**
 * Interface strings (spec rule: every user-facing string comes from the
 * admin/settings or from this file). Organisation details live in site.ts.
 */

export interface NavItem {
  label: string;
  href: string;
}

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Our Impact", href: "/programs" },
  { label: "Our Projects", href: "/projects" },
  { label: "Contact Us", href: "/contact" },
];

export const legalNav: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
];

export const en = {
  skipToContent: "Skip to content",
  header: {
    mainNavLabel: "Main",
    mobileNavLabel: "Mobile",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    homeLinkLabel: "home page",
  },
  donate: {
    button: "Donate",
    buttonLong: "Donate Now",
  },
  footer: {
    quickAccess: "Quick Access",
    contact: "Contact",
    legalNavLabel: "Legal",
    rightsReserved: "All rights reserved.",
  },
  social: {
    followUs: "Follow us on",
  },
  hero: {
    since: "Since",
    viewProjects: "View Our Projects",
    contactUs: "Contact Us",
  },
} as const;
