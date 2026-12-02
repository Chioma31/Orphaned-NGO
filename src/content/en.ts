/**
 * Interface strings (spec rule: every user-facing string comes from the
 * admin/settings or from this file). Organisation details and page copy
 * live in the admin; this file holds labels, headings and fixed UI text.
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

export const contactSubjectLabels = {
  general: "General Inquiry",
  partnership: "Partnership Opportunity",
  donation: "Donation Information",
  program: "Program Application",
  volunteer: "Volunteer",
} as const;

export const thematicAreaLabels: Record<string, string> = {
  gbv: "Gender-based violence",
  education: "Education",
  health: "Health",
  "economic-empowerment": "Economic empowerment",
  "crisis-response": "Crisis response",
  advocacy: "Advocacy & rights",
};

export const socialLabels: Record<string, string> = {
  facebook: "Facebook",
  x: "X",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
};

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
  common: {
    readMore: "Read More",
    viewAll: "View All",
    previous: "Previous",
    next: "Next",
    pageOf: (page: number, total: number) => `Page ${page} of ${total}`,
    pagination: "Pagination",
    present: "Present",
    carouselPrevious: "Previous slide",
    carouselNext: "Next slide",
    slideOf: (n: number, total: number) => `${n} of ${total}`,
    closeLightbox: "Close",
    play: (title: string) => `Play video: ${title}`,
  },
  hero: {
    since: "Since",
    viewProjects: "View Our Projects",
    contactUs: "Contact Us",
  },
  home: {
    values: { eyebrow: "Core Values", title: "What Makes Us Unique" },
    about: { eyebrow: "The Foundation", title: "About Us", cta: "Read More About Us" },
    advocacy: {
      eyebrow: "Voices of Change",
      title: "Our Advocacy",
      intro:
        "We speak up with and for women and children, so that laws, services and community norms protect their rights.",
    },
    projects: {
      eyebrow: "Our Impact",
      title: "Our Projects",
      subtitle: "A look at the work we are doing with communities across the country.",
      cta: "Show All Projects",
    },
    stories: { eyebrow: "Proven Impact", title: "Our Success Stories", project: "Project", impact: "Impact:" },
    posts: { eyebrow: "From Our Desk", title: "Latest Blog Posts" },
    documentaries: { eyebrow: "From Our Archive", title: "Our Documentaries" },
    gallery: { eyebrow: "Visual Showcase", title: "Project Galleries" },
    partners: {
      eyebrow: "Collaborators",
      title: "Our Partners",
      subtitle: "Global Partners & Collaborators",
      ctaTitle: "Interested in partnering with us?",
      ctaText: "Let's talk about how we can work together for women and children.",
      cta: "Contact Us to Partner",
    },
    office: {
      title: "Visit Our Head Office",
      text: "Our doors are open. Visit us, call us or send us a message and our team will be glad to help.",
      address: "Address",
      phone: "Phone",
      allLocations: (n: number) => `View All ${n} Locations`,
    },
    involved: {
      eyebrow: "Get Involved",
      title: "Join Us in Making a Difference",
      subtitle: "Give, volunteer or partner with us to protect and empower women and children.",
      cta: "Get Involved",
    },
  },
  about: {
    eyebrow: "The Foundation",
    title: "About Us",
    vision: "Vision",
    mission: "Mission",
    goal: "Goal",
    coreValues: "Core Values",
    coreValuesIntro: "The principles behind everything we do.",
    team: "Leadership",
    board: "Board of Trustees",
  },
  impact: {
    eyebrow: "Our Journey & Reach",
    title: "Our Impact",
    subtitle: "How we stand with women and children, and the change we work for together.",
    statsLabel: "Our impact in numbers",
    advocacyFocus: "Advocacy Focus",
    coreObjective: "Core Objective",
  },
  projects: {
    eyebrow: "Our Impact",
    title: "Our Projects",
    subtitle: "See the work we are doing in our communities.",
    viewGallery: "View Gallery",
    morePhotos: (n: number) => `+${n} more`,
    photos: (n: number) => `${n} ${n === 1 ? "photo" : "photos"}`,
    allProjects: "All Projects",
    achievements: "Achievements",
    galleryEyebrow: "Gallery",
    galleryTitle: "Photos",
    supportTitle: "Support Our Work",
    supportText: (country: string) =>
      `Your donation helps us continue making a difference in communities across ${country}.`,
    viewAll: "View All Projects",
    previousProject: "Previous project",
    nextProject: "Next project",
    filters: {
      label: "Filter projects",
      status: "Status",
      area: "Thematic area",
      location: "Location",
      any: "All",
      ongoing: "Ongoing",
      completed: "Completed",
      apply: "Apply",
      clear: "Clear filters",
    },
    empty: "No projects match these filters.",
  },
  blog: {
    eyebrow: "From Our Desk",
    title: "Blog",
    subtitle: "Stories, Events, Updates & Impact from Our Foundation",
    categories: "Categories",
    allPosts: "All Posts",
    by: "By",
    share: "Share This Article",
    shareNative: "Share",
    linkCopied: "Link copied",
    copyLink: "Copy link",
    back: "Back to Blog",
    related: "Related Posts",
    empty: "No posts in this category yet.",
    newsletter: {
      title: "Stay Updated",
      text: "Get stories and updates from our work in your inbox.",
      placeholder: "Your email address",
      button: "Subscribe",
      sent: "Thank you! Check your inbox to confirm your subscription.",
      confirmed: "You're subscribed. Thank you for following our work!",
      invalidLink: "That confirmation link is invalid or has already been used.",
    },
  },
  contact: {
    eyebrow: "Reach Out",
    title: "Contact Us",
    subtitle: "Get in touch with us",
    formTitle: "Send Us a Message",
    fields: {
      name: "Full Name",
      email: "Email Address",
      phone: "Phone Number",
      subject: "Subject",
      message: "Message",
    },
    send: "Send Message",
    sending: "Sending…",
    success: "Thank you! Your message has been sent. We will reply as soon as we can.",
    sendAnother: "Send another message",
    genericError: "Something went wrong. Please try again or email us directly.",
    getInTouch: "Get In Touch",
    address: "Address",
    email: "Email",
    phone: "Phone",
    followUs: "Follow Us",
    officeHours: "Office Hours",
    locationsEyebrow: "Find Us",
    locationsTitle: "Our Offices",
    headOffice: "Head office",
    directions: "Get directions",
  },
  legal: {
    privacyTitle: "Privacy Policy",
    termsTitle: "Terms of Use",
    eyebrow: "Legal",
  },
  errors: {
    notFoundEyebrow: "Error 404",
    notFoundTitle: "Page Not Found",
    notFoundText: "The page you are looking for does not exist or has moved.",
    serverEyebrow: "Something went wrong",
    serverTitle: "We Hit a Problem",
    serverText: "An unexpected error occurred. Please try again in a moment.",
    tryAgain: "Try Again",
    home: "Back to Home",
  },
} as const;
