import type { GlobalConfig } from "payload";
import { anyone, editors, superAdminField } from "../access";
import { SOCIAL_NETWORKS, toOptions } from "../content/options";
import { imageField } from "../fields";
import { revalidateGlobal } from "../hooks/revalidate";

export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Site settings",
  admin: { group: "Admin" },
  access: { read: anyone, update: editors },
  hooks: { afterChange: revalidateGlobal("settings") },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Organisation",
          fields: [
            { name: "orgName", label: "Organisation name", type: "text", required: true },
            { name: "shortName", label: "Short name", type: "text", required: true },
            {
              type: "row",
              fields: [
                {
                  name: "wordmarkLine1",
                  label: "Logo text, line 1",
                  type: "text",
                  required: true,
                  admin: { description: "Shown in dark slate." },
                },
                {
                  name: "wordmarkLine2",
                  label: "Logo text, line 2",
                  type: "text",
                  required: true,
                  admin: { description: "Shown in teal." },
                },
              ],
            },
            { name: "tagline", type: "text", required: true },
            {
              name: "country",
              type: "text",
              required: true,
              defaultValue: "Nigeria",
              admin: { description: 'Where you work, as used in sentences like "communities across Nigeria".' },
            },
            { name: "foundedYear", label: "Founded year", type: "number", required: true, min: 1900, max: 2100 },
            imageField("logo", { label: "Logo mark (square)" }),
            { name: "footerDescription", label: "Footer description", type: "textarea", required: true },
          ],
        },
        {
          label: "Home hero",
          fields: [
            imageField("heroImage", { label: "Hero photo" }),
            {
              type: "row",
              fields: [
                { name: "heroLine1", label: "Heading, line 1 (white)", type: "text", required: true },
                { name: "heroLine2", label: "Heading, line 2 (teal)", type: "text", required: true },
              ],
            },
            { name: "heroSubtitle", label: "Subtitle", type: "textarea", required: true },
          ],
        },
        {
          label: "Contact",
          fields: [
            { name: "address", label: "Head office address", type: "textarea", required: true },
            {
              type: "row",
              fields: [
                { name: "email", type: "email", required: true },
                { name: "phone", type: "text", required: true },
              ],
            },
            {
              name: "officeHours",
              label: "Office hours",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "days", type: "text", required: true },
                    { name: "hours", type: "text", required: true },
                  ],
                },
              ],
            },
            {
              name: "socials",
              label: "Social media",
              type: "array",
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "network", type: "select", required: true, options: toOptions(SOCIAL_NETWORKS) },
                    { name: "url", label: "Link", type: "text", required: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Donations",
          fields: [
            {
              name: "donations",
              type: "group",
              access: { update: superAdminField },
              admin: { description: "Only a Super Admin can change these." },
              fields: [
                {
                  name: "presetAmounts",
                  label: "Preset amounts (₦)",
                  type: "array",
                  // Donations are in dollars only; the form uses USD_PRESETS (content/options.ts).
                  admin: { hidden: true },
                  minRows: 1,
                  maxRows: 6,
                  fields: [{ name: "amount", type: "number", required: true, min: 1 }],
                },
                {
                  name: "usdPresetAmounts",
                  label: "Preset amounts ($)",
                  type: "array",
                  maxRows: 6,
                  // The form uses the fixed USD_PRESETS (content/options.ts) instead.
                  admin: { hidden: true },
                  fields: [{ name: "amount", type: "number", required: true, min: 1 }],
                },
                {
                  name: "minAmount",
                  label: "Minimum amount (₦)",
                  type: "number",
                  admin: { hidden: true },
                  required: true,
                  defaultValue: 100,
                  min: 1,
                },
                {
                  name: "usdToNgnRate",
                  label: "Exchange rate (₦ per $1)",
                  type: "number",
                  defaultValue: 1500,
                  min: 1,
                  admin: {
                    description:
                      "Donations are shown in dollars but charged in naira at this rate. Update it when the rate moves.",
                  },
                },
                {
                  name: "usdEnabled",
                  label: "Accept USD donations (default currency when on)",
                  type: "checkbox",
                  // Always on now: donations are in dollars only.
                  admin: { hidden: true },
                  defaultValue: true,
                },
              ],
            },
          ],
        },
        {
          label: "Analytics",
          fields: [
            {
              name: "analytics",
              type: "group",
              fields: [
                {
                  name: "provider",
                  type: "select",
                  defaultValue: "none",
                  options: [
                    { value: "none", label: "None" },
                    { value: "plausible", label: "Plausible" },
                    { value: "ga4", label: "Google Analytics 4" },
                  ],
                },
                {
                  name: "siteId",
                  label: "Site ID / measurement ID",
                  type: "text",
                  admin: { condition: (_, siblingData) => siblingData?.provider !== "none" },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
