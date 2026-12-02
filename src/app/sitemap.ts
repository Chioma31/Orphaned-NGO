import type { MetadataRoute } from "next";
import { env } from "@/env";
import { getPostSlugs, getProjectSlugs } from "@/lib/data";

const STATIC_PATHS = ["/", "/about", "/programs", "/projects", "/blog", "/contact", "/donate", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjectSlugs(), getPostSlugs()]);
  const paths = [...STATIC_PATHS, ...projects.map((s) => `/projects/${s}`), ...posts.map((s) => `/blog/${s}`)];
  return paths.map((path) => ({ url: new URL(path, env.NEXT_PUBLIC_SITE_URL).toString() }));
}
