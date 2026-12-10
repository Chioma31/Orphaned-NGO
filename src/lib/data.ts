import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Where } from "payload";
import type { Project } from "@/payload-types";
import { getPayload } from "./payload";

/*
 * Cached reads for the public site.
 *
 * Each function starts with "use cache" and `cached(...tags)`: the tags are
 * the collection/global slugs it reads, and the Payload hooks in
 * src/hooks/revalidate.ts expire them when an editor saves.
 *
 * The Local API skips access control, so published-only filters are explicit.
 */

export const PROJECTS_PER_PAGE = 12;
export const POSTS_PER_PAGE = 9;

const published: Where = { _status: { equals: "published" } };

/** Tag the current "use cache" entry and keep it for days (tags expire it sooner on edit). */
function cached(...tags: string[]) {
  cacheTag(...tags);
  cacheLife("days");
}

/** Combine optional conditions into one `where` (undefined when there are none). */
function whereAll(...conditions: (Where | false | "" | undefined)[]): Where | undefined {
  const and = conditions.filter((c): c is Where => Boolean(c));
  return and.length ? { and } : undefined;
}

async function findFirst<C extends "projects" | "posts">(collection: C, where: Where) {
  const payload = await getPayload();
  const { docs } = await payload.find({ collection, where, limit: 1, depth: 1 });
  return docs[0] ?? null;
}

async function findSlugs(collection: "projects" | "posts", where?: Where): Promise<string[]> {
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection,
    where,
    select: { slug: true },
    pagination: false,
    depth: 0,
  });
  return docs.flatMap((doc) => (doc.slug ? [doc.slug] : []));
}

// ─── Globals ────────────────────────────────────────────────────────────────

export async function getSettings() {
  "use cache";
  cached("settings", "media");
  return (await getPayload()).findGlobal({ slug: "settings", depth: 1 });
}

export async function getAboutPage() {
  "use cache";
  cached("about-page", "media");
  return (await getPayload()).findGlobal({ slug: "about-page", depth: 1 });
}

export async function getLegalPages() {
  "use cache";
  cached("legal-pages");
  return (await getPayload()).findGlobal({ slug: "legal-pages", depth: 0 });
}

// ─── Small sorted collections ───────────────────────────────────────────────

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
export async function getList<S extends ListSlug>(slug: S) {
  "use cache";
  cached(slug, "media");
  const payload = await getPayload();
  const { docs } = await payload.find({ collection: slug, sort: "sortOrder", depth: 1, pagination: false });
  return docs;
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
  cached("projects", "media");
  const payload = await getPayload();
  return payload.find({
    collection: "projects",
    where: whereAll(
      status && { status: { equals: status } },
      area && { thematicArea: { equals: area } },
      location && { location: { equals: location } },
    ),
    sort: "-startDate",
    limit: PROJECTS_PER_PAGE,
    page,
    depth: 1,
  });
}

export async function getProjectLocations(): Promise<string[]> {
  "use cache";
  cached("projects");
  const payload = await getPayload();
  const { docs } = await payload.find({ collection: "projects", select: { location: true }, pagination: false });
  return [...new Set(docs.map((doc) => doc.location))].sort();
}

export async function getProjectSlugs() {
  "use cache";
  cached("projects");
  return findSlugs("projects");
}

export async function getProjectBySlug(slug: string) {
  "use cache";
  cached("projects", "media");
  return findFirst("projects", { slug: { equals: slug } });
}

/** The projects listed just before (newer) and after (older) this one. */
export async function getAdjacentProjects({ id, startDate }: Pick<Project, "id" | "startDate">) {
  "use cache";
  cached("projects");
  const payload = await getPayload();
  const neighbour = async (newer: boolean) => {
    const { docs } = await payload.find({
      collection: "projects",
      where: { id: { not_equals: id }, startDate: newer ? { greater_than: startDate } : { less_than: startDate } },
      sort: newer ? "startDate" : "-startDate",
      select: { title: true, slug: true },
      limit: 1,
      depth: 0,
    });
    return docs[0] ?? null;
  };
  const [previous, next] = await Promise.all([neighbour(true), neighbour(false)]);
  return { previous, next };
}

/** Ongoing projects that accept donations: the causes in the donate form. */
export async function getDonationCauses() {
  "use cache";
  cached("projects");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "projects",
    where: { acceptsDonations: { equals: true }, status: { equals: "ongoing" } },
    select: { title: true, slug: true },
    sort: "title",
    pagination: false,
    depth: 0,
  });
  return docs.map((doc) => ({ id: doc.id, title: doc.title, slug: doc.slug ?? "" }));
}

/** Successful NGN donations to a project, in kobo (for the fundraising progress bar). */
export async function getRaisedForProject(projectId: number): Promise<number> {
  "use cache";
  cached("donations");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "donations",
    where: { cause: { equals: projectId }, status: { equals: "successful" }, currency: { equals: "NGN" } },
    select: { amount: true },
    pagination: false,
    depth: 0,
  });
  return docs.reduce((sum, d) => sum + d.amount, 0);
}

/** Successful NGN donations per project, in kobo, for the progress bars on project cards. */
export async function getRaisedByProject(projectIds: number[]): Promise<Record<number, number>> {
  "use cache";
  cached("donations");
  if (projectIds.length === 0) return {};
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "donations",
    where: { cause: { in: projectIds }, status: { equals: "successful" }, currency: { equals: "NGN" } },
    select: { amount: true, cause: true },
    pagination: false,
    depth: 0,
  });
  const totals: Record<number, number> = {};
  for (const d of docs) {
    const id = typeof d.cause === "object" ? d.cause?.id : d.cause;
    if (id) totals[id] = (totals[id] ?? 0) + d.amount;
  }
  return totals;
}

// ─── Fundraisers ────────────────────────────────────────────────────────────

/** Raised (in cents) and supporters for a fundraiser: online USD donations plus the offline figures. */
export interface FundraiserTotals {
  raised: number;
  donors: number;
}

export async function getFundraisers({ status }: { status?: "active" | "ended" } = {}) {
  "use cache";
  cached("fundraisers", "media");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "fundraisers",
    where: status ? { status: { equals: status } } : undefined,
    sort: ["sortOrder", "-createdAt"],
    pagination: false,
    depth: 1,
  });
  return docs;
}

export async function getFundraiserBySlug(slug: string) {
  "use cache";
  cached("fundraisers", "media", "projects");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "fundraisers",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  });
  return docs[0] ?? null;
}

export async function getFundraiserSlugs() {
  "use cache";
  cached("fundraisers");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "fundraisers",
    select: { slug: true },
    pagination: false,
    depth: 0,
  });
  return docs.flatMap((doc) => (doc.slug ? [doc.slug] : []));
}

/** Totals for several fundraisers at once, keyed by id. */
export async function getFundraiserTotals(
  fundraisers: { id: number; offlineRaised?: number | null; offlineDonors?: number | null }[],
): Promise<Record<number, FundraiserTotals>> {
  "use cache";
  cached("donations", "fundraisers");
  const totals: Record<number, FundraiserTotals> = {};
  for (const f of fundraisers) {
    totals[f.id] = { raised: Math.round((f.offlineRaised ?? 0) * 100), donors: f.offlineDonors ?? 0 };
  }
  if (fundraisers.length === 0) return totals;
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "donations",
    where: {
      fundraiser: { in: fundraisers.map((f) => f.id) },
      status: { equals: "successful" },
      currency: { equals: "USD" },
    },
    select: { amount: true, fundraiser: true },
    pagination: false,
    depth: 0,
  });
  for (const d of docs) {
    const id = typeof d.fundraiser === "object" ? d.fundraiser?.id : d.fundraiser;
    const entry = id ? totals[id] : undefined;
    if (!entry) continue;
    entry.raised += d.amount;
    entry.donors += 1;
  }
  return totals;
}

// ─── Blog ───────────────────────────────────────────────────────────────────

export async function getPosts({ page = 1, category }: { page?: number; category?: string } = {}) {
  "use cache";
  cached("posts", "categories", "media");
  const payload = await getPayload();
  return payload.find({
    collection: "posts",
    where: whereAll(published, category && { "category.slug": { equals: category } }),
    sort: "-publishedAt",
    limit: POSTS_PER_PAGE,
    page,
    depth: 1,
  });
}

export async function getLatestPosts(limit = 3) {
  "use cache";
  cached("posts", "categories", "media");
  const payload = await getPayload();
  const { docs } = await payload.find({ collection: "posts", where: published, sort: "-publishedAt", limit, depth: 1 });
  return docs;
}

export async function getPostSlugs() {
  "use cache";
  cached("posts");
  return findSlugs("posts", published);
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cached("posts", "categories", "media");
  return findFirst("posts", { and: [published, { slug: { equals: slug } }] });
}

export async function getRelatedPosts(categoryId: number, excludeId: number, limit = 3) {
  "use cache";
  cached("posts", "categories", "media");
  const payload = await getPayload();
  const { docs } = await payload.find({
    collection: "posts",
    where: whereAll(published, { category: { equals: categoryId } }, { id: { not_equals: excludeId } }),
    sort: "-publishedAt",
    limit,
    depth: 1,
  });
  return docs;
}

/** Categories with the number of published posts in each. */
export async function getCategoriesWithCounts() {
  "use cache";
  cached("posts", "categories");
  const payload = await getPayload();
  const [{ docs: categories }, { docs: posts }] = await Promise.all([
    payload.find({ collection: "categories", sort: "name", pagination: false, depth: 0 }),
    payload.find({ collection: "posts", where: published, select: { category: true }, pagination: false, depth: 0 }),
  ]);
  const counts = new Map<number, number>();
  for (const { category } of posts) {
    const id = typeof category === "object" ? category.id : category;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return {
    total: posts.length,
    categories: categories.map(({ id, name, slug }) => ({ name, slug: slug ?? "", count: counts.get(id) ?? 0 })),
  };
}
