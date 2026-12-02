import type { CollectionConfig } from "payload";
import { contentAccess, hiddenUnlessEditor } from "../access";
import { imageField, slugField, sortOrderField } from "../fields";
import { revalidateCollection } from "../hooks/revalidate";

/*
 * Smaller content collections that feed sections of the public site.
 * Each one expires its own cache tag (= its slug) when edited.
 */

function contentCollection(
  config: Omit<CollectionConfig, "access" | "hooks"> & { group?: string; titleField?: string },
): CollectionConfig {
  const { group = "Content", titleField = "title", admin, ...rest } = config;
  return {
    defaultSort: "sortOrder",
    ...rest,
    access: contentAccess,
    hooks: revalidateCollection(config.slug),
    admin: { useAsTitle: titleField, group, hidden: hiddenUnlessEditor, ...admin },
  };
}

export const Categories = contentCollection({
  slug: "categories",
  titleField: "name",
  labels: { singular: "Blog category", plural: "Blog categories" },
  defaultSort: "name",
  fields: [{ name: "name", type: "text", required: true }, slugField("name")],
});

export const AdvocacyItems = contentCollection({
  slug: "advocacy-items",
  labels: { singular: "Advocacy item", plural: "Advocacy items" },
  admin: { description: "Home page advocacy carousel and the Our Impact page." },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "shortTitle",
      label: "Carousel title",
      type: "text",
      required: true,
      admin: { description: 'Short campaign line shown on the poster card, e.g. "Education is your right".' },
    },
    imageField("image", { label: "Campaign poster", required: true }),
    { name: "description", type: "textarea", required: true },
    { name: "coreObjective", label: "Core objective", type: "textarea", required: true },
    sortOrderField,
  ],
});

export const CoreValues = contentCollection({
  slug: "core-values",
  group: "About",
  labels: { singular: "Core value", plural: "Core values" },
  admin: { description: "Numbered values on the About page, numbered in sort order." },
  fields: [
    { name: "title", type: "text", required: true },
    { name: "description", type: "textarea", required: true },
    sortOrderField,
  ],
});

export const PILLAR_ICONS = [
  "gavel",
  "heart-pulse",
  "hand-coins",
  "home",
  "graduation-cap",
  "shield",
  "users",
  "scale",
] as const;

export const Pillars = contentCollection({
  slug: "pillars",
  group: "Home page",
  labels: { singular: "Pillar", plural: "Pillars" },
  admin: {
    description: 'The "What makes us unique" section: three value cards, then the bento grid.',
    defaultColumns: ["title", "placement", "variant", "sortOrder"],
  },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "placement",
      type: "select",
      required: true,
      defaultValue: "value-card",
      options: [
        { value: "value-card", label: "Value card (row of three)" },
        { value: "bento", label: "Bento grid card" },
      ],
    },
    {
      name: "variant",
      label: "Card style",
      type: "select",
      defaultValue: "white",
      options: [
        { value: "teal", label: "Teal (large, with checklist)" },
        { value: "white", label: "White (with tags)" },
        { value: "navy", label: "Navy" },
      ],
      admin: { condition: (data) => data?.placement === "bento" },
    },
    {
      name: "icon",
      type: "select",
      options: PILLAR_ICONS.map((value) => ({ value, label: value })),
      admin: { condition: (data) => data?.placement === "value-card" },
    },
    { name: "description", type: "textarea" },
    {
      name: "items",
      label: "Checklist items",
      type: "array",
      fields: [
        { name: "title", type: "text", required: true },
        { name: "description", type: "textarea" },
      ],
      admin: { condition: (data) => data?.placement === "bento" && data?.variant === "teal" },
    },
    {
      name: "tags",
      type: "array",
      fields: [{ name: "label", type: "text", required: true }],
      admin: { condition: (data) => data?.placement === "bento" && data?.variant === "white" },
    },
    sortOrderField,
  ],
});

export const SuccessStories = contentCollection({
  slug: "success-stories",
  group: "Home page",
  titleField: "name",
  labels: { singular: "Success story", plural: "Success stories" },
  fields: [
    {
      name: "projectLabel",
      label: "Project name",
      type: "text",
      required: true,
      admin: { description: 'Shown as "PROJECT: …" above the quote.' },
    },
    { name: "name", label: "Beneficiary name", type: "text", required: true },
    { name: "quote", type: "textarea", required: true },
    { name: "impact", type: "textarea", required: true, admin: { description: "The measurable outcome." } },
    imageField("photo"),
    sortOrderField,
  ],
});

const YOUTUBE_ID = /^[\w-]{11}$/;

export const Documentaries = contentCollection({
  slug: "documentaries",
  group: "Home page",
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "youtubeId",
      label: "YouTube video",
      type: "text",
      required: true,
      admin: { description: "Paste the YouTube link or the 11-character video ID." },
      hooks: {
        beforeValidate: [
          ({ value }) => {
            if (typeof value !== "string") return value;
            const match = value.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
            return match ? match[1] : value.trim();
          },
        ],
      },
      validate: (value: string | null | undefined) =>
        (value && YOUTUBE_ID.test(value)) || "Enter a YouTube link or an 11-character video ID.",
    },
    sortOrderField,
  ],
});

export const GalleryImages = contentCollection({
  slug: "gallery-images",
  group: "Home page",
  titleField: "caption",
  labels: { singular: "Gallery image", plural: "Gallery images" },
  admin: { description: "Project galleries grid on the home page." },
  fields: [imageField("image", { required: true }), { name: "caption", type: "text", required: true }, sortOrderField],
});

export const Partners = contentCollection({
  slug: "partners",
  group: "Home page",
  titleField: "name",
  fields: [
    { name: "name", type: "text", required: true },
    imageField("logo", { required: true }),
    { name: "url", label: "Website", type: "text" },
    sortOrderField,
  ],
});

export const Locations = contentCollection({
  slug: "locations",
  titleField: "name",
  labels: { singular: "Office location", plural: "Office locations" },
  fields: [
    { name: "name", label: "Name / state", type: "text", required: true },
    { name: "address", type: "textarea", required: true },
    { name: "phone", type: "text" },
    { name: "mapUrl", label: "Google Maps link", type: "text" },
    {
      name: "isHq",
      label: "Head office",
      type: "checkbox",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    sortOrderField,
  ],
});

export const TeamMembers = contentCollection({
  slug: "team-members",
  group: "About",
  titleField: "name",
  labels: { singular: "Team member", plural: "Team members" },
  admin: { description: "Leadership and Board of Trustees on the About page. Hidden when empty." },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "role", label: "Role / title", type: "text", required: true },
    imageField("photo"),
    { name: "bio", type: "textarea" },
    {
      name: "group",
      type: "select",
      required: true,
      defaultValue: "staff",
      options: [
        { value: "staff", label: "Leadership / staff" },
        { value: "board", label: "Board of Trustees" },
      ],
      admin: { position: "sidebar" },
    },
    sortOrderField,
  ],
});

export const ImpactStats = contentCollection({
  slug: "impact-stats",
  group: "Home page",
  titleField: "label",
  labels: { singular: "Impact stat", plural: "Impact stats" },
  admin: { description: "Animated counters on the Our Impact page." },
  fields: [
    { name: "label", type: "text", required: true, admin: { description: 'e.g. "children cared for"' } },
    { name: "value", type: "number", required: true, min: 0 },
    { name: "suffix", type: "text", admin: { description: 'Optional, e.g. "+" or "%".' } },
    sortOrderField,
  ],
});
