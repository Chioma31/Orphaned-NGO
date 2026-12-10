import type { MetadataRoute } from "next";
import { env } from "@/env";
import { getFundraiserSlugs, getPostSlugs, getProjectSlugs } from "@/lib/data";

const STATIC_PATHS = [
  "/",
  "/about",
  "/programs",
  "/projects",
  "/fundraisers",
  "/blog",
  "/contact",
  "/donate",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts, fundraisers] = await Promise.all([getProjectSlugs(), getPostSlugs(), getFundraiserSlugs()]);
  const paths = [
    ...STATIC_PATHS,
    ...projects.map((s) => `/projects/${s}`),
    ...posts.map((s) => `/blog/${s}`),
    ...fundraisers.map((s) => `/fundraisers/${s}`),
  ];
  return paths.map((path) => ({ url: new URL(path, env.NEXT_PUBLIC_SITE_URL).toString() }));
}
