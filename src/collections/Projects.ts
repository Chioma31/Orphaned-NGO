import type { CollectionConfig } from "payload";
import { contentAccess, hiddenUnlessEditor } from "../access";
import { galleryField, imageField, slugField } from "../fields";
import { revalidateCollection } from "../hooks/revalidate";

export const THEMATIC_AREAS = [
  { value: "gbv", label: "Gender-based violence" },
  { value: "education", label: "Education" },
  { value: "health", label: "Health" },
  { value: "economic-empowerment", label: "Economic empowerment" },
  { value: "crisis-response", label: "Crisis response" },
  { value: "advocacy", label: "Advocacy & rights" },
] as const;

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "location", "status", "startDate"],
    group: "Content",
    hidden: hiddenUnlessEditor,
  },
  access: contentAccess,
  defaultSort: "-startDate",
  hooks: revalidateCollection("projects"),
  fields: [
    { name: "title", type: "text", required: true },
    slugField(),
    {
      name: "funder",
      label: "Funders / partners",
      type: "text",
      admin: { description: 'e.g. "Global Fund / State Ministry of Health"' },
    },
    { name: "summary", type: "textarea", required: true, maxLength: 300 },
    { name: "body", label: "Description", type: "richText" },
    { name: "achievements", type: "richText" },
    imageField("coverImage", { label: "Cover image", required: true }),
    galleryField(),
    {
      type: "row",
      fields: [
        { name: "startDate", type: "date", required: true, admin: { date: { pickerAppearance: "monthOnly" } } },
        {
          name: "endDate",
          type: "date",
          admin: {
            date: { pickerAppearance: "monthOnly" },
            description: "Leave empty for ongoing projects.",
          },
        },
      ],
    },
    { name: "location", label: "Location / state", type: "text", required: true },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "ongoing",
      options: [
        { value: "ongoing", label: "Ongoing" },
        { value: "completed", label: "Completed" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "thematicArea",
      type: "select",
      options: [...THEMATIC_AREAS],
      admin: { position: "sidebar" },
    },
    { name: "isFeatured", label: "Featured", type: "checkbox", defaultValue: false, admin: { position: "sidebar" } },
    {
      name: "acceptsDonations",
      label: "Accepts donations",
      type: "checkbox",
      defaultValue: true,
      admin: { position: "sidebar", description: "Show this project as a cause in the donate form." },
    },
    {
      name: "goalAmount",
      label: "Fundraising goal (₦)",
      type: "number",
      min: 0,
      admin: {
        position: "sidebar",
        description: "Optional. Shows a progress bar on the project page.",
        condition: (data) => Boolean(data?.acceptsDonations),
      },
    },
  ],
};
