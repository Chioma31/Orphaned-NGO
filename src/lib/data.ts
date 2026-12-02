import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { CollectionSlug, Where } from "payload";
import type { Project } from "@/payload-types";
import { getPayload } from "./payload";

/*
 * Cached reads for the public site. Every function tags its cache entry with
 * the collection/global slugs it reads; the Payload hooks in
 * src/hooks/revalidate.ts expire those tags when an editor saves.
 *
 * The Local API skips access control, so published-only filters are explicit.
 */

export const PROJECTS_PER_PAGE = 12;
export const POSTS_PER_PAGE = 9;

const published: Where = { _status: { equals: "published" } };

// ─── Globals ────────────────────────────────────────────────────────────────

export async function getSettings() {
  "use cache";
  cacheTag("settings", "media");
  cacheLife("days");
  const payload = await getPayload();
  return payload.findGlobal({ slug: "settings", depth: 1 });
}

export async function getAboutPage() {
  "use cache";
  cacheTag("about-page", "media");
  cacheLife("days");
  const payload = await getPayload();
  return payload.findGlobal({ slug: "about-page", depth: 1 });
}

export async function getLegalPages() {
  "use cache";
  cacheTag("legal-pages");
  cacheLife("days");
  const payload = await getPayload();
  return payload.findGlobal({ slug: "legal-pages", depth: 0 });
}

// ─── Simple sorted lists ────────────────────────────────────────────────────

type ListSlug =
  | "advocacy-items"
  | "pillars"
  | "core-values"
  | "success-stories"
  | "documentaries"
  | "gallery-images"
  | "partners"
  | "locations"
  | "team-members"
  | "impact-stats";

/** Every document of a small content collection, in editor-defined order. */
export async function getList<S extends ListSlug & CollectionSlug>(slug: S) {
  "use cache";
  cacheTag(slug, "media");
  cacheLife("days");
  const payload = await getPayload();
  const result = await payload.find({ collection: slug, sort: "sortOrder", depth: 1, pagination: false, limit: 200 });
  return result.docs;
}

// ─── Projects ───────────────────────────────────────────────────────────────

export interface ProjectFilters {
  page?: number;
  status?: string;
  area?: string;
  location?: string;
}

export async function getProjects({ page = 1, status, area, location }: ProjectFilters = {}) {
  "use cache";
  cacheTag("projects", "media");
  cacheLife("days");
  const payload = await getPayload();
  const and: Where[] = [];
  if (status) and.push({ status: { equals: status } });
  if (area) and.push({ thematicArea: { equals: area } });
  if (location) and.push({ location: { equals: location } });
  return payload.find({
    collection: "projects",
    where: and.length ? { and } : undefined,
    sort: "-startDate",
    limit: PROJECTS_PER_PAGE,
    page,
    depth: 1,
  });
}

export async function getProjectLocations(): Promise<string[]> {
  "use cache";
  cacheTag("projects");
  cacheLife("days");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "projects",
    select: { location: true },
    pagination: false,
    limit: 500,
    depth: 0,
  });
  return [...new Set(docs.map((doc) => doc.location))].sort();
}

export async function getProjectSlugs(): Promise<string[]> {
  "use cache";
  cacheTag("projects");
  cacheLife("days");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "projects",
    select: { slug: true },
    pagination: false,
    limit: 1000,
    depth: 0,
  });
  return docs.map((doc) => doc.slug).filter((slug): slug is string => Boolean(slug));
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cacheTag("projects", "media");
  cacheLife("days");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "projects",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  });
  return docs[0] ?? null;
}

/** The projects shown before (newer) and after (older) this one in the listing. */
export async function getAdjacentProjects(project: Pick<Project, "id" | "startDate">) {
  "use cache";
  cacheTag("projects");
  cacheLife("days");
  const payload = await getPayload();
  const select = { title: true, slug: true } as const;
  const [newer, older] = await Promise.all([
    payload.find({
      collection: "projects",
      where: { startDate: { greater_than: project.startDate }, id: { not_equals: project.id } },
      sort: "startDate",
      limit: 1,
      depth: 0,
      select,
    }),
    payload.find({
      collection: "projects",
      where: { startDate: { less_than: project.startDate }, id: { not_equals: project.id } },
      sort: "-startDate",
      limit: 1,
      depth: 0,
      select,
    }),
  ]);
  return { previous: newer.docs[0] ?? null, next: older.docs[0] ?? null };
}

/** Active projects that can be chosen as a cause in the donate form. */
export async function getDonationCauses() {
  "use cache";
  cacheTag("projects");
  cacheLife("days");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "projects",
    where: { acceptsDonations: { equals: true }, status: { equals: "ongoing" } },
    select: { title: true, slug: true },
    sort: "title",
    pagination: false,
    limit: 200,
    depth: 0,
  });
  return docs.map((doc) => ({ id: doc.id, title: doc.title, slug: doc.slug ?? "" }));
}

// ─── Blog ───────────────────────────────────────────────────────────────────

export async function getPosts({ page = 1, category }: { page?: number; category?: string } = {}) {
  "use cache";
  cacheTag("posts", "categories", "media");
  cacheLife("days");
  const payload = await getPayload();
  const and: Where[] = [published];
  if (category) and.push({ "category.slug": { equals: category } });
  return payload.find({
    collection: "posts",
    where: { and },
    sort: "-publishedAt",
    limit: POSTS_PER_PAGE,
    page,
    depth: 1,
  });
}

export async function getLatestPosts(limit = 3) {
  "use cache";
  cacheTag("posts", "categories", "media");
  cacheLife("days");
  const payload = await getPayload();
  const { docs } = await payload.find({ collection: "posts", where: published, sort: "-publishedAt", limit, depth: 1 });
  return docs;
}

export async function getPostSlugs(): Promise<string[]> {
  "use cache";
  cacheTag("posts");
  cacheLife("days");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "posts",
    where: published,
    select: { slug: true },
    pagination: false,
    limit: 1000,
    depth: 0,
  });
  return docs.map((doc) => doc.slug).filter((slug): slug is string => Boolean(slug));
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheTag("posts", "categories", "media");
  cacheLife("days");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "posts",
    where: { and: [published, { slug: { equals: slug } }] },
    limit: 1,
    depth: 1,
  });
  return docs[0] ?? null;
}

export async function getRelatedPosts(categoryId: number, excludeId: number, limit = 3) {
  "use cache";
  cacheTag("posts", "categories", "media");
  cacheLife("days");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "posts",
    where: { and: [published, { category: { equals: categoryId } }, { id: { not_equals: excludeId } }] },
    sort: "-publishedAt",
    limit,
    depth: 1,
  });
  return docs;
}

/** Categories with the number of published posts in each. */
export async function getCategoriesWithCounts() {
  "use cache";
  cacheTag("posts", "categories");
  cacheLife("days");
  const payload = await getPayload();
  const [{ docs: categories }, { docs: posts }] = await Promise.all([
    payload.find({ collection: "categories", sort: "name", pagination: false, limit: 100, depth: 0 }),
    payload.find({
      collection: "posts",
      where: published,
      select: { category: true },
      pagination: false,
      limit: 5000,
      depth: 0,
    }),
  ]);
  const counts = new Map<number, number>();
  for (const post of posts) {
    const id = typeof post.category === "object" ? post.category.id : post.category;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return {
    total: posts.length,
    categories: categories.map((category) => ({
      name: category.name,
      slug: category.slug ?? "",
      count: counts.get(category.id) ?? 0,
    })),
  };
}
