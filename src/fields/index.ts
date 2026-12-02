import type { Field, TextField } from "payload";
import { slugify } from "../lib/utils";

/** URL slug, generated from another field when left empty. */
export function slugField(from = "title"): TextField {
  return {
    name: "slug",
    type: "text",
    // Not marked required so the admin form accepts an empty value; the hook below always fills it.
    unique: true,
    index: true,
    admin: {
      position: "sidebar",
      description: `Used in the page address. Leave empty to generate it from the ${from}.`,
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === "string" && value.trim()) return slugify(value);
          const source = data?.[from];
          return typeof source === "string" ? slugify(source) : value;
        },
      ],
    },
  };
}

/** Manual ordering: lower numbers are shown first. */
export const sortOrderField: Field = {
  name: "sortOrder",
  type: "number",
  defaultValue: 0,
  index: true,
  admin: {
    position: "sidebar",
    description: "Lower numbers are shown first.",
  },
};

/** Image picked from the shared media library. */
export function imageField(name: string, options: { label?: string; required?: boolean } = {}): Field {
  return {
    name,
    label: options.label,
    type: "upload",
    relationTo: "media",
    required: options.required ?? false,
  };
}

/** Repeating image + caption rows (project galleries, blog post sliders). */
export function galleryField(name = "gallery", label = "Gallery"): Field {
  return {
    name,
    label,
    type: "array",
    labels: { singular: "Image", plural: "Images" },
    fields: [imageField("image", { required: true }), { name: "caption", type: "text" }],
  };
}
