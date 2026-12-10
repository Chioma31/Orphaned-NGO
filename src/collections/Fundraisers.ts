import type { CollectionConfig } from "payload";
import { contentAccess, hiddenUnlessEditor } from "../access";
import { imageField, slugField, sortOrderField } from "../fields";
import { revalidateCollection } from "../hooks/revalidate";

/** Fundraising campaigns, created by the team only. Donors give to one from its page. */
export const Fundraisers: CollectionConfig = {
  slug: "fundraisers",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "goalAmount", "status", "endDate"],
    group: "Content",
    hidden: hiddenUnlessEditor,
    description: "Fundraising campaigns shown on /fundraisers. Donations made on a fundraiser's page count towards it.",
  },
  access: contentAccess,
  defaultSort: "sortOrder",
  hooks: revalidateCollection("fundraisers"),
  fields: [
    { name: "title", type: "text", required: true },
    slugField(),
    imageField("coverImage", { label: "Cover photo", required: true }),
    { name: "summary", type: "textarea", required: true, maxLength: 220, admin: { description: "Shown on the card." } },
    { name: "story", type: "richText", admin: { description: "The full story on the fundraiser's page." } },
    {
      type: "row",
      fields: [
        { name: "goalAmount", label: "Goal ($)", type: "number", required: true, min: 1 },
        {
          name: "offlineRaised",
          label: "Already raised ($)",
          type: "number",
          defaultValue: 0,
          min: 0,
          admin: { description: "Money raised outside the website. Added to online donations." },
        },
        {
          name: "offlineDonors",
          label: "Offline supporters",
          type: "number",
          defaultValue: 0,
          min: 0,
          admin: { description: "Supporters counted outside the website." },
        },
      ],
    },
    {
      name: "project",
      type: "relationship",
      relationTo: "projects",
      admin: { description: "Optional. Donations to this fundraiser also count towards this project." },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "active",
      options: [
        { value: "active", label: "Active" },
        { value: "ended", label: "Ended" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "endDate",
      label: "Ends on",
      type: "date",
      admin: { position: "sidebar", date: { pickerAppearance: "dayOnly" } },
    },
    sortOrderField,
  ],
};
