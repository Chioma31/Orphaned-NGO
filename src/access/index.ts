import type { Access, ClientUser, FieldAccess, PayloadRequest } from "payload";

/**
 * Admin roles (spec §6):
 * - super-admin: everything, including users and site settings
 * - editor: website content only
 * - finance: donations and payment records only
 */
export const ROLES = ["super-admin", "editor", "finance"] as const;
export type Role = (typeof ROLES)[number];

/** Server-side user (access functions) or client-side user (admin UI callbacks). */
type MaybeUser = PayloadRequest["user"] | ClientUser | null | undefined;

export function hasRole(user: MaybeUser, ...roles: Role[]): boolean {
  return Boolean(user && "role" in user && roles.includes(user.role as Role));
}

export const isSuperAdmin = (user: MaybeUser) => hasRole(user, "super-admin");
export const isEditor = (user: MaybeUser) => hasRole(user, "super-admin", "editor");
export const isFinance = (user: MaybeUser) => hasRole(user, "super-admin", "finance");

export const anyone: Access = () => true;
export const nobody: Access = () => false;
export const superAdmins: Access = ({ req }) => isSuperAdmin(req.user);
export const editors: Access = ({ req }) => isEditor(req.user);
export const finance: Access = ({ req }) => isFinance(req.user);

/** Editors see drafts; everyone else sees published documents only. */
export const publishedOrEditor: Access = ({ req }) =>
  isEditor(req.user) ? true : { _status: { equals: "published" } };

/** Super admins see every user; other users see only themselves. */
export const selfOrSuperAdmin: Access = ({ req }) => {
  if (isSuperAdmin(req.user)) return true;
  if (req.user) return { id: { equals: req.user.id } };
  return false;
};

export const superAdminField: FieldAccess = ({ req }) => isSuperAdmin(req.user);

/** Public content: anyone can read, editors can write. */
export const contentAccess = {
  read: anyone,
  create: editors,
  update: editors,
  delete: editors,
};

/** Hide a collection from the admin sidebar for users who are not editors (e.g. finance). */
export const hiddenUnlessEditor = ({ user }: { user: MaybeUser }) => !isEditor(user);
export const hiddenUnlessFinance = ({ user }: { user: MaybeUser }) => !isFinance(user);
