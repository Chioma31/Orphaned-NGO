import type { GlobalConfig } from "payload";
import { anyone, editors } from "../access";
import { imageField } from "../fields";
import { revalidateGlobal } from "../hooks/revalidate";

/** Text for the About Us page and the About preview on the home page. */
export const AboutPage: GlobalConfig = {
  slug: "about-page",
  label: "About page",
  admin: { group: "About" },
  access: { read: anyone, update: editors },
  hooks: { afterChange: revalidateGlobal("about-page") },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "About Us page",
          fields: [
            {
              name: "lead",
              label: "Lead paragraph",
              type: "textarea",
              required: true,
              admin: { description: "Bold italic paragraph with a teal border." },
            },
            { name: "body", type: "richText", required: true },
            { name: "closingStatement", label: "Closing statement", type: "textarea" },
          ],
        },
        {
          label: "Vision, mission, goal",
          fields: [
            { name: "vision", type: "textarea", required: true },
            { name: "mission", type: "textarea", required: true },
            { name: "goal", type: "textarea", required: true },
          ],
        },
        {
          label: "Home page preview",
          fields: [
            imageField("previewImage", { label: "Image" }),
            { name: "previewLead", label: "Lead paragraph", type: "textarea", required: true },
            { name: "previewText", label: "Paragraph", type: "textarea", required: true },
          ],
        },
      ],
    },
  ],
};

/** Privacy policy and terms of use. */
export const LegalPages: GlobalConfig = {
  slug: "legal-pages",
  label: "Legal pages",
  admin: { group: "Admin" },
  access: { read: anyone, update: editors },
  hooks: { afterChange: revalidateGlobal("legal-pages") },
  fields: [
    { name: "privacyPolicy", label: "Privacy policy", type: "richText", required: true },
    { name: "terms", label: "Terms of use", type: "richText", required: true },
  ],
};
