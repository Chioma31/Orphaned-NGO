/*
 * Demo content seed: `pnpm seed` (empty database) or `pnpm seed:reset`
 * (deletes existing demo content first). Users are never deleted.
 *
 * Runs through `payload run`, outside Next.js, so cache revalidation is
 * switched off with `context.disableRevalidate`.
 */
import { getPayload, type CollectionSlug, type Payload } from "payload";
import { site } from "../content/site";
import config from "../payload.config";
import * as data from "./data";
import { bulletList, heading, paragraph, paragraphs, richText } from "./lexical";
import { placeholderPng } from "./placeholders";
import { seedFundraisers } from "./fundraisers";
import { loadPhoto } from "./photos";

const context = { disableRevalidate: true };
// `payload run` forwards positional arguments only, so the flag is the word "reset".
const reset = process.argv.slice(2).includes("reset");
// "admin": only create the Super Admin, or reset its password, leaving content alone.
const adminOnly = process.argv.slice(2).includes("admin");

/** Collections the seed fills, in an order that is safe to delete. */
const SEEDED: CollectionSlug[] = [
  "fundraisers",
  "posts",
  "categories",
  "projects",
  "advocacy-items",
  "core-values",
  "pillars",
  "success-stories",
  "documentaries",
  "gallery-images",
  "partners",
  "locations",
  "impact-stats",
  "team-members",
  "media",
];

function monthToISO(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toISOString();
}

let placeholderId: number | undefined;
/** Uploaded photos by source file, so a photo used in several places is stored once. */
const uploaded = new Map<string, number>();

/** The real photo for this slot (see photos.ts), or one shared placeholder. */
async function createImage(payload: Payload, key: string, ..._args: unknown[]): Promise<number> {
  const photo = await loadPhoto(key);
  if (photo) {
    const existing = uploaded.get(photo.file);
    if (existing) return existing;
    const doc = await payload.create({
      collection: "media",
      data: { alt: photo.alt },
      file: { data: photo.data, mimetype: photo.mimetype, name: photo.name, size: photo.data.length },
      // A fresh object per upload: the storage plugin keeps the file on req.context,
      // so a shared one makes every later upload skip the bucket.
      context: { ...context },
    });
    uploaded.set(photo.file, doc.id);
    return doc.id;
  }
  if (placeholderId) return placeholderId;
  const png = await placeholderPng();
  const doc = await payload.create({
    collection: "media",
    data: { alt: "Placeholder image" },
    file: { data: png, mimetype: "image/png", name: "placeholder.png", size: png.length },
    context: { ...context },
  });
  placeholderId = doc.id;
  return doc.id;
}

async function clear(payload: Payload) {
  for (const collection of SEEDED) {
    const { totalDocs } = await payload.count({ collection, overrideAccess: true });
    if (totalDocs === 0) continue;
    await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true, context });
    payload.logger.info(`  cleared ${totalDocs} ${collection}`);
  }
}

async function seedAdmin(payload: Payload) {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    payload.logger.info("No SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD set: skipping admin user.");
    return;
  }
  const existing = await payload.find({ collection: "users", where: { email: { equals: email } }, limit: 1 });
  const user = existing.docs[0];
  if (user) {
    if (adminOnly) {
      await payload.update({ collection: "users", id: user.id, data: { password }, overrideAccess: true, context });
      payload.logger.info(`Reset the password for ${email}.`);
    } else {
      payload.logger.info(`Admin user ${email} already exists.`);
    }
    return;
  }
  await payload.create({
    collection: "users",
    data: { email, password, name: "Site Administrator", role: "super-admin" },
    overrideAccess: true,
    context,
  });
  payload.logger.info(`Created Super Admin ${email}.`);
}

async function seed(payload: Payload) {
  const { logger } = payload;

  // Shared photo pool, reused for project galleries and blog sliders.
  logger.info("Generating placeholder images…");
  const pool: number[] = [];
  for (const [i, caption] of data.galleryCaptions.entries()) {
    pool.push(await createImage(payload, caption, { width: 1200, height: 900, variant: i }));
  }
  const poolImage = (i: number) => pool[i % pool.length];

  logger.info("Gallery images…");
  for (const [i, caption] of data.galleryCaptions.entries()) {
    await payload.create({
      collection: "gallery-images",
      data: { image: pool[i], caption, sortOrder: i },
      context,
    });
  }

  logger.info("Projects…");
  for (const [i, project] of data.projects.entries()) {
    const coverImage = await createImage(payload, project.title, { width: 1200, height: 800, variant: i });
    await payload.create({
      collection: "projects",
      data: {
        title: project.title,
        funder: project.funder,
        summary: project.summary,
        body: paragraphs(...data.projectBody(project)),
        achievements: richText(bulletList(project.achievements)),
        coverImage,
        gallery: Array.from({ length: project.photos ?? 0 }, (_, n) => ({
          image: poolImage(i + n),
          caption: data.galleryCaptions[(i + n) % data.galleryCaptions.length],
        })),
        startDate: monthToISO(project.start),
        endDate: project.end ? monthToISO(project.end) : null,
        location: project.location,
        status: project.end ? "completed" : "ongoing",
        thematicArea: project.area,
        isFeatured: project.featured ?? false,
        acceptsDonations: !project.end,
        goalAmount: project.goal ?? null,
      },
      context,
    });
  }

  logger.info("Blog…");
  const categoryIds = new Map<string, number>();
  for (const category of data.categories) {
    const doc = await payload.create({ collection: "categories", data: category, context });
    categoryIds.set(category.slug, doc.id);
  }
  for (const [i, post] of data.posts.entries()) {
    const coverImage = await createImage(payload, post.title, { width: 1600, height: 1000, variant: i + 2 });
    const category = categoryIds.get(post.category);
    if (!category) throw new Error(`Unknown category ${post.category}`);
    await payload.create({
      collection: "posts",
      data: {
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        coverImage,
        body: paragraphs(...post.body),
        gallery: [
          { image: coverImage },
          ...Array.from({ length: post.sliderImages - 1 }, (_, n) => ({
            image: poolImage(i * 3 + n),
            caption: data.galleryCaptions[(i * 3 + n) % data.galleryCaptions.length],
          })),
        ],
        category,
        authorName: "Communications Team",
        publishedAt: new Date(`${post.publishedAt}T09:00:00Z`).toISOString(),
        _status: "published",
      },
      context,
    });
  }

  logger.info("Advocacy…");
  for (const [i, item] of data.advocacyItems.entries()) {
    const image = await createImage(payload, `${item.shortTitle} campaign poster`, {
      label: item.shortTitle,
      width: 800,
      height: 800,
      variant: i,
    });
    await payload.create({ collection: "advocacy-items", data: { ...item, image, sortOrder: i }, context });
  }

  logger.info("Home page sections…");
  for (const [i, pillar] of data.pillars.entries()) {
    await payload.create({
      collection: "pillars",
      data: {
        title: pillar.title,
        placement: pillar.placement as "value-card" | "bento",
        variant: (pillar.variant ?? "white") as "teal" | "white" | "navy",
        icon: pillar.icon as "gavel" | "heart-pulse" | "hand-coins" | undefined,
        description: pillar.description,
        items: pillar.items,
        tags: pillar.tags?.map((label) => ({ label })),
        sortOrder: i,
      },
      context,
    });
  }
  for (const [i, story] of data.successStories.entries()) {
    await payload.create({ collection: "success-stories", data: { ...story, sortOrder: i }, context });
  }
  for (const [i, video] of data.documentaries.entries()) {
    await payload.create({ collection: "documentaries", data: { ...video, sortOrder: i }, context });
  }
  for (const [i, name] of data.partners.entries()) {
    const logo = await createImage(payload, `${name} logo`, {
      label: name,
      width: 480,
      height: 300,
      variant: i,
      style: "logo",
    });
    await payload.create({ collection: "partners", data: { name, logo, sortOrder: i }, context });
  }
  for (const [i, stat] of data.impactStats.entries()) {
    await payload.create({ collection: "impact-stats", data: { ...stat, sortOrder: i }, context });
  }
  for (const [i, location] of data.locations.entries()) {
    await payload.create({
      collection: "locations",
      data: {
        ...location,
        isHq: location.isHq ?? false,
        mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.address)}`,
        sortOrder: i,
      },
      context,
    });
  }
  for (const [i, value] of data.coreValues.entries()) {
    await payload.create({ collection: "core-values", data: { ...value, sortOrder: i }, context });
  }

  logger.info("Settings and pages…");
  const heroImage = await createImage(payload, "Hero photo", {
    // No label: the hero heading sits on top of this image.
    label: "",
    width: 1920,
    height: 1080,
    variant: 0,
  });
  const previewImage = await createImage(payload, "Foundation team with community members", {
    label: "About us photo",
    width: 1200,
    height: 960,
    variant: 1,
  });
  await payload.updateGlobal({
    slug: "settings",
    data: {
      orgName: site.name,
      shortName: site.shortName,
      wordmarkLine1: site.wordmark.line1,
      wordmarkLine2: site.wordmark.line2,
      tagline: site.tagline,
      country: site.country,
      foundedYear: site.foundedYear,
      footerDescription: site.footerDescription,
      heroImage,
      heroLine1: site.taglineLines[0],
      heroLine2: site.taglineLines[1],
      heroSubtitle: site.heroSubtitle,
      address: site.address,
      email: site.email,
      phone: site.phone,
      officeHours: site.officeHours.map(({ days, hours }) => ({ days, hours })),
      socials: site.socials.map(({ network, url }) => ({ network, url })),
      donations: {
        presetAmounts: [500, 1000, 2500, 5000, 10000].map((amount) => ({ amount })),
        minAmount: 100,
        usdEnabled: true,
        usdPresetAmounts: [50, 100, 200, 300, 500].map((amount) => ({ amount })),
      },
      analytics: { provider: "none" },
    },
    overrideAccess: true,
    context,
  });
  await payload.updateGlobal({
    slug: "about-page",
    data: {
      lead: data.about.lead,
      body: paragraphs(...data.about.body),
      closingStatement: data.about.closingStatement,
      vision: data.about.vision,
      mission: data.about.mission,
      goal: data.about.goal,
      previewImage,
      previewLead: data.about.previewLead,
      previewText: data.about.previewText,
    },
    context,
  });
  await payload.updateGlobal({
    slug: "legal-pages",
    data: {
      privacyPolicy: richText(heading("Privacy policy"), ...data.legal.privacy.map(paragraph)),
      terms: richText(heading("Terms of use"), ...data.legal.terms.map(paragraph)),
    },
    context,
  });
}

const payload = await getPayload({ config });

try {
  if (adminOnly) {
    await seedAdmin(payload);
    process.exit(0);
  }
  const { totalDocs } = await payload.count({ collection: "projects", overrideAccess: true });
  if (totalDocs > 0 && !reset) {
    payload.logger.error("The database already has content. Run `pnpm seed:reset` to replace the demo content.");
    process.exit(1);
  }
  if (reset) {
    payload.logger.info("Removing existing demo content…");
    await clear(payload);
  }
  await seedAdmin(payload);
  await seed(payload);
  await seedFundraisers(payload, (key) => createImage(payload, key), context);
  payload.logger.info("✔ Seed complete.");
  process.exit(0);
} catch (error) {
  payload.logger.error({ msg: "Seed failed", err: error });
  process.exit(1);
}
