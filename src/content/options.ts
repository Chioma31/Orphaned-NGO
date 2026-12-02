/**
 * Fixed choice lists, defined once and used by both the admin (Payload
 * select fields) and the website (forms, filters, labels).
 */

export const THEMATIC_AREAS = {
  gbv: "Gender-based violence",
  education: "Education",
  health: "Health",
  "economic-empowerment": "Economic empowerment",
  "crisis-response": "Crisis response",
  advocacy: "Advocacy & rights",
} as const;

export const CONTACT_SUBJECTS = {
  general: "General Inquiry",
  partnership: "Partnership Opportunity",
  donation: "Donation Information",
  program: "Program Application",
  volunteer: "Volunteer",
} as const;

export const SOCIAL_NETWORKS = {
  facebook: "Facebook",
  x: "X",
  instagram: "Instagram",
  youtube: "YouTube",
  tiktok: "TikTok",
} as const;

export type ThematicArea = keyof typeof THEMATIC_AREAS;
export type ContactSubject = keyof typeof CONTACT_SUBJECTS;
export type SocialNetwork = keyof typeof SOCIAL_NETWORKS;

/** `{ value: label }` → Payload select options. */
export function toOptions<T extends Record<string, string>>(labels: T) {
  return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

/** The keys of a label map, typed as a non-empty tuple for `z.enum`. */
export function keysOf<T extends Record<string, string>>(labels: T) {
  return Object.keys(labels) as [keyof T & string, ...(keyof T & string)[]];
}
