import path from "node:path";
import type { CollectionConfig } from "payload";
import { contentAccess, hiddenUnlessEditor } from "../access";

export const Media: CollectionConfig = {
  slug: "media",
  admin: {
    group: "Content",
    hidden: hiddenUnlessEditor,
    description: "Every image on the site. Alt text is required for screen-reader users.",
  },
  access: contentAccess,
  upload: {
    // Local disk in development; Phase 6 adds S3-compatible storage for production.
    staticDir: path.resolve(process.cwd(), "media"),
    mimeTypes: ["image/*"],
    focalPoint: true,
    imageSizes: [
      { name: "thumbnail", width: 400, height: 300, position: "centre" },
      { name: "card", width: 768, height: undefined, position: "centre" },
      { name: "hero", width: 1920, height: undefined, position: "centre" },
    ],
    adminThumbnail: "thumbnail",
  },
  fields: [
    {
      name: "alt",
      label: "Alt text",
      type: "text",
      required: true,
      admin: { description: "Describe the image for people who cannot see it." },
    },
    { name: "caption", type: "text" },
  ],
};
