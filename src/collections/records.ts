import type { CollectionConfig } from "payload";
import { editors, finance, hiddenUnlessEditor, hiddenUnlessFinance, nobody, superAdmins } from "../access";
import { CONTACT_SUBJECTS, IN_KIND_CATEGORIES, toOptions } from "../content/options";
import { revalidateCollection } from "../hooks/revalidate";

/*
 * Records written by the server (donations, payment webhooks, form
 * submissions). Nobody can create them through the admin or REST API: the
 * Route Handlers create them with the Local API and `overrideAccess`.
 */

export const Donations: CollectionConfig = {
  slug: "donations",
  admin: {
    useAsTitle: "reference",
    defaultColumns: ["reference", "donorName", "amount", "currency", "status", "paidAt"],
    group: "Donations",
    hidden: hiddenUnlessFinance,
    description: "Amounts are stored in kobo/cents (₦1 = 100). Records are created by the payment system only.",
    components: { beforeListTable: ["/components/admin/DonationsExport#DonationsExport"] },
  },
  access: {
    read: finance,
    create: nobody,
    update: superAdmins,
    delete: superAdmins,
  },
  defaultSort: "-createdAt",
  // Project pages show money raised, so they refresh when a donation changes.
  hooks: revalidateCollection("donations"),
  fields: [
    { name: "reference", type: "text", required: true, unique: true, index: true, admin: { readOnly: true } },
    {
      name: "actions",
      type: "ui",
      admin: { position: "sidebar", components: { Field: "/components/admin/DonationActions#DonationActions" } },
    },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "pending",
      index: true,
      options: [
        { value: "pending", label: "Pending" },
        { value: "successful", label: "Successful" },
        { value: "failed", label: "Failed" },
        { value: "abandoned", label: "Abandoned" },
      ],
      admin: { position: "sidebar", readOnly: true },
    },
    {
      type: "row",
      fields: [
        { name: "donorName", type: "text", required: true, admin: { readOnly: true } },
        { name: "email", type: "email", required: true, index: true, admin: { readOnly: true } },
        { name: "phone", type: "text", admin: { readOnly: true } },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "amount",
          type: "number",
          required: true,
          min: 0,
          admin: { readOnly: true, description: "In kobo/cents." },
        },
        {
          name: "fee",
          type: "number",
          defaultValue: 0,
          min: 0,
          admin: { readOnly: true, description: "In kobo/cents." },
        },
        {
          name: "currency",
          type: "select",
          required: true,
          defaultValue: "NGN",
          options: ["NGN", "USD"],
          admin: { readOnly: true },
        },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "type",
          label: "Donation type",
          type: "select",
          required: true,
          defaultValue: "one_time",
          options: [
            { value: "one_time", label: "One-time" },
            { value: "monthly", label: "Monthly" },
          ],
          admin: { readOnly: true },
        },
        {
          name: "cause",
          type: "relationship",
          relationTo: "projects",
          admin: { readOnly: true, description: "Empty means “Where needed most”." },
        },
        { name: "anonymous", type: "checkbox", defaultValue: false, admin: { readOnly: true } },
      ],
    },
    {
      type: "row",
      fields: [
        {
          name: "kind",
          label: "Gift",
          type: "select",
          required: true,
          defaultValue: "cash",
          options: [
            { value: "cash", label: "In cash" },
            { value: "in_kind", label: "In kind" },
          ],
          admin: { readOnly: true },
        },
        {
          name: "inKindCategory",
          label: "In-kind category",
          type: "select",
          options: toOptions(IN_KIND_CATEGORIES),
          admin: { readOnly: true, condition: (data) => data?.kind === "in_kind" },
        },
        {
          name: "fundraiser",
          type: "relationship",
          relationTo: "fundraisers",
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: "payment",
      type: "group",
      admin: { readOnly: true },
      fields: [
        { name: "gateway", type: "text" },
        {
          name: "providerRef",
          label: "Gateway reference",
          type: "text",
          index: true,
          admin: { description: "Paystack transaction reference (or Stripe session id)." },
        },
        { name: "channel", type: "text" },
        { name: "paidAt", type: "date", admin: { date: { pickerAppearance: "dayAndTime" } } },
        { name: "cardBrand", type: "text" },
        { name: "cardLast4", label: "Card last 4", type: "text", maxLength: 4 },
        { name: "subscriptionCode", type: "text", index: true },
        { name: "gatewayResponse", type: "json" },
        {
          type: "row",
          fields: [
            {
              name: "chargedAmount",
              type: "number",
              admin: { description: "What the gateway charged, in kobo/cents (dollar gifts are charged in naira)." },
            },
            { name: "chargedCurrency", type: "text" },
            { name: "exchangeRate", label: "Rate (₦ per $1)", type: "number" },
          ],
        },
      ],
    },
    {
      name: "receiptSentAt",
      type: "date",
      admin: { position: "sidebar", readOnly: true, date: { pickerAppearance: "dayAndTime" } },
    },
  ],
};

export const PaymentEvents: CollectionConfig = {
  slug: "payment-events",
  admin: {
    useAsTitle: "event",
    defaultColumns: ["event", "reference", "gateway", "createdAt"],
    group: "Donations",
    hidden: hiddenUnlessFinance,
    description: "Raw webhook log from the payment gateway.",
  },
  access: {
    read: finance,
    create: nobody,
    update: nobody,
    delete: superAdmins,
  },
  defaultSort: "-createdAt",
  fields: [
    { name: "gateway", type: "text", required: true, admin: { readOnly: true } },
    { name: "event", type: "text", required: true, index: true, admin: { readOnly: true } },
    { name: "reference", type: "text", index: true, admin: { readOnly: true } },
    { name: "payload", type: "json", required: true, admin: { readOnly: true } },
    { name: "processedAt", type: "date", admin: { readOnly: true, date: { pickerAppearance: "dayAndTime" } } },
  ],
};

export const ContactMessages: CollectionConfig = {
  slug: "contact-messages",
  labels: { singular: "Contact message", plural: "Contact messages" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "subject", "email", "readAt", "createdAt"],
    group: "Inbox",
    hidden: hiddenUnlessEditor,
  },
  access: {
    read: editors,
    create: nobody,
    update: editors,
    delete: editors,
  },
  defaultSort: "-createdAt",
  fields: [
    { name: "name", type: "text", required: true, admin: { readOnly: true } },
    { name: "email", type: "email", required: true, admin: { readOnly: true } },
    { name: "phone", type: "text", admin: { readOnly: true } },
    {
      name: "subject",
      type: "select",
      required: true,
      options: toOptions(CONTACT_SUBJECTS),
      admin: { readOnly: true },
    },
    { name: "message", type: "textarea", required: true, admin: { readOnly: true } },
    {
      name: "readAt",
      label: "Marked as read",
      type: "date",
      admin: { position: "sidebar", date: { pickerAppearance: "dayAndTime" } },
    },
  ],
};

export const Subscribers: CollectionConfig = {
  slug: "subscribers",
  labels: { singular: "Newsletter subscriber", plural: "Newsletter subscribers" },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "confirmedAt", "createdAt"],
    group: "Inbox",
    hidden: hiddenUnlessEditor,
  },
  access: {
    read: editors,
    create: nobody,
    update: editors,
    delete: editors,
  },
  defaultSort: "-createdAt",
  fields: [
    { name: "email", type: "email", required: true, unique: true, index: true },
    {
      name: "confirmedAt",
      type: "date",
      admin: { readOnly: true, description: "Empty until the subscriber clicks the confirmation link." },
    },
    // Double opt-in token: never returned by the API or shown in the admin.
    { name: "token", type: "text", index: true, hidden: true },
  ],
};
