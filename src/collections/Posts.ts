import type { CollectionConfig } from "payload";
import { editors, hiddenUnlessEditor, publishedOrEditor } from "../access";
import { galleryField, imageField, slugField } from "../fields";
import { revalidateCollection } from "../hooks/revalidate";

export const Posts: CollectionConfig = {
  slug: "posts",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "category", "publishedAt", "_status"],
    group: "Content",
    hidden: hiddenUnlessEditor,
  },
  access: {
    read: publishedOrEditor,
    create: editors,
    update: editors,
    delete: editors,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  defaultSort: "-publishedAt",
  hooks: revalidateCollection("posts"),
  fields: [
    { name: "title", type: "text", required: true },
    slugField(),
    { name: "excerpt", type: "textarea", required: true, maxLength: 300 },
    imageField("coverImage", { label: "Cover image", required: true }),
    { name: "body", type: "richText", required: true },
    galleryField("gallery", "Image slider"),
    {
      name: "category",
      type: "relationship",
      relationTo: "categories",
      required: true,
      admin: { position: "sidebar" },
    },
    {
      name: "authorName",
      label: "Author",
      type: "text",
      defaultValue: "Communications Team",
      admin: { position: "sidebar" },
    },
    {
      name: "publishedAt",
      label: "Publish date",
      type: "date",
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: "sidebar" },
    },
    {
      name: "seo",
      label: "SEO",
      type: "group",
      admin: { description: "Optional. Falls back to the title and excerpt." },
      fields: [
        { name: "title", type: "text" },
        { name: "description", type: "textarea", maxLength: 160 },
      ],
    },
  ],
};
