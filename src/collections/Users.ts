import { APIError, type CollectionConfig } from "payload";
import { ROLES, selfOrSuperAdmin, superAdminField, superAdmins } from "../access";

const MIN_PASSWORD_LENGTH = 12;

export const Users: CollectionConfig = {
  slug: "users",
  admin: {
    useAsTitle: "email",
    defaultColumns: ["name", "email", "role"],
    group: "Admin",
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: {
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
    },
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    read: selfOrSuperAdmin,
    create: superAdmins,
    update: selfOrSuperAdmin,
    delete: superAdmins,
  },
  hooks: {
    beforeValidate: [
      ({ data }) => {
        const password: unknown = data?.password;
        if (typeof password === "string" && password.length < MIN_PASSWORD_LENGTH) {
          throw new APIError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`, 400, null, true);
        }
        return data;
      },
    ],
    beforeChange: [
      // The very first account becomes a Super Admin.
      async ({ data, operation, req }) => {
        if (operation !== "create") return data;
        const { totalDocs } = await req.payload.count({ collection: "users", req, overrideAccess: true });
        return totalDocs === 0 ? { ...data, role: "super-admin" } : data;
      },
    ],
  },
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      options: ROLES.map((role) => ({
        value: role,
        label: { "super-admin": "Super Admin", editor: "Editor", finance: "Finance" }[role],
      })),
      access: { update: superAdminField },
      admin: {
        description: "Editor: website content. Finance: donations only. Super Admin: everything.",
      },
    },
  ],
};
